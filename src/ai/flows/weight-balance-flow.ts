
'use server';
/**
 * @fileOverview This flow calculates an aircraft's weight and balance and provides AI-powered recommendations.
 *
 * - calculateWeightAndBalance - A function that returns weight and balance calculations and corrective suggestions.
 * - WeightBalanceInput - The input type for the calculateWeightAndBalance function.
 * - WeightBalanceOutput - The return type for the calculateWeightAndBalance function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const WeightBalanceInputSchema = z.object({
  aircraftModel: z.literal('Cessna 172S'),
  frontSeats: z.object({
    pilot: z.number().min(0).describe('Weight of the pilot (lbs).'),
    passenger: z.number().min(0).describe('Weight of the front passenger (lbs).'),
  }),
  rearSeats: z.number().min(0).describe('Total weight of rear passengers (lbs).'),
  baggage: z.object({
      area1: z.number().min(0).describe('Weight of baggage in area 1 (lbs).'),
      area2: z.number().min(0).describe('Weight of baggage in area 2 (lbs).'),
  }),
  fuel: z.number().min(0).describe('Total gallons of usable fuel.'),
});
export type WeightBalanceInput = z.infer<typeof WeightBalanceInputSchema>;

const WeightBalanceOutputSchema = z.object({
    calculations: z.object({
        totalWeight: z.number().describe('Calculated total takeoff weight (lbs).'),
        cg: z.number().describe('Calculated center of gravity (inches aft of datum).'),
    }),
    limits: z.object({
        maxWeight: z.number().describe('Maximum allowable takeoff weight (lbs).'),
        cgLimits: z.object({
            min: z.number().describe('Minimum allowable CG for the calculated weight.'),
            max: z.number().describe('Maximum allowable CG for the calculated weight.'),
        })
    }),
    isWithinLimits: z.boolean().describe('Whether the aircraft is within all weight and balance limits.'),
    aiRecommendation: z.string().describe('A concise, actionable recommendation from the AI if the aircraft is out of limits. If within limits, this should be a confirmation message.')
});
export type WeightBalanceOutput = z.infer<typeof WeightBalanceOutputSchema>;

// Data specific to a Cessna 172S
const C172S_DATA = {
  emptyWeight: 1663, // lbs
  emptyWeightMoment: 63939, // lb-in
  arms: {
    frontSeats: 37, // inches
    rearSeats: 73, // inches
    fuel: 48, // inches (per gallon)
    baggageArea1: 95, // inches
    baggageArea2: 123, // inches
  },
  fuelWeightPerGallon: 6, // lbs
  maxWeight: 2550, // lbs
  baggageMax: {
      area1: 120,
      area2: 50,
      total: 120,
  },
  // Simplified CG envelope for calculation purposes
  cgEnvelope: [
    { weight: 1950, min: 35.0, max: 47.3 },
    { weight: 2550, min: 38.5, max: 47.3 },
  ],
};


export async function calculateWeightAndBalance(input: WeightBalanceInput): Promise<WeightBalanceOutput> {
  return weightAndBalanceFlow(input);
}


const weightAndBalanceFlow = ai.defineFlow(
  {
    name: 'weightAndBalanceFlow',
    inputSchema: WeightBalanceInputSchema,
    outputSchema: WeightBalanceOutputSchema,
  },
  async (input) => {
    // 1. Calculate Moments
    const frontMoment = (input.frontSeats.pilot + input.frontSeats.passenger) * C172S_DATA.arms.frontSeats;
    const rearMoment = input.rearSeats * C172S_DATA.arms.rearSeats;
    const baggage1Moment = input.baggage.area1 * C172S_DATA.arms.baggageArea1;
    const baggage2Moment = input.baggage.area2 * C172S_DATA.arms.baggageArea2;
    const fuelWeight = input.fuel * C172S_DATA.fuelWeightPerGallon;
    const fuelMoment = fuelWeight * C172S_DATA.arms.fuel;

    // 2. Calculate Totals
    const totalWeight = C172S_DATA.emptyWeight +
                        input.frontSeats.pilot +
                        input.frontSeats.passenger +
                        input.rearSeats +
                        input.baggage.area1 +
                        input.baggage.area2 +
                        fuelWeight;

    const totalMoment = C172S_DATA.emptyWeightMoment +
                        frontMoment +
                        rearMoment +
                        baggage1Moment +
                        baggage2Moment +
                        fuelMoment;
    
    const cg = totalMoment / totalWeight;

    // 3. Determine Limits
    const isOverweight = totalWeight > C172S_DATA.maxWeight;
    const isBaggageOverweight = input.baggage.area1 > C172S_DATA.baggageMax.area1 ||
                               input.baggage.area2 > C172S_DATA.baggageMax.area2 ||
                               (input.baggage.area1 + input.baggage.area2) > C172S_DATA.baggageMax.total;

    // Interpolate CG limits from the envelope
    const lowerPoint = C172S_DATA.cgEnvelope[0];
    const upperPoint = C172S_DATA.cgEnvelope[1];
    const minCg = lowerPoint.min + ((totalWeight - lowerPoint.weight) / (upperPoint.weight - lowerPoint.weight)) * (upperPoint.min - lowerPoint.min);
    const maxCg = upperPoint.max; // Straight line for max CG in this model
    
    const isCgOutOfLimits = cg < minCg || cg > maxCg;
    const isWithinLimits = !isOverweight && !isBaggageOverweight && !isCgOutOfLimits;


    // 4. Get AI Recommendation
    const prompt = `You are an expert flight instructor specializing in weight and balance.
    The following calculations have been made for a ${input.aircraftModel}:
    - Total Weight: ${totalWeight.toFixed(2)} lbs (Max: ${C172S_DATA.maxWeight} lbs)
    - Center of Gravity: ${cg.toFixed(2)} inches (Limits: ${minCg.toFixed(2)}" - ${maxCg.toFixed(2)}")
    - Baggage: Area 1: ${input.baggage.area1} lbs (Max: ${C172S_DATA.baggageMax.area1}), Area 2: ${input.baggage.area2} lbs (Max: ${C172S_DATA.baggageMax.area2}), Total: ${input.baggage.area1 + input.baggage.area2} (Max: ${C172S_DATA.baggageMax.total})

    Based on this data, provide a concise, actionable recommendation.
    - If within limits, provide a confirmation message.
    - If out of limits, clearly state the problem(s) (e.g., "Overweight", "CG is too far aft") and suggest a specific, practical solution (e.g., "reduce baggage by 20 lbs," "move 30 lbs of baggage from Area 2 to Area 1," "reduce fuel by 10 gallons"). Prioritize simple changes.
    
    Provide only the recommendation text.`;
    
    const llmResponse = await ai.generate({ prompt });
    const aiRecommendation = llmResponse.text;

    // 5. Return structured output
    return {
      calculations: {
        totalWeight: parseFloat(totalWeight.toFixed(2)),
        cg: parseFloat(cg.toFixed(2)),
      },
      limits: {
        maxWeight: C172S_DATA.maxWeight,
        cgLimits: {
            min: parseFloat(minCg.toFixed(2)),
            max: parseFloat(maxCg.toFixed(2)),
        }
      },
      isWithinLimits,
      aiRecommendation,
    };
  }
);

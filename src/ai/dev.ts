
import { config } from 'dotenv';
config();

import '@/ai/flows/live-atc-speech-to-text-cross-reference.ts';
import '@/ai/flows/adaptive-go-no-go-assistant.ts';
import '@/ai/flows/automated-maintenance-reporter.ts';
import '@/ai-flows/test-prep-flow.ts';
import '@/ai-flows/quiz-flow.ts';
import '@/ai-flows/flight-tracker-flow.ts';
import '@/ai/flows/diversion-planner-flow.ts';
import '@/ai/flows/fatigue-analyzer-flow.ts';
import '@/ai/flows/news-analyzer-flow.ts';
import '@/ai/flows/news-audio-summary-flow.ts';
import '@/ai/flows/weight-balance-flow.ts';
import '@/ai/flows/chatbot-flow.ts';

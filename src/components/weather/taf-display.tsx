
'use client';

import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import { Wind, Eye, Cloud, Clock, Zap } from "lucide-react";
import { Badge } from "../ui/badge";
import { Separator } from "../ui/separator";

interface TafDisplayProps {
  taf: any;
}

const formatForecastTime = (time: string | Date): string => {
  try {
    const date = typeof time === 'string' ? new Date(time) : time;
    return format(date, "MMM d, HH:mm'Z'");
  } catch {
    return "Invalid time";
  }
};


const formatPeriod = (period: { from?: string | Date; to?: string | Date }): string => {
    if (period.from && period.to) {
        return `${format(new Date(period.from), 'HHmm')}Z - ${format(new Date(period.to), 'HHmm')}Z`;
    }
    if (period.from) {
        return `From ${format(new Date(period.from), 'HHmm')}Z`;
    }
    return '';
}

function ForecastPeriod({ period }: { period: any }) {
    let periodType = "Forecast";
    let periodColor = "border-primary/20 bg-primary/5";
    if (period.change?.indicator.code === 'FM') {
        periodType = `From ${format(new Date(period.timestamp.from), 'HHmm')}Z`;
        periodColor = "border-blue-400/20 bg-blue-950/40";
    } else if (period.change?.indicator.code === 'BECMG') {
        periodType = `Becoming ${formatPeriod(period.timestamp)}`;
         periodColor = "border-yellow-400/20 bg-yellow-950/40";
    } else if (period.change?.indicator.code === 'TEMPO') {
        periodType = `Temporary ${formatPeriod(period.timestamp)}`;
        periodColor = "border-orange-400/20 bg-orange-950/40";
    }
    
    return (
        <div className={`p-4 rounded-lg border ${periodColor} space-y-3`}>
            <p className="font-semibold text-sm">{periodType}</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2 text-sm">
                {period.wind && <div className="flex items-center gap-2"><Wind size={16} className="text-muted-foreground" /> {period.wind.degrees}° @ {period.wind.speed_kts} kts</div>}
                {period.visibility && <div className="flex items-center gap-2"><Eye size={16} className="text-muted-foreground" /> {period.visibility.miles} SM</div>}
                {period.clouds && <div className="flex items-center gap-2 col-span-2 md:col-span-1"><Cloud size={16} className="text-muted-foreground" /> {period.clouds.map((c: any) => c.text).join(', ')}</div>}
                 {period.conditions?.[0]?.code === 'TS' && <div className="flex items-center gap-2"><Zap size={16} className="text-accent" /> Thunderstorms</div>}
            </div>
        </div>
    )
}


export function TafDisplay({ taf }: TafDisplayProps) {
  if (!taf) return null;

  return (
    <Card className="bg-card/50">
        <CardContent className="p-4 space-y-4">
            <div className="p-4 rounded-md bg-muted/50 border font-code text-sm">
                {taf.raw_text}
            </div>
             <div className="text-sm text-muted-foreground flex items-center gap-2">
                <Clock size={16} />
                <span>Issued: {formatForecastTime(taf.timestamp.issued)}</span>
                <Separator orientation="vertical" className="h-4" />
                <span>Valid: {formatForecastTime(taf.timestamp.from)} to {formatForecastTime(taf.timestamp.to)}</span>
            </div>
            <div className="space-y-2">
                {taf.forecast?.map((period: any, index: number) => (
                    <ForecastPeriod key={index} period={period} />
                ))}
            </div>
        </CardContent>
    </Card>
  );
}

import type { LucideProps } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface FlightInstrumentProps {
  icon: React.ForwardRefExoticComponent<Omit<LucideProps, 'ref'> & React.RefAttributes<SVGSVGElement>>;
  label: string;
  value: string;
  unit: string;
}

export function FlightInstrument({ icon: Icon, label, value, unit }: FlightInstrumentProps) {
  return (
    <Card className="text-center bg-secondary/50">
      <CardContent className="flex flex-col items-center justify-center p-4">
        <Icon className="mb-2 h-5 w-5 text-accent" />
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-xl font-bold font-headline">
          {value}
          <span className="ml-1 text-xs font-normal text-muted-foreground">{unit}</span>
        </p>
      </CardContent>
    </Card>
  );
}


import type { LucideProps } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '../ui/skeleton';

interface FlightInstrumentProps {
  icon: React.ForwardRefExoticComponent<Omit<LucideProps, 'ref'> & React.RefAttributes<SVGSVGElement>>;
  label: string;
  value: string | undefined | null;
  unit: string;
  isLoading?: boolean;
}

export function FlightInstrument({ icon: Icon, label, value, unit, isLoading }: FlightInstrumentProps) {
  return (
    <Card className="text-center bg-secondary/50">
      <CardContent className="flex flex-col items-center justify-center p-4">
        <Icon className="mb-2 h-5 w-5 text-accent" />
        <p className="text-xs text-muted-foreground">{label}</p>
        {isLoading ? (
            <Skeleton className="h-6 w-20 mt-1" />
        ) : (
            <p className="text-xl font-bold">
                {value ?? 'N/A'}
                {value && <span className="ml-1 text-xs font-normal text-muted-foreground">{unit}</span>}
            </p>
        )}
      </CardContent>
    </Card>
  );
}

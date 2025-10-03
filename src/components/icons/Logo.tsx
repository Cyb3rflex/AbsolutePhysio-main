import { HeartPulse } from 'lucide-react';

export function Logo({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <HeartPulse color="hsl(var(--primary))" size={size} strokeWidth={2.5}/>
      <span className="font-headline text-xl font-bold text-primary">AbsolutePhysio</span>
    </div>
  );
}

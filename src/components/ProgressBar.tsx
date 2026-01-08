import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export function ProgressBar({ value, className, size = 'md', showLabel = false }: ProgressBarProps) {
  const clampedValue = Math.min(100, Math.max(0, value));
  
  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };

  const getColorClass = () => {
    if (clampedValue >= 100) return 'bg-success';
    if (clampedValue >= 50) return 'bg-primary';
    if (clampedValue > 0) return 'bg-warning';
    return 'bg-muted-foreground/30';
  };

  return (
    <div className={cn('w-full', className)}>
      {showLabel && (
        <div className="mb-1 flex justify-between text-sm">
          <span className="text-muted-foreground">Progress</span>
          <span className="font-medium text-foreground">{clampedValue}%</span>
        </div>
      )}
      <div className={cn('w-full overflow-hidden rounded-full bg-secondary', sizeClasses[size])}>
        <div
          className={cn('h-full rounded-full transition-all duration-500', getColorClass())}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
    </div>
  );
}

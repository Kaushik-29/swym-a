
interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'rect' | 'circle';
}

export function Skeleton({ className = '', variant = 'rect' }: SkeletonProps) {
  const baseClass = 'animate-shimmer bg-slate-200';
  
  const variantClasses = {
    rect: 'rounded-md',
    text: 'h-4 w-full rounded',
    circle: 'rounded-full'
  };

  return (
    <div className={`${baseClass} ${variantClasses[variant]} ${className}`} />
  );
}

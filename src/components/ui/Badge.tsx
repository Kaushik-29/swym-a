import React from 'react';

type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'purple' | 'Healthy' | 'Needs Attention' | 'At Risk' | 'Critical';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({ children, variant = 'neutral', className = '' }: BadgeProps) {
  // Normalize status strings into variants
  let activeVariant: BadgeVariant = variant;
  if (variant === 'Healthy') activeVariant = 'success';
  if (variant === 'Needs Attention') activeVariant = 'warning';
  if (variant === 'At Risk') activeVariant = 'info'; // Use Accent Blue for At Risk
  if (variant === 'Critical') activeVariant = 'error';

  const baseStyles = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider border transition-colors duration-200';
  
  const variantStyles: Record<string, string> = {
    success: 'bg-[#E6F4EA] text-[#137333] border-[#10B981]/20 font-medium',
    warning: 'bg-[#FEF7E0] text-[#B06000] border-[#F59E0B]/20 font-medium',
    info: 'bg-[#E8F0FE] text-[#1A73E8] border-[#3B82F6]/20 font-medium',
    error: 'bg-[#FCE8E6] text-[#C5221F] border-[#EF4444]/20 font-medium',
    purple: 'bg-[#F3E8FF] text-[#6D28FF] border-[#6D28FF]/20 font-medium',
    neutral: 'bg-[#F1F3F4] text-[#3C4043] border-[#E5E7EB] font-medium'
  };

  const selectedStyle = variantStyles[activeVariant] || variantStyles.neutral;

  // Pulse animation for critical or risk statuses
  const needsPulse = variant === 'Critical' || variant === 'At Risk';

  return (
    <span className={`${baseStyles} ${selectedStyle} ${className}`}>
      {needsPulse && (
        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 inline-block animate-soft-pulse ${
          variant === 'Critical' ? 'bg-[#EF4444]' : 'bg-[#3B82F6]'
        }`} />
      )}
      {children}
    </span>
  );
}

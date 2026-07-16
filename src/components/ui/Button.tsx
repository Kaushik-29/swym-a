import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: ButtonVariant;
  className?: string;
  isLoading?: boolean;
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  isLoading = false,
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center font-medium text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/40 rounded-btn cursor-pointer';
  
  const variantStyles = {
    primary: 'bg-[#6D28FF] hover:bg-[#5B21D6] text-white shadow-sm hover:scale-[1.02] active:scale-[0.98] border border-transparent disabled:bg-[#A78BFA] disabled:cursor-not-allowed',
    secondary: 'bg-white hover:bg-[#F5F7FB] text-[#475569] border border-[#E5E7EB] hover:scale-[1.02] active:scale-[0.98] disabled:bg-[#FAFAFC] disabled:text-[#94A3B8] disabled:cursor-not-allowed',
    danger: 'bg-[#EF4444] hover:bg-[#DC2626] text-white shadow-sm hover:scale-[1.02] active:scale-[0.98] border border-transparent disabled:bg-[#FCA5A5] disabled:cursor-not-allowed',
    ghost: 'bg-transparent hover:bg-[#F1F5F9] text-[#475569] border border-transparent disabled:text-[#94A3B8] disabled:cursor-not-allowed'
  };

  const sizeStyles = 'px-4 py-2.5';
  const selectedStyle = variantStyles[variant];

  return (
    <button
      className={`${baseStyles} ${sizeStyles} ${selectedStyle} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <>
          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
          Loading...
        </>
      ) : (
        children
      )}
    </button>
  );
}

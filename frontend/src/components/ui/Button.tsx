'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  // Base premium transitions and layout alignment with custom focus states
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-zinc-950/20 focus:ring-offset-2 focus:ring-offset-white';
  
  const variantStyles = {
    primary: 'bg-zinc-900 hover:bg-zinc-800 text-zinc-50 shadow-sm border border-zinc-950 active:opacity-95',
    secondary: 'bg-zinc-100 hover:bg-zinc-200 text-zinc-900 border border-zinc-200 active:bg-zinc-300',
    outline: 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 active:bg-zinc-100',
    ghost: 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 active:bg-zinc-200',
    danger: 'bg-red-50 border border-red-200 hover:border-red-500 text-red-700 hover:bg-red-100/50 active:bg-red-100'
  };

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs font-medium tracking-wide',
    md: 'px-4 py-2 text-sm font-medium tracking-wide',
    lg: 'px-5 py-2.5 text-base font-medium tracking-wide'
  };

  return (
    <button
      disabled={disabled || loading}
      aria-busy={loading}
      aria-disabled={disabled || loading}
      className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
      {...props}
    >
      {loading && (
        <Loader2 
          className="h-4 w-4 animate-spin mr-2 shrink-0" 
          aria-hidden="true" 
          role="status"
        />
      )}
      {!loading && leftIcon && <span className="mr-1.5 shrink-0" aria-hidden="true">{leftIcon}</span>}
      {children}
      {!loading && rightIcon && <span className="ml-1.5 shrink-0" aria-hidden="true">{rightIcon}</span>}
    </button>
  );
}
export default Button;

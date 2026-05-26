'use client';

import React, { useId } from 'react';
import { cn } from '../../lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  type?: string;
  rows?: number;
}

export const Input = React.forwardRef<HTMLInputElement & HTMLTextAreaElement, InputProps>(
  ({ label, error, helperText, type = 'text', rows = 3, className = '', ...props }, ref) => {
    const fallbackId = useId();
    const id = props.id || fallbackId;
    const errorId = `${id}-error`;
    const helperId = `${id}-helper`;

    const isTextArea = type === 'textarea';
    const isCheckbox = type === 'checkbox';

    const baseInputStyles = cn(
      isCheckbox
        ? 'h-4 w-4 rounded border-zinc-300 text-zinc-950 focus:ring-zinc-950 transition-all cursor-pointer'
        : 'w-full bg-zinc-50 border rounded-lg px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-950/10 focus:ring-offset-2 transition-all duration-200',
      error
        ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10'
        : isCheckbox ? '' : 'border-zinc-200 focus:border-zinc-500 focus:ring-zinc-500/10'
    );

    if (isCheckbox) {
      return (
        <div className="flex items-center gap-2 text-left cursor-pointer select-none">
          <input
            id={id}
            type="checkbox"
            ref={ref}
            aria-invalid={!!error}
            className={cn(baseInputStyles, className)}
            {...(props as React.InputHTMLAttributes<HTMLInputElement>)}
          />
          {label && (
            <label 
              htmlFor={id} 
              className="text-sm font-medium text-zinc-700 cursor-pointer"
            >
              {label}
              {props.required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
          )}
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-1.5 w-full text-left">
        {label && (
          <label 
            htmlFor={id} 
            className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider leading-none"
          >
            {label}
            {props.required && <span className="text-red-500 ml-0.5">*</span>}
          </label>
        )}
        
        {isTextArea ? (
          <textarea
            id={id}
            ref={ref}
            rows={rows}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={cn(baseInputStyles, 'resize-y min-h-[80px]', className)}
            {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input
            id={id}
            type={type}
            ref={ref}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={cn(baseInputStyles, className)}
            {...(props as React.InputHTMLAttributes<HTMLInputElement>)}
          />
        )}

        {error && (
          <span 
            id={errorId} 
            role="alert" 
            className="text-[11px] font-medium text-red-500 mt-0.5"
          >
            {error}
          </span>
        )}
        
        {!error && helperText && (
          <span 
            id={helperId} 
            className="text-[10px] text-zinc-400 mt-0.5"
          >
            {helperText}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;

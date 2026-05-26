'use client';

import React from 'react';
import { Sparkles, AlertCircle, CheckCircle, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface ToastProps {
  toasts: ToastMessage[];
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastProps) {
  return (
    <div 
      aria-live="polite" 
      role="log"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full"
    >
      {toasts.map((t) => {
        const isError = t.type === 'error';
        const role = isError ? 'alert' : 'status';
        
        return (
          <div
            key={t.id}
            role={role}
            className={cn(
              "px-4 py-3 rounded-lg shadow-lg border flex items-center justify-between gap-3 pointer-events-auto transition-all duration-300 transform translate-y-0 scale-100 bg-white border-zinc-200 text-zinc-800",
              isError && "border-red-200 bg-red-50/80 text-red-900"
            )}
          >
            <div className="flex items-center gap-2.5">
              {t.type === 'error' && (
                <AlertCircle className="h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
              )}
              {t.type === 'info' && (
                <Sparkles className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
              )}
              {t.type === 'success' && (
                <CheckCircle className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
              )}
              <span className="text-xs font-medium leading-normal">{t.message}</span>
            </div>
            
            <button
              onClick={() => onRemove(t.id)}
              aria-label="Close notification"
              className={cn(
                "p-1 rounded-md text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors shrink-0",
                isError && "text-red-400 hover:text-red-600 hover:bg-red-100"
              )}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
export default ToastContainer;

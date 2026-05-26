'use client';

import React from 'react';
import { cn } from '../../lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
  hoverEffect?: boolean;
  borderGlow?: boolean;
  padding?: string;
  as?: 'div' | 'section' | 'article' | 'aside' | 'header' | 'footer';
}

export function Card({
  children,
  glass = true,
  hoverEffect = true,
  borderGlow = false,
  padding = 'p-6',
  as: Component = 'div',
  className = '',
  ...props
}: CardProps) {
  const panelStyles = glass 
    ? 'glass-card' 
    : 'bg-white border border-zinc-200';
    
  const hoverStyles = hoverEffect 
    ? 'hover:border-zinc-350 hover:shadow-md' 
    : '';

  const glowStyles = borderGlow 
    ? 'relative before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:p-[1px] before:bg-gradient-to-r before:from-zinc-200 before:to-zinc-300 before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-300 overflow-hidden' 
    : '';

  return (
    <Component
      className={cn(
        'rounded-xl transition-all duration-200', 
        padding, 
        panelStyles, 
        hoverStyles, 
        glowStyles, 
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
export default Card;

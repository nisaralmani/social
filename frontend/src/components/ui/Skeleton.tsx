'use client';

import React from 'react';
import { cn } from '../../lib/utils';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'rectangular' | 'circular' | 'text';
}

export function Skeleton({
  variant = 'rectangular',
  className = '',
  ...props
}: SkeletonProps) {
  const shapeClass = {
    rectangular: 'rounded-lg h-12 w-full',
    circular: 'rounded-full h-12 w-12',
    text: 'rounded h-4 w-full'
  };

  return (
    <div
      role="status"
      aria-hidden="true"
      className={cn('skeleton-shimmer bg-zinc-100', shapeClass[variant], className)}
      {...props}
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
}
export default Skeleton;

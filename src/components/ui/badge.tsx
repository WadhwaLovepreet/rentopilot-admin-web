import * as React from 'react';
import { cn } from '@/lib/utils';

export const Badge = ({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => (
  <span
    className={cn(
      'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
      className,
    )}
    {...props}
  >
    {children}
  </span>
);

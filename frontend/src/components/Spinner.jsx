'use client';

import { Loader2 } from 'lucide-react';

export function Spinner({ size = 16, className = '' }) {
  return <Loader2 size={size} className={`spin ${className}`.trim()} aria-hidden="true" />;
}

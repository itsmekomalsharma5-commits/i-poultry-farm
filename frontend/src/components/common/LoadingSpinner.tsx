import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner: React.FC<{ label?: string; className?: string }> = ({
  label = 'Loading farm data...',
  className = '',
}) => (
  <div className={`flex flex-col items-center justify-center py-14 gap-3 ${className}`}>
    <Loader2 className="w-8 h-8 text-emerald-700 dark:text-emerald-400 animate-spin" />
    <p className="text-sm text-stone-500 dark:text-stone-400 font-medium">{label}</p>
  </div>
);


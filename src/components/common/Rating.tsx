import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from './Button';

interface RatingProps {
  value: number; // 1-10 scale
  onChange?: (val: number) => void;
  readonly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showNumber?: boolean;
  max?: number;
  label?: string;
}

export const Rating: React.FC<RatingProps> = ({
  value = 0,
  onChange,
  readonly = false,
  size = 'md',
  showNumber = true,
  max = 10,
  label,
}) => {
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const displayValue = hoverValue !== null ? hoverValue : value;

  const starSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  const getScoreColor = (val: number) => {
    if (val >= 9) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (val >= 8) return 'text-brand-600 bg-brand-50 border-brand-200';
    if (val >= 6.5) return 'text-amber-600 bg-amber-50 border-amber-200';
    if (val > 0) return 'text-stone-600 bg-stone-100 border-stone-200';
    return 'text-stone-400 bg-stone-50 border-stone-100';
  };

  // Convert 1-10 to 5 stars for visual stars if desired, or 10-star selector
  // In Food Diary, 1-10 rating scale is best selected with clickable steps or slider
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-stone-600">
          <span>{label}</span>
          <span className="font-bold text-stone-900">{displayValue.toFixed(1)} / 10</span>
        </div>
      )}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-0.5" onMouseLeave={() => !readonly && setHoverValue(null)}>
          {Array.from({ length: 10 }, (_, i) => i + 1).map((starIdx) => {
            const isFilled = displayValue >= starIdx;
            const isHalf = displayValue >= starIdx - 0.5 && displayValue < starIdx;

            return (
              <button
                key={starIdx}
                type="button"
                disabled={readonly}
                onClick={() => onChange && onChange(starIdx)}
                onMouseEnter={() => !readonly && setHoverValue(starIdx)}
                className={cn(
                  'p-0.5 rounded transition-transform',
                  !readonly && 'hover:scale-125 focus:outline-none cursor-pointer',
                  readonly && 'cursor-default'
                )}
                aria-label={`Rate ${starIdx} out of 10`}
              >
                <Star
                  className={cn(
                    starSizes[size],
                    isFilled
                      ? 'fill-amber-400 text-amber-400'
                      : isHalf
                      ? 'fill-amber-200 text-amber-400'
                      : 'text-stone-300'
                  )}
                />
              </button>
            );
          })}
        </div>

        {showNumber && (
          <span
            className={cn(
              'px-2 py-0.5 rounded-lg text-xs font-bold border transition-colors',
              getScoreColor(displayValue)
            )}
          >
            {displayValue > 0 ? displayValue.toFixed(1) : '-.-'}
          </span>
        )}
      </div>
    </div>
  );
};

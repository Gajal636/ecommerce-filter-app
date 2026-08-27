import React from 'react';
import { Star } from 'lucide-react';

const RATING_OPTIONS = [
  { value: 5, label: '5 Stars', countLabel: '5.0' },
  { value: 4, label: '4 Stars & Above', countLabel: '4.0+' },
  { value: 3, label: '3 Stars & Above', countLabel: '3.0+' },
  { value: 2, label: '2 Stars & Above', countLabel: '2.0+' },
  { value: 1, label: '1 Star & Above', countLabel: '1.0+' },
];

export default function RatingFilter({ selectedRating, onChange }) {
  const handleRatingClick = (ratingValue) => {
    // If the clicked rating is already active, clicking again clears it (toggle behavior)
    if (selectedRating === ratingValue) {
      onChange(null);
    } else {
      onChange(ratingValue);
    }
  };

  return (
    <div className="space-y-1.5" role="radiogroup" aria-label="Filter by minimum star rating">
      {RATING_OPTIONS.map((option) => {
        const isSelected = selectedRating === option.value;

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => handleRatingClick(option.value)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group ${
              isSelected
                ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-semibold border border-indigo-200 dark:border-indigo-800/80 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2">
              {/* Radio Indicator */}
              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-600 dark:border-indigo-500 dark:bg-indigo-500'
                    : 'border-slate-300 dark:border-slate-600 group-hover:border-slate-400'
                }`}
              >
                {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white"></div>}
              </div>

              {/* Star icons */}
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-3.5 h-3.5 ${
                      star <= option.value
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-300 dark:text-slate-700'
                    }`}
                  />
                ))}
              </div>

              {/* Label */}
              <span className="ml-1 text-[13px]">{option.label}</span>
            </div>

            {/* Rating count pill */}
            <span
              className={`text-[11px] px-2 py-0.5 rounded-full ${
                isSelected
                  ? 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-200 font-bold'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              {option.countLabel}
            </span>
          </button>
        );
      })}
    </div>
  );
}

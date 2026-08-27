import React, { useEffect, useState, useCallback } from 'react';
import { formatCurrency } from '../utils/formatters';

export default function PriceRange({
  min = 0,
  max = 250000,
  step = 500,
  value = [0, 250000],
  onChange,
}) {
  const [localMin, setLocalMin] = useState(value[0]);
  const [localMax, setLocalMax] = useState(value[1]);

  // Synchronize when outer value props change (e.g. reset filters)
  useEffect(() => {
    setLocalMin(value[0]);
    setLocalMax(value[1]);
  }, [value[0], value[1]]);

  // Calculate percentage for gradient track highlight
  const minPercent = Math.min(100, Math.max(0, Math.round(((localMin - min) / (max - min)) * 100)));
  const maxPercent = Math.min(100, Math.max(0, Math.round(((localMax - min) / (max - min)) * 100)));

  const handleMinChange = (e) => {
    const newMin = Math.min(Number(e.target.value), localMax - step);
    setLocalMin(newMin);
    onChange([newMin, localMax]);
  };

  const handleMaxChange = (e) => {
    const newMax = Math.max(Number(e.target.value), localMin + step);
    setLocalMax(newMax);
    onChange([localMin, newMax]);
  };

  return (
    <div className="space-y-4">
      {/* Price Display */}
      <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
        <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono">
          {formatCurrency(localMin)}
        </span>
        <span className="text-slate-400 font-normal">to</span>
        <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono">
          {formatCurrency(localMax)}
        </span>
      </div>

      {/* Dual Slider Container */}
      <div className="relative pt-2 pb-2">
        {/* Background track */}
        <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-2 bg-slate-200 dark:bg-slate-700 rounded-full"></div>

        {/* Active highlight range bar */}
        <div
          className="absolute top-1/2 -translate-y-1/2 h-2 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full"
          style={{
            left: `${minPercent}%`,
            width: `${Math.max(0, maxPercent - minPercent)}%`,
          }}
        ></div>

        {/* Range Slider Inputs */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={localMin}
          onChange={handleMinChange}
          aria-label="Minimum price"
          className="range-slider-thumb absolute top-1/2 -translate-y-1/2 left-0 w-full appearance-none bg-transparent cursor-pointer z-10"
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={localMax}
          onChange={handleMaxChange}
          aria-label="Maximum price"
          className="range-slider-thumb absolute top-1/2 -translate-y-1/2 left-0 w-full appearance-none bg-transparent cursor-pointer z-20"
        />
      </div>

      {/* Min & Max Labels */}
      <div className="flex justify-between text-[11px] text-slate-400 dark:text-slate-500 font-medium">
        <span>Min: {formatCurrency(min)}</span>
        <span>Max: {formatCurrency(max)}</span>
      </div>
    </div>
  );
}

import React from 'react';

export default function LoadingSkeleton({ count = 12 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={`skeleton-${index}`}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden animate-pulse flex flex-col"
        >
          {/* Image skeleton */}
          <div className="w-full pt-[75%] bg-slate-200 dark:bg-slate-800 relative">
            <div className="absolute top-3 left-3 w-16 h-5 rounded-md bg-slate-300 dark:bg-slate-700"></div>
          </div>

          {/* Details skeleton */}
          <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-20 h-3 rounded bg-slate-200 dark:bg-slate-800"></div>
              <div className="w-full h-4 rounded bg-slate-200 dark:bg-slate-800"></div>
              <div className="w-3/4 h-4 rounded bg-slate-200 dark:bg-slate-800"></div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-12 h-4 rounded bg-slate-200 dark:bg-slate-800"></div>
                <div className="w-16 h-3 rounded bg-slate-200 dark:bg-slate-800"></div>
              </div>
              <div className="flex items-center justify-between">
                <div className="w-24 h-5 rounded bg-slate-200 dark:bg-slate-800"></div>
                <div className="w-16 h-3 rounded bg-slate-200 dark:bg-slate-800"></div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

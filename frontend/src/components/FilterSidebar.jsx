import React from 'react';
import { RotateCcw, X, Check, Filter, Tag, DollarSign, Star } from 'lucide-react';
import PriceRange from './PriceRange';
import RatingFilter from './RatingFilter';

export default function FilterSidebar({
  categories = [],
  selectedCategories = [],
  onCategoryChange,
  priceRange = [0, 250000],
  priceBounds = { min: 0, max: 250000 },
  onPriceChange,
  selectedRating = null,
  onRatingChange,
  onResetFilters,
  isMobileOpen = false,
  onCloseMobile,
  hasActiveFilters = false,
}) {
  const content = (
    <div className="flex flex-col h-full space-y-6">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
            <Filter className="w-4 h-4" />
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Filters</h2>
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors px-2 py-1 rounded-md hover:bg-indigo-50 dark:hover:bg-indigo-950/40"
              title="Reset all filters"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}

          {/* Close button for mobile drawer */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close filters drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 1. Category Checklist Filter */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Tag className="w-3.5 h-3.5 text-indigo-500" />
            <span>Categories</span>
          </h3>
          {selectedCategories.length > 0 && (
            <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
              {selectedCategories.length} selected
            </span>
          )}
        </div>

        <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
          {categories.length === 0 ? (
            <div className="text-xs text-slate-400 py-2 italic">Loading categories...</div>
          ) : (
            categories.map((cat) => {
              const isChecked = selectedCategories.includes(cat.name);
              return (
                <label
                  key={cat.name}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs cursor-pointer select-none transition-all group ${
                    isChecked
                      ? 'bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 font-medium'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                        isChecked
                          ? 'border-indigo-600 bg-indigo-600 dark:border-indigo-500 dark:bg-indigo-500 text-white'
                          : 'border-slate-300 dark:border-slate-600 group-hover:border-slate-400'
                      }`}
                    >
                      {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span className="text-[13px]">{cat.name}</span>
                  </div>

                  {cat.count !== undefined && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                      {cat.count}
                    </span>
                  )}
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onCategoryChange(cat.name)}
                    className="sr-only"
                  />
                </label>
              );
            })
          )}
        </div>
      </div>

      <div className="h-px bg-slate-200 dark:bg-slate-800"></div>

      {/* 2. Dual-Point Price Range Filter */}
      <div className="space-y-3">
        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <DollarSign className="w-3.5 h-3.5 text-indigo-500" />
          <span>Price Range</span>
        </h3>
        <PriceRange
          min={priceBounds.min}
          max={priceBounds.max}
          value={priceRange}
          onChange={onPriceChange}
        />
      </div>

      <div className="h-px bg-slate-200 dark:bg-slate-800"></div>

      {/* 3. Minimum Star Rating Filter */}
      <div className="space-y-3">
        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <Star className="w-3.5 h-3.5 text-indigo-500" />
          <span>Customer Rating</span>
        </h3>
        <RatingFilter
          selectedRating={selectedRating}
          onChange={onRatingChange}
        />
      </div>

      {/* Clear Filters CTA */}
      {hasActiveFilters && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onResetFilters}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-all hover:border-slate-300"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>Clear All Filters</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0">
        <div className="sticky top-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          {content}
        </div>
      </aside>

      {/* Mobile Drawer Backdrop & Modal */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />

          {/* Slide-out Drawer */}
          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white dark:bg-slate-900 p-6 shadow-2xl overflow-y-auto flex flex-col z-10">
            {content}
          </div>
        </div>
      )}
    </>
  );
}

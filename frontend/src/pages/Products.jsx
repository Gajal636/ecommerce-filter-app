import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import Header from '../components/Header';
import FilterSidebar from '../components/FilterSidebar';
import ProductGrid from '../components/ProductGrid';
import SortDropdown from '../components/SortDropdown';
import { useDebounce } from '../hooks/useDebounce';
import { X, Tag, Star, DollarSign } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

const DEFAULT_MIN_PRICE = 0;
const DEFAULT_MAX_PRICE = 250000;

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Categories & price bounds loaded dynamically from backend
  const [categories, setCategories] = useState([]);
  const [priceBounds, setPriceBounds] = useState({ min: DEFAULT_MIN_PRICE, max: DEFAULT_MAX_PRICE });

  // Filter state initialized from URL query parameters
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(searchInput, 350);

  const [priceRangeInput, setPriceRangeInput] = useState([
    searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : DEFAULT_MIN_PRICE,
    searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : DEFAULT_MAX_PRICE,
  ]);
  const debouncedPriceRange = useDebounce(priceRangeInput, 300);

  // Products and status
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    page: Number(searchParams.get('page')) || 1,
    limit: 12,
    totalProducts: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Mobile sidebar drawer state
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Parse categories from URL
  const selectedCategories = useMemo(() => {
    const raw = searchParams.get('category') || searchParams.get('categories') || '';
    return raw ? raw.split(',').map((c) => c.trim()).filter(Boolean) : [];
  }, [searchParams]);

  // Parse minimum rating from URL
  const selectedRating = useMemo(() => {
    const raw = searchParams.get('rating') || searchParams.get('minRating');
    return raw ? Number(raw) : null;
  }, [searchParams]);

  // Parse sort option from URL
  const sortOption = useMemo(() => {
    return searchParams.get('sort') || 'default';
  }, [searchParams]);

  // Current page from URL
  const currentPage = useMemo(() => {
    return Math.max(1, Number(searchParams.get('page')) || 1);
  }, [searchParams]);

  // Fetch initial category list & price bounds from backend
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [catRes, boundsRes] = await Promise.all([
          api.get('/products/categories'),
          api.get('/products/price-bounds'),
        ]);

        if (catRes.data?.data) {
          setCategories(catRes.data.data);
        }

        if (boundsRes.data?.data) {
          const { minPrice, maxPrice } = boundsRes.data.data;
          setPriceBounds({
            min: Math.floor(minPrice / 100) * 100 || 0,
            max: Math.ceil(maxPrice / 1000) * 1000 || 250000,
          });
        }
      } catch (err) {
        console.error('Failed to load filter metadata:', err);
      }
    };

    fetchMetadata();
  }, []);

  // Synchronize debounced search input to URL
  useEffect(() => {
    const currentParam = searchParams.get('search') || '';
    if (debouncedSearch !== currentParam) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (debouncedSearch.trim()) {
            next.set('search', debouncedSearch.trim());
          } else {
            next.delete('search');
          }
          next.set('page', '1'); // Reset to page 1
          return next;
        },
        { replace: true }
      );
    }
  }, [debouncedSearch]);

  // Synchronize debounced price range to URL
  useEffect(() => {
    const [minVal, maxVal] = debouncedPriceRange;
    const currentMin = searchParams.get('minPrice');
    const currentMax = searchParams.get('maxPrice');

    const minChanged = minVal > priceBounds.min && String(minVal) !== currentMin;
    const maxChanged = maxVal < priceBounds.max && String(maxVal) !== currentMax;
    const minCleared = minVal <= priceBounds.min && currentMin !== null;
    const maxCleared = maxVal >= priceBounds.max && currentMax !== null;

    if (minChanged || maxChanged || minCleared || maxCleared) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (minVal > priceBounds.min) {
            next.set('minPrice', String(minVal));
          } else {
            next.delete('minPrice');
          }

          if (maxVal < priceBounds.max) {
            next.set('maxPrice', String(maxVal));
          } else {
            next.delete('maxPrice');
          }

          next.set('page', '1'); // Reset to page 1
          return next;
        },
        { replace: true }
      );
    }
  }, [debouncedPriceRange, priceBounds]);

  // Main Product Fetcher driven by URL parameters
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams(searchParams);
      if (!params.has('limit')) {
        params.set('limit', '12');
      }

      const response = await api.get(`/products?${params.toString()}`);
      if (response.data?.success) {
        setProducts(response.data.data.products);
        setPagination(response.data.data.pagination);
      }
    } catch (err) {
      console.error('Fetch products error:', err);
      setError(err.message || 'Failed to retrieve products from database');
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
    // Scroll to top of catalog smoothly on page change
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [fetchProducts]);

  // Handlers for Filters
  const handleCategoryToggle = (categoryName) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        let currentCats = selectedCategories;

        if (currentCats.includes(categoryName)) {
          currentCats = currentCats.filter((c) => c !== categoryName);
        } else {
          currentCats = [...currentCats, categoryName];
        }

        if (currentCats.length > 0) {
          next.set('category', currentCats.join(','));
        } else {
          next.delete('category');
          next.delete('categories');
        }

        next.set('page', '1');
        return next;
      },
      { replace: true }
    );
  };

  const handleRatingChange = (newRating) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (newRating) {
          next.set('rating', String(newRating));
        } else {
          next.delete('rating');
          next.delete('minRating');
        }
        next.set('page', '1');
        return next;
      },
      { replace: true }
    );
  };

  const handleSortChange = (newSort) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (newSort && newSort !== 'default') {
          next.set('sort', newSort);
        } else {
          next.delete('sort');
        }
        next.set('page', '1');
        return next;
      },
      { replace: true }
    );
  };

  const handlePageChange = (newPage) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('page', String(newPage));
        return next;
      },
      { replace: false }
    );
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setPriceRangeInput([priceBounds.min, priceBounds.max]);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams();
        return next; // Clears all params
      },
      { replace: true }
    );
  };

  // Active filters count calculation
  const hasCategoryFilter = selectedCategories.length > 0;
  const hasPriceFilter =
    debouncedPriceRange[0] > priceBounds.min || debouncedPriceRange[1] < priceBounds.max;
  const hasRatingFilter = selectedRating !== null;
  const hasSearchFilter = searchInput.trim() !== '';

  const activeFilterCount =
    (hasCategoryFilter ? selectedCategories.length : 0) +
    (hasPriceFilter ? 1 : 0) +
    (hasRatingFilter ? 1 : 0) +
    (hasSearchFilter ? 1 : 0);

  const hasActiveFilters = activeFilterCount > 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      {/* Top Header */}
      <Header
        searchTerm={searchInput}
        onSearchChange={setSearchInput}
        onClearSearch={() => setSearchInput('')}
        totalResults={pagination.totalProducts}
        onOpenMobileFilters={() => setIsMobileFiltersOpen(true)}
        activeFilterCount={activeFilterCount}
      />

      {/* Main Content Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex items-start gap-8">
          {/* Left Column: Multi-Filter Sidebar */}
          <FilterSidebar
            categories={categories}
            selectedCategories={selectedCategories}
            onCategoryChange={handleCategoryToggle}
            priceRange={priceRangeInput}
            priceBounds={priceBounds}
            onPriceChange={setPriceRangeInput}
            selectedRating={selectedRating}
            onRatingChange={handleRatingChange}
            onResetFilters={handleResetFilters}
            isMobileOpen={isMobileFiltersOpen}
            onCloseMobile={() => setIsMobileFiltersOpen(false)}
            hasActiveFilters={hasActiveFilters}
          />

          {/* Right Column: Product Results & Controls */}
          <div className="flex-1 min-w-0">
            {/* Top Toolbar: Active filter tags, result count, and Sort dropdown */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 mb-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Product Catalogue</span>
                  {!loading && (
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      ({pagination.totalProducts} available)
                    </span>
                  )}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Instant multi-criteria filtering across all inventory
                </p>
              </div>

              {/* Sort By Dropdown */}
              <SortDropdown value={sortOption} onChange={handleSortChange} />
            </div>

            {/* Active Filters Badges Bar */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 mb-6 p-3 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50 rounded-xl">
                <span className="text-xs font-bold text-indigo-950 dark:text-indigo-200 mr-1">
                  Active Filters:
                </span>

                {/* Search Badge */}
                {hasSearchFilter && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-sm">
                    <span>Search: "{searchInput}"</span>
                    <button
                      onClick={() => setSearchInput('')}
                      className="hover:text-rose-500"
                      aria-label="Remove search filter"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}

                {/* Category Badges */}
                {selectedCategories.map((cat) => (
                  <span
                    key={cat}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-sm"
                  >
                    <Tag className="w-3 h-3 text-indigo-500" />
                    <span>{cat}</span>
                    <button
                      onClick={() => handleCategoryToggle(cat)}
                      className="hover:text-rose-500"
                      aria-label={`Remove ${cat} filter`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}

                {/* Price Range Badge */}
                {hasPriceFilter && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-sm">
                    <DollarSign className="w-3 h-3 text-indigo-500" />
                    <span>
                      {formatCurrency(priceRangeInput[0])} - {formatCurrency(priceRangeInput[1])}
                    </span>
                    <button
                      onClick={() => setPriceRangeInput([priceBounds.min, priceBounds.max])}
                      className="hover:text-rose-500"
                      aria-label="Remove price filter"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}

                {/* Rating Badge */}
                {hasRatingFilter && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-sm">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                    <span>{selectedRating}★ & above</span>
                    <button
                      onClick={() => handleRatingChange(null)}
                      className="hover:text-rose-500"
                      aria-label="Remove rating filter"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}

                {/* Clear All Link */}
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline ml-auto"
                >
                  Reset All
                </button>
              </div>
            )}

            {/* Product Grid / Empty / Error / Loading */}
            <ProductGrid
              products={products}
              loading={loading}
              error={error}
              pagination={pagination}
              onPageChange={handlePageChange}
              onResetFilters={handleResetFilters}
              onRetry={fetchProducts}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

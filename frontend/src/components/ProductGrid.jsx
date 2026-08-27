import React from 'react';
import ProductCard from './ProductCard';
import LoadingSkeleton from './LoadingSkeleton';
import EmptyState from './EmptyState';
import ErrorState from './ErrorState';
import Pagination from './Pagination';

export default function ProductGrid({
  products = [],
  loading = false,
  error = null,
  pagination = {},
  onPageChange,
  onResetFilters,
  onRetry,
}) {
  if (loading) {
    return <LoadingSkeleton count={pagination.limit || 12} />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (!products || products.length === 0) {
    return <EmptyState onResetFilters={onResetFilters} />;
  }

  return (
    <div className="space-y-6">
      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>

      {/* Pagination Controls */}
      <Pagination
        currentPage={pagination.page || 1}
        totalPages={pagination.totalPages || 1}
        totalProducts={pagination.totalProducts || 0}
        limit={pagination.limit || 12}
        onPageChange={onPageChange}
      />
    </div>
  );
}

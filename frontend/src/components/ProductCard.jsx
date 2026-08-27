import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, ImageOff, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';
import { formatCurrency, getDiscountPercentage, formatReviewCount } from '../utils/formatters';

export default function ProductCard({ product }) {
  const [imageError, setImageError] = useState(false);

  const discount = getDiscountPercentage(product.price, product.originalPrice);

  const getAvailabilityBadge = () => {
    switch (product.availability) {
      case 'in_stock':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            <span>In Stock</span>
          </span>
        );
      case 'low_stock':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 dark:text-amber-400">
            <AlertCircle className="w-3 h-3 text-amber-500" />
            <span>Only a few left</span>
          </span>
        );
      case 'out_of_stock':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">
            <XCircle className="w-3 h-3 text-rose-500" />
            <span>Out of Stock</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <Link
      to={`/products/${product._id}`}
      className="group flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-indigo-500/5 hover:border-indigo-300 dark:hover:border-indigo-700/80 transition-all duration-300 transform hover:-translate-y-1"
    >
      {/* Product Image Container */}
      <div className="relative w-full pt-[75%] bg-slate-100 dark:bg-slate-800/80 overflow-hidden">
        {!imageError ? (
          <img
            src={product.image}
            alt={product.name}
            onError={() => setImageError(true)}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 p-4">
            <ImageOff className="w-8 h-8 mb-1 opacity-50" />
            <span className="text-[11px]">Image unavailable</span>
          </div>
        )}

        {/* Category Pill Tag */}
        <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-slate-800 dark:text-slate-200 shadow-sm border border-slate-200/60 dark:border-slate-700/60">
          {product.category}
        </span>

        {/* Discount Badge */}
        {discount && (
          <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500 text-white shadow-sm">
            {discount}% OFF
          </span>
        )}
      </div>

      {/* Product Information */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          {/* Brand */}
          {product.brand && (
            <p className="text-[11px] font-semibold tracking-wider uppercase text-indigo-600 dark:text-indigo-400">
              {product.brand}
            </p>
          )}

          {/* Title */}
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {product.name}
          </h3>
        </div>

        <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          {/* Star Rating & Review Count */}
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-bold text-xs">
              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span>{product.rating?.toFixed(1) || '0.0'}</span>
            </div>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              ({formatReviewCount(product.reviewCount)})
            </span>
          </div>

          {/* Price & Availability */}
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-base font-extrabold text-slate-900 dark:text-white font-mono">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs text-slate-400 line-through font-mono">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
            </div>
            {getAvailabilityBadge()}
          </div>
        </div>
      </div>
    </Link>
  );
}

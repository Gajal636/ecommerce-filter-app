import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import Header from '../components/Header';
import {
  ArrowLeft,
  Star,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Tag,
  ShieldCheck,
  Truck,
  RotateCcw,
  ImageOff,
} from 'lucide-react';
import { formatCurrency, getDiscountPercentage, formatReviewCount } from '../utils/formatters';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get(`/products/${id}`);
        if (response.data?.success) {
          setProduct(response.data.data);
        }
      } catch (err) {
        console.error('Fetch product detail error:', err);
        setError(err.message || 'Product not found or failed to load');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const discount = product ? getDiscountPercentage(product.price, product.originalPrice) : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      <Header
        searchTerm=""
        onSearchChange={(q) => {
          navigate(`/products?search=${encodeURIComponent(q)}`);
        }}
        onClearSearch={() => {}}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button & Breadcrumbs */}
        <div className="flex items-center gap-4 mb-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to Products</span>
          </button>

          {product && (
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
              <Link to="/products" className="hover:text-indigo-600 transition-colors">
                Catalogue
              </Link>
              <span>/</span>
              <Link
                to={`/products?category=${encodeURIComponent(product.category)}`}
                className="hover:text-indigo-600 transition-colors"
              >
                {product.category}
              </Link>
              <span>/</span>
              <span className="text-slate-600 dark:text-slate-300 font-medium truncate max-w-xs">
                {product.name}
              </span>
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-sm animate-pulse grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="w-full pt-[80%] bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
            <div className="space-y-4">
              <div className="w-24 h-6 rounded bg-slate-200 dark:bg-slate-800"></div>
              <div className="w-full h-8 rounded bg-slate-200 dark:bg-slate-800"></div>
              <div className="w-3/4 h-8 rounded bg-slate-200 dark:bg-slate-800"></div>
              <div className="w-40 h-6 rounded bg-slate-200 dark:bg-slate-800"></div>
              <div className="w-full h-24 rounded bg-slate-200 dark:bg-slate-800"></div>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 rounded-3xl p-10 text-center space-y-4 max-w-lg mx-auto">
            <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Product Not Found</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">{error}</p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-md"
            >
              Return to Catalogue
            </Link>
          </div>
        )}

        {/* Product Details Content */}
        {!loading && !error && product && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">
              {/* Product Image */}
              <div className="space-y-4">
                <div className="relative w-full pt-[85%] bg-slate-100 dark:bg-slate-800/60 rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800">
                  {!imageError ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      onError={() => setImageError(true)}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
                      <ImageOff className="w-12 h-12 mb-2 opacity-50" />
                      <span className="text-xs">Product image not available</span>
                    </div>
                  )}

                  {discount && (
                    <span className="absolute top-4 right-4 px-3 py-1 rounded-lg text-xs font-bold bg-rose-500 text-white shadow-md">
                      {discount}% OFF
                    </span>
                  )}
                </div>

                {/* Badges / Highlights */}
                <div className="grid grid-cols-3 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 flex flex-col items-center text-center">
                    <ShieldCheck className="w-5 h-5 text-indigo-500 mb-1" />
                    <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">Verified Quality</span>
                    <span className="text-[10px] text-slate-400">100% Authentic</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 flex flex-col items-center text-center">
                    <Truck className="w-5 h-5 text-indigo-500 mb-1" />
                    <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">Express Delivery</span>
                    <span className="text-[10px] text-slate-400">Fast Shipping</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 flex flex-col items-center text-center">
                    <RotateCcw className="w-5 h-5 text-indigo-500 mb-1" />
                    <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">Easy Returns</span>
                    <span className="text-[10px] text-slate-400">30-Day Guarantee</span>
                  </div>
                </div>
              </div>

              {/* Product Info Column */}
              <div className="flex flex-col space-y-6">
                {/* Category & Brand */}
                <div className="flex items-center gap-2">
                  <Link
                    to={`/products?category=${encodeURIComponent(product.category)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 transition-colors border border-indigo-200/60 dark:border-indigo-800/60"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>{product.category}</span>
                  </Link>

                  {product.brand && (
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      • {product.brand}
                    </span>
                  )}
                </div>

                {/* Product Title */}
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                  {product.name}
                </h1>

                {/* Rating Breakdown */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= Math.round(product.rating || 0)
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-200 dark:text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {product.rating?.toFixed(1) || '0.0'}
                  </span>
                  <span className="text-xs text-slate-400">
                    ({formatReviewCount(product.reviewCount)} verified customer reviews)
                  </span>
                </div>

                {/* Price Display */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 flex items-baseline justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-medium text-slate-400">Special Price</span>
                    <div className="flex items-baseline gap-3">
                      <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
                        {formatCurrency(product.price)}
                      </span>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <span className="text-base text-slate-400 line-through font-mono">
                          {formatCurrency(product.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Stock Availability */}
                  <div>
                    {product.availability === 'in_stock' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        <span>In Stock & Ready to Ship</span>
                      </span>
                    )}
                    {product.availability === 'low_stock' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                        <AlertCircle className="w-4 h-4 text-amber-500" />
                        <span>Low Stock - Order Soon</span>
                      </span>
                    )}
                    {product.availability === 'out_of_stock' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                        <XCircle className="w-4 h-4 text-rose-500" />
                        <span>Currently Out of Stock</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                    Overview
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {product.description}
                  </p>
                </div>

                {/* Key Features */}
                {product.features && product.features.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                      Key Highlights & Specifications
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {product.features.map((feat, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60"
                        >
                          <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

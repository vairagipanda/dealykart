import React, { useState } from 'react';
import { Product } from '../types';
import { ProductCard } from './ProductCard';
import {
  ArrowLeft,
  Star,
  ShoppingCart,
  ShieldCheck,
  Truck,
  RotateCcw,
  Award,
  Heart,
  Share2,
  Minus,
  Plus,
  Check,
} from 'lucide-react';

interface ProductDetailProps {
  product: Product;
  relatedProducts: Product[];
  onBack: () => void;
  onAddToCart: (p: Product, quantity?: number) => void;
  onBuyNow?: (p: Product, quantity?: number) => void;
  onProductClick: (p: Product) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (p: Product) => void;
  wishlistIds?: string[];
  darkMode?: boolean;
  isAdultMode?: boolean;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({
  product,
  relatedProducts,
  onBack,
  onAddToCart,
  onBuyNow,
  onProductClick,
  isWishlisted = false,
  onToggleWishlist,
  wishlistIds = [],
  darkMode,
}) => {
  const isAdultProduct = product.isAdult;
  const [qty, setQty] = useState(1);
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.title,
          text: product.description,
          url: window.location.href,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // Ignore cancelled share
    }
  };

  const highlights = [
    { icon: Truck, label: isAdultProduct ? 'Discreet Ship' : 'Free Delivery', sub: 'Fast Dispatch' },
    { icon: ShieldCheck, label: isAdultProduct ? 'Private Bill' : 'Secure Pay', sub: '100% Protected' },
    { icon: Award, label: 'Verified', sub: 'Top Quality' },
    { icon: RotateCcw, label: 'Easy Returns', sub: '30-Day Policy' },
  ];

  return (
    <div
      className={`min-h-screen py-6 sm:py-8 ${
        isAdultProduct ? 'bg-black text-white' : ''
      }`}
    >
      <div className="container mx-auto px-4 lg:px-6 max-w-6xl">
        {/* Top Action Bar */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className={`inline-flex items-center gap-2 text-sm font-semibold px-3.5 py-2 rounded-full border transition-colors ${
              isAdultProduct
                ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-orange-500'
                : 'bg-white dark:bg-dark-card border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-200 hover:border-[#1664F6] hover:text-[#1664F6]'
            }`}
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleWishlist?.(product)}
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                isWishlisted
                  ? 'bg-red-50 border-red-200 text-red-500 dark:bg-red-900/30 dark:border-red-800'
                  : isAdultProduct
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-orange-400'
                    : 'bg-white dark:bg-dark-card border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300 hover:text-red-500'
              }`}
              aria-label="Wishlist"
            >
              <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
            </button>
            <button
              onClick={handleShare}
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                isAdultProduct
                  ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-orange-400'
                  : 'bg-white dark:bg-dark-card border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300 hover:text-[#1664F6]'
              }`}
              aria-label="Share"
              title="Share product"
            >
              {copied ? <Check size={17} className="text-emerald-500" /> : <Share2 size={17} />}
            </button>
          </div>
        </div>

        {/* Adult Product Banner */}
        {isAdultProduct && (
          <div className="mb-6 flex items-center gap-3">
            <span className="px-3.5 py-1.5 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-bold rounded-full">
              🔞 18+ Adult Product
            </span>
            <span className="text-zinc-400 text-xs sm:text-sm">
              Discreet packaging & private billing guaranteed
            </span>
          </div>
        )}

        {/* Main Product Card */}
        <div
          className={`rounded-3xl overflow-hidden border shadow-sm mb-10 ${
            isAdultProduct
              ? 'bg-zinc-900 border-orange-500/20'
              : 'bg-white dark:bg-dark-card border-slate-200/80 dark:border-dark-border'
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: Image Showcase */}
            <div
              className={`lg:col-span-6 p-8 sm:p-12 flex items-center justify-center relative ${
                isAdultProduct ? 'bg-zinc-950' : 'bg-[#F6F8FC] dark:bg-slate-800/60'
              }`}
            >
              {product.discountLabel && (
                <span
                  className={`absolute top-5 left-5 text-xs font-bold px-3 py-1 rounded-full text-white shadow-sm ${
                    isAdultProduct ? 'bg-orange-500' : 'bg-[#EF4444]'
                  }`}
                >
                  {product.discountLabel}
                </span>
              )}
              <img
                src={product.image}
                alt={product.title}
                className="max-h-[340px] sm:max-h-[420px] w-auto object-contain hover:scale-105 transition-transform duration-500"
              />
            </div>

            {/* Right: Product Info */}
            <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                    isAdultProduct
                      ? 'bg-orange-500/20 text-orange-400'
                      : 'bg-[#EBF2FF] dark:bg-blue-900/40 text-[#1664F6] dark:text-blue-400'
                  }`}
                >
                  {product.category}
                </span>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  In Stock
                </span>
              </div>

              <h1
                className={`text-2xl sm:text-3xl font-extrabold font-display mb-2 ${
                  isAdultProduct ? 'text-white' : 'text-slate-900 dark:text-white'
                }`}
              >
                {product.title}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-5">
                <div className="flex items-center gap-0.5 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={15}
                      fill={i < Math.round(product.rating) ? 'currentColor' : 'none'}
                      className={
                        i < Math.round(product.rating)
                          ? 'text-amber-400'
                          : 'text-slate-300 dark:text-slate-600'
                      }
                    />
                  ))}
                </div>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {product.rating}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  ({product.reviews} reviews)
                </span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-5">
                <span
                  className={`text-3xl sm:text-4xl font-extrabold font-display ${
                    isAdultProduct ? 'text-orange-400' : 'text-slate-900 dark:text-white'
                  }`}
                >
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.originalPrice > product.price && (
                  <span className="text-base line-through text-slate-400">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>
                )}
              </div>

              <p
                className={`text-sm sm:text-base leading-relaxed mb-6 ${
                  isAdultProduct ? 'text-zinc-400' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {product.description}
              </p>

              {/* 4-column Highlights Grid (matches reference spec pills) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
                {highlights.map((h) => {
                  const Icon = h.icon;
                  return (
                    <div
                      key={h.label}
                      className={`p-3 rounded-xl border text-center ${
                        isAdultProduct
                          ? 'bg-zinc-950 border-zinc-800'
                          : 'bg-[#F8FAFC] dark:bg-slate-800/60 border-slate-200/70 dark:border-slate-700'
                      }`}
                    >
                      <Icon
                        size={18}
                        className={`mx-auto mb-1 ${
                          isAdultProduct ? 'text-orange-400' : 'text-[#1664F6]'
                        }`}
                      />
                      <p className="text-xs font-bold text-slate-800 dark:text-white">
                        {h.label}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        {h.sub}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Long Description */}
              {product.longDescription && (
                <div
                  className={`mb-6 p-4 rounded-xl text-xs sm:text-sm leading-relaxed border ${
                    isAdultProduct
                      ? 'bg-zinc-950 text-zinc-300 border-zinc-800'
                      : 'bg-[#F8FAFC] dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 border-slate-200/70 dark:border-slate-700'
                  }`}
                >
                  <h3 className="font-bold mb-2 text-slate-900 dark:text-white">
                    Product Details
                  </h3>
                  <div dangerouslySetInnerHTML={{ __html: product.longDescription }} />
                </div>
              )}

              {/* Quantity + Add to Cart + Buy Now */}
              <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl bg-[#F8FAFC] dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="p-3 text-slate-600 dark:text-slate-300 hover:text-[#1664F6]"
                      aria-label="Decrease quantity"
                    >
                      <Minus size={15} />
                    </button>
                    <span className="px-3 font-bold text-sm min-w-[32px] text-center">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => q + 1)}
                      className="p-3 text-slate-600 dark:text-slate-300 hover:text-[#1664F6]"
                      aria-label="Increase quantity"
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAddToCart(product, qty)}
                    className={`flex-1 py-3.5 px-6 rounded-xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all btn-press shadow-md ${
                      isAdultProduct
                        ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white'
                        : 'bg-[#1664F6] hover:bg-[#1354D1] text-white shadow-blue-600/25'
                    }`}
                  >
                    <ShoppingCart size={18} />
                    Add to Cart
                  </button>
                </div>

                {onBuyNow && (
                  <button
                    type="button"
                    onClick={() => onBuyNow(product, qty)}
                    className={`w-full py-3 rounded-xl font-bold text-sm border transition-all btn-press ${
                      isAdultProduct
                        ? 'bg-zinc-800 border-orange-500/40 text-orange-400 hover:bg-zinc-700'
                        : 'bg-[#EBF2FF] dark:bg-slate-800 border-[#1664F6]/20 text-[#1664F6] dark:text-blue-400 hover:bg-[#dce8ff] dark:hover:bg-slate-700'
                    }`}
                  >
                    Buy Now • Express Checkout
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div>
            <h2
              className={`text-xl sm:text-2xl font-bold mb-5 font-display ${
                isAdultProduct ? 'text-white' : 'text-slate-900 dark:text-white'
              }`}
            >
              {isAdultProduct ? '🔥 More Adult Products' : 'Similar Products'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedProducts.slice(0, 4).map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onAddToCart={(item) => onAddToCart(item, 1)}
                  onClick={onProductClick}
                  isWishlisted={wishlistIds.includes(p.id)}
                  onToggleWishlist={onToggleWishlist}
                  darkMode={darkMode}
                  isAdultMode={isAdultProduct}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

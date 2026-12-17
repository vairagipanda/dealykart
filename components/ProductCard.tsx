import React, { useState } from 'react';
import { Star, Heart, Check } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onClick: (product: Product) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (product: Product) => void;
  darkMode?: boolean;
  isAdultMode?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onClick,
  isWishlisted = false,
  onToggleWishlist,
  isAdultMode,
}) => {
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleWishlist?.(product);
  };

  const discountPct =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  return (
    <div
      onClick={() => onClick(product)}
      className={`rounded-2xl p-3.5 transition-all duration-300 flex flex-col h-full group cursor-pointer ${
        isAdultMode
          ? 'bg-zinc-900 border border-zinc-800 hover:border-orange-500/50 hover:shadow-2xl hover:shadow-orange-500/10'
          : 'bg-white dark:bg-dark-card border border-slate-200/80 dark:border-dark-border shadow-sm hover:shadow-xl hover:-translate-y-1'
      }`}
    >
      {/* Image Box */}
      <div
        className={`relative rounded-xl h-44 sm:h-48 p-4 flex items-center justify-center overflow-hidden mb-3 ${
          isAdultMode ? 'bg-zinc-950' : 'bg-[#F6F8FC] dark:bg-slate-800/60'
        }`}
      >
        {/* Top-left Badge */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1">
          {isAdultMode ? (
            <span className="px-2.5 py-0.5 bg-orange-500 text-white text-[10px] font-bold rounded-full shadow-sm">
              18+
            </span>
          ) : product.discountLabel || discountPct > 0 ? (
            <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full text-white bg-[#EF4444] shadow-sm">
              {product.discountLabel || `-${discountPct}%`}
            </span>
          ) : product.isHot ? (
            <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full text-white bg-[#1664F6] shadow-sm">
              Best Seller
            </span>
          ) : product.tag ? (
            <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full text-white bg-[#1664F6] shadow-sm">
              {product.tag}
            </span>
          ) : null}
        </div>

        {/* Top-right Wishlist Heart */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-sm ${
            isWishlisted
              ? 'bg-red-50 text-red-500 dark:bg-red-900/40'
              : isAdultMode
                ? 'bg-zinc-800/90 text-zinc-400 hover:text-orange-400'
                : 'bg-white/90 dark:bg-slate-800/90 text-slate-400 hover:text-red-500'
          }`}
        >
          <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>

        <img
          src={product.image}
          alt={product.title}
          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      {/* Details */}
      <div className="flex flex-col flex-grow px-0.5">
        <h3
          className={`text-sm font-bold line-clamp-1 mb-0.5 transition-colors ${
            isAdultMode
              ? 'text-zinc-100 group-hover:text-orange-400'
              : 'text-slate-900 dark:text-white group-hover:text-[#1664F6]'
          }`}
        >
          {product.title}
        </h3>
        <p
          className={`text-xs line-clamp-1 mb-2.5 ${
            isAdultMode ? 'text-zinc-500' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {product.description || product.category}
        </p>

        {/* Price */}
        <div className="flex items-baseline gap-2 mb-1.5">
          <span
            className={`text-base sm:text-lg font-extrabold ${
              isAdultMode ? 'text-orange-400' : 'text-slate-900 dark:text-white'
            }`}
          >
            ₹{product.price.toLocaleString('en-IN')}
          </span>
          {product.originalPrice > product.price && (
            <span
              className={`text-xs line-through ${
                isAdultMode ? 'text-zinc-600' : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              ₹{product.originalPrice.toLocaleString('en-IN')}
            </span>
          )}
        </div>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-3.5">
          <div className="flex items-center gap-0.5 text-amber-400">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={12}
                fill={i < Math.round(product.rating) ? 'currentColor' : 'none'}
                className={
                  i < Math.round(product.rating)
                    ? 'text-amber-400'
                    : 'text-slate-300 dark:text-slate-600'
                }
              />
            ))}
          </div>
          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
            {product.rating}
          </span>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            ({product.reviews})
          </span>
        </div>

        {/* Add to Cart Pill Button */}
        <button
          type="button"
          onClick={handleAdd}
          className={`mt-auto w-full py-2.5 rounded-xl font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all btn-press ${
            justAdded
              ? 'bg-emerald-600 text-white'
              : isAdultMode
                ? 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white'
                : 'bg-[#1664F6] hover:bg-[#1354D1] text-white shadow-sm shadow-blue-600/20'
          }`}
        >
          {justAdded ? (
            <>
              <Check size={15} /> Added to Cart
            </>
          ) : (
            'Add to Cart'
          )}
        </button>
      </div>
    </div>
  );
};

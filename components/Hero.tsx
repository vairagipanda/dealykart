import React, { useState } from 'react';
import { Product, HeroConfig, CategoryItem } from '../types';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Truck,
  ShieldCheck,
  Headphones,
  RotateCcw,
} from 'lucide-react';

interface HeroProps {
  onCategoryClick: (cat: string) => void;
  dealProduct?: Product;
  featuredProducts?: Product[];
  categories: CategoryItem[];
  config?: HeroConfig;
  onShopNow: () => void;
  onProductClick?: (product: Product) => void;
  darkMode?: boolean;
  categoriesRef?: React.RefObject<HTMLDivElement | null>;
}

export const Hero: React.FC<HeroProps> = ({
  onCategoryClick,
  dealProduct,
  featuredProducts = [],
  categories,
  config,
  onShopNow,
  onProductClick,
  categoriesRef,
}) => {
  const slides: Array<{
    eyebrow: string;
    title: string;
    subtitle: string;
    description: string;
    buttonText: string;
    image: string;
    product?: Product;
  }> = [];

  if (dealProduct) {
    slides.push({
      eyebrow: 'DEAL OF THE DAY',
      title: dealProduct.title,
      subtitle: dealProduct.discountLabel || 'Limited Time Offer • Special Savings',
      description:
        dealProduct.description ||
        'Discover top-rated quality with fast delivery and verified warranty.',
      buttonText: config?.buttonText || 'Shop Now',
      image: dealProduct.image,
      product: dealProduct,
    });
  }

  slides.push({
    eyebrow: 'NEW ARRIVAL',
    title: config?.title?.replace(/\n/g, ' ') || 'Big Savings On Top Brands',
    subtitle: config?.subtitle || 'More Value. More Possibilities.',
    description:
      'Discover curated deals with fast delivery, secure checkout, and everyday low prices.',
    buttonText: config?.buttonText || 'Shop Now',
    image:
      config?.imageUrl ||
      featuredProducts[0]?.image ||
      '/images/hero-phone.jpg',
    product: featuredProducts[0],
  });

  featuredProducts.slice(0, 2).forEach((p) => {
    if (p.id !== dealProduct?.id && p.id !== featuredProducts[0]?.id) {
      slides.push({
        eyebrow: p.isHot ? 'POPULAR PICK' : 'FEATURED',
        title: p.title,
        subtitle: p.discountLabel || `Only ₹${p.price}`,
        description: p.description,
        buttonText: 'Shop Now',
        image: p.image,
        product: p,
      });
    }
  });

  const [activeSlide, setActiveSlide] = useState(0);
  const current = slides[activeSlide % slides.length] || slides[0];

  const handlePrev = () => {
    setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setActiveSlide((prev) => (prev + 1) % slides.length);
  };

  const trustItems = [
    {
      icon: Truck,
      title: 'Free Shipping',
      desc: 'On orders over ₹499',
    },
    {
      icon: ShieldCheck,
      title: 'Secure Payment',
      desc: '100% secure checkout',
    },
    {
      icon: Headphones,
      title: '24/7 Support',
      desc: "We're here to help",
    },
    {
      icon: RotateCcw,
      title: 'Easy Returns',
      desc: '30-day return policy',
    },
  ];

  return (
    <div className="mb-8">
      {/* Hero Banner */}
      <div className="container mx-auto px-4 lg:px-6 pt-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#050E24] via-[#0A2259] to-[#0E3A8A] text-white shadow-xl">
          {/* Glowing abstract wave accents */}
          <div className="absolute -top-24 -right-16 w-96 h-96 bg-[#1664F6]/30 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-28 left-1/3 w-80 h-80 bg-cyan-400/15 rounded-full blur-3xl pointer-events-none" />
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 75% 45%, rgba(59,130,246,0.45) 0%, transparent 55%)',
            }}
          />

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 items-center gap-8 px-6 sm:px-10 lg:px-14 py-10 md:py-14">
            {/* Left Copy */}
            <div className="md:col-span-7 space-y-4">
              <span className="inline-block text-[11px] font-bold tracking-[0.18em] uppercase text-blue-300">
                {current.eyebrow}
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight font-display tracking-tight line-clamp-2">
                {current.title}
              </h1>
              <p className="text-base sm:text-lg font-medium text-blue-100">
                {current.subtitle}
              </p>
              <p className="text-sm text-slate-300 max-w-lg line-clamp-2">
                {current.description}
              </p>

              <div className="pt-2 flex items-center gap-4">
                <button
                  onClick={() => {
                    if (current.product && onProductClick) {
                      onProductClick(current.product);
                    } else {
                      onShopNow();
                    }
                  }}
                  className="inline-flex items-center gap-2 bg-[#1664F6] hover:bg-[#1354D1] text-white font-semibold text-sm px-6 py-3 rounded-full shadow-lg shadow-blue-600/35 transition-all hover:scale-[1.02] btn-press"
                >
                  {current.buttonText}
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            {/* Right Showcase Image */}
            <div className="md:col-span-5 flex items-center justify-center relative">
              <div className="absolute w-56 h-56 sm:w-64 sm:h-64 bg-blue-500/25 rounded-full blur-2xl" />
              <img
                src={current.image}
                alt={current.title}
                onClick={() => current.product && onProductClick?.(current.product)}
                className={`relative h-48 sm:h-60 lg:h-64 w-auto object-contain rounded-2xl drop-shadow-[0_20px_35px_rgba(0,0,0,0.5)] transition-transform duration-500 hover:scale-105 ${
                  current.product ? 'cursor-pointer' : ''
                }`}
              />
            </div>
          </div>

          {/* Bottom Controls: Dots + Arrows */}
          {slides.length > 1 && (
            <div className="relative z-10 flex items-center justify-between px-6 sm:px-10 lg:px-14 pb-5">
              <div className="flex items-center gap-1.5">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === activeSlide % slides.length
                        ? 'w-6 bg-white'
                        : 'w-1.5 bg-white/40 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrev}
                  aria-label="Previous slide"
                  className="w-8 h-8 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={handleNext}
                  aria-label="Next slide"
                  className="w-8 h-8 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Trust / Value Proposition Strip */}
        <div className="mt-5 bg-white dark:bg-dark-card rounded-2xl border border-slate-200/80 dark:border-dark-border shadow-sm px-4 py-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 divide-y-0 lg:divide-x divide-slate-100 dark:divide-slate-800">
            {trustItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-center gap-3 lg:pl-4 first:lg:pl-0"
                >
                  <div className="w-10 h-10 rounded-full bg-[#EBF2FF] dark:bg-blue-900/30 text-[#1664F6] dark:text-blue-400 flex items-center justify-center shrink-0">
                    <Icon size={20} strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                      {item.title}
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Shop by Category Strip */}
      <div ref={categoriesRef} className="container mx-auto px-4 lg:px-6 mt-9">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-display">
              Shop by Category
            </h3>
          </div>
          <button
            onClick={() => onCategoryClick('All')}
            className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#1664F6] flex items-center gap-1 transition-colors"
          >
            View All <ArrowRight size={14} />
          </button>
        </div>

        {categories.length === 0 ? (
          <p className="text-slate-400 dark:text-slate-500 text-sm">
            No categories found. Admin needs to add them.
          </p>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
            {categories.map((cat) => (
              <button
                key={cat.name}
                onClick={() => onCategoryClick(cat.name)}
                className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-white dark:bg-dark-card border border-slate-200/80 dark:border-dark-border hover:border-[#1664F6]/50 hover:shadow-md transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-[#F4F7FB] dark:bg-slate-800 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  {cat.icon}
                </div>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 group-hover:text-[#1664F6] truncate w-full text-center">
                  {cat.name}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

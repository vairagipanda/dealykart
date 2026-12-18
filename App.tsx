import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { ProductDetail } from './components/ProductDetail';
import { Auth } from './components/Auth';
import { Profile } from './components/Profile';
import { AdminPanel } from './components/AdminPanel';
import { AdultVerification } from './components/AdultVerification';
import { Checkout, OrderSuccess, TrackOrder } from './components/Checkout';
import { api } from './services/api';
import { PRODUCTS as INITIAL_PRODUCTS, CATEGORIES_LIST as INITIAL_CATEGORIES } from './constants';
import { CartItem, Product, ViewState, User, CategoryItem, HeroConfig, OrderInfo } from './types';
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Heart,
  CheckCircle2,
  CreditCard,
} from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>(ViewState.HOME);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('dealykart-wishlist') || '[]');
    } catch {
      return [];
    }
  });
  const [lastOrder, setLastOrder] = useState<OrderInfo | null>(() => {
    try {
      const saved = localStorage.getItem('dealykart-last-order');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Light mode default to match crisp white storefront; user can toggle dark mode anytime
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dealykart-dark-mode');
      if (saved !== null) return JSON.parse(saved);
    }
    return false;
  });

  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<CategoryItem[]>(INITIAL_CATEGORIES);
  const [heroConfig, setHeroConfig] = useState<HeroConfig | undefined>(undefined);
  const [isAdultVerified, setIsAdultVerified] = useState(false);
  const [showAdultModal, setShowAdultModal] = useState(false);
  const [pendingAdultTarget, setPendingAdultTarget] = useState<{
    category?: string;
    product?: Product;
  } | null>(null);

  const productsSectionRef = useRef<HTMLDivElement>(null);
  const categoriesSectionRef = useRef<HTMLDivElement>(null);
  const dealsSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('dealykart-dark-mode', JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('dealykart-wishlist', JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  const toggleDarkMode = () => setDarkMode(!darkMode);

  useEffect(() => {
    const fetchData = async () => {
      const data = await api.getData();
      if (data) {
        if (data.products && data.products.length > 0) setProducts(data.products);
        if (data.categories && data.categories.length > 0) setCategories(data.categories);
        if (data.heroConfig) setHeroConfig(data.heroConfig);
      }
    };
    fetchData();
  }, []);

  const refreshData = async () => {
    const data = await api.getData();
    if (data) {
      setProducts(data.products || []);
      setCategories(data.categories || []);
      setHeroConfig(data.heroConfig);
    }
  };

  const checkAdultAccess = (targetCategory?: string, targetProduct?: Product) => {
    if (isAdultVerified) return true;
    const isAdultContent = targetCategory === 'Adult' || (targetProduct && targetProduct.isAdult);
    if (isAdultContent) {
      setPendingAdultTarget({ category: targetCategory, product: targetProduct });
      setShowAdultModal(true);
      return false;
    }
    return true;
  };

  const handleAdultVerify = (isOver18: boolean) => {
    setShowAdultModal(false);
    if (isOver18) {
      setIsAdultVerified(true);
      if (pendingAdultTarget?.product) {
        setSelectedProduct(pendingAdultTarget.product);
        setView(ViewState.PRODUCT_DETAIL);
        window.scrollTo(0, 0);
      } else if (pendingAdultTarget?.category) {
        setActiveCategory(pendingAdultTarget.category);
        setView(ViewState.HOME);
        setSearchQuery('');
        window.scrollTo(0, 0);
      }
      setPendingAdultTarget(null);
    } else {
      setPendingAdultTarget(null);
      setView(ViewState.HOME);
      setActiveCategory('All');
    }
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { ...product, quantity }];
    });
  };

  const handleBuyNow = (product: Product, quantity = 1) => {
    handleAddToCart(product, quantity);
    setView(ViewState.CHECKOUT);
    window.scrollTo(0, 0);
  };

  const handleToggleWishlist = (product: Product) => {
    setWishlistIds((prev) =>
      prev.includes(product.id)
        ? prev.filter((id) => id !== product.id)
        : [...prev, product.id]
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
      )
    );
  };

  const handleProductClick = (product: Product) => {
    if (!checkAdultAccess(undefined, product)) return;
    setSelectedProduct(product);
    setView(ViewState.PRODUCT_DETAIL);
    window.scrollTo(0, 0);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setActiveCategory('All');
    setView(ViewState.SEARCH_RESULTS);
    window.scrollTo(0, 0);
  };

  const handleCategoryClick = (cat: string) => {
    if (!checkAdultAccess(cat)) return;
    setActiveCategory(cat);
    setView(ViewState.HOME);
    setSearchQuery('');
    window.scrollTo(0, 0);
  };

  const handleVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Voice search is not supported in this browser.');
      return;
    }
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      handleSearch(transcript);
    };
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const scrollToSection = (section: 'products' | 'categories' | 'deals') => {
    const map = {
      products: productsSectionRef,
      categories: categoriesSectionRef,
      deals: dealsSectionRef,
    };
    map[section]?.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    if (activeCategory === 'Adult') {
      const matchesSearch =
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase());
      return p.isAdult && matchesSearch;
    }
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const hideAdult = !isAdultVerified && p.isAdult;
    return matchesCategory && matchesSearch && !hideAdult;
  });

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shipping = subtotal >= 499 || subtotal === 0 ? 0 : 49;
  const total = subtotal + shipping;

  const dealOfTheDay = products.find((p) => p.isDealOfDay && (!p.isAdult || isAdultVerified));
  const hotProducts = products.filter((p) => p.isHot && (!p.isAdult || isAdultVerified));
  const bestDeals = products.filter(
    (p) =>
      (!p.isAdult || isAdultVerified) &&
      (p.originalPrice > p.price || Boolean(p.discountLabel))
  );
  const wishlistedProducts = products.filter((p) => wishlistIds.includes(p.id));
  const isAdultMode = activeCategory === 'Adult' && isAdultVerified;

  const handleOrderComplete = (order: OrderInfo) => {
    setLastOrder(order);
    localStorage.setItem('dealykart-last-order', JSON.stringify(order));
    void api.saveOrder(order);
    setCart([]);
    setView(ViewState.ORDER_SUCCESS);
    window.scrollTo(0, 0);
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
    setTimeout(() => setNewsletterSubscribed(false), 4000);
  };

  const renderHome = () => (
    <div
      className={`pb-12 min-h-screen transition-colors duration-300 ${
        isAdultMode ? 'bg-black text-white' : 'bg-[#F4F7FB] dark:bg-dark-bg'
      }`}
    >
      {view === ViewState.HOME && !searchQuery && !isAdultMode && (
        <Hero
          onCategoryClick={handleCategoryClick}
          dealProduct={dealOfTheDay}
          featuredProducts={hotProducts}
          categories={categories}
          config={heroConfig}
          onShopNow={() => scrollToSection('products')}
          onProductClick={handleProductClick}
          darkMode={darkMode}
          categoriesRef={categoriesSectionRef}
        />
      )}

      {/* Adult Section Header */}
      {isAdultMode && (
        <div className="bg-gradient-to-r from-black via-zinc-900 to-black border-b border-orange-500/30 py-8 mb-8">
          <div className="container mx-auto px-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="text-3xl">🔥</span>
              <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-orange-500 to-yellow-500 font-display">
                ADULT ZONE
              </h1>
              <span className="text-3xl">🔥</span>
            </div>
            <p className="text-zinc-400 text-sm">
              Premium 18+ Products • Discreet Packaging • Fast Delivery
            </p>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 lg:px-6 space-y-10">
        {(view === ViewState.SEARCH_RESULTS || searchQuery) && (
          <div className="pt-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Results for "<span className="text-[#1664F6]">{searchQuery}</span>"
            </h2>
            <button
              onClick={() => {
                setSearchQuery('');
                setView(ViewState.HOME);
              }}
              className="text-sm font-semibold text-[#1664F6] hover:underline"
            >
              Clear Search
            </button>
          </div>
        )}

        {/* Popular Products (Hot Products) */}
        {view === ViewState.HOME &&
          activeCategory === 'All' &&
          !searchQuery &&
          hotProducts.length > 0 && (
            <section ref={productsSectionRef}>
              <div className="flex items-end justify-between mb-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-display">
                    Popular Products
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    Discover the most loved items by our customers.
                  </p>
                </div>
                <button
                  onClick={() => scrollToSection('deals')}
                  className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#1664F6] flex items-center gap-1"
                >
                  View All <ArrowRight size={14} />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {hotProducts.slice(0, 8).map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={(p) => handleAddToCart(p, 1)}
                    onClick={handleProductClick}
                    isWishlisted={wishlistIds.includes(product.id)}
                    onToggleWishlist={handleToggleWishlist}
                    darkMode={darkMode}
                  />
                ))}
              </div>
            </section>
          )}

        {/* Mid-page Limited Time Offer Banner */}
        {view === ViewState.HOME && activeCategory === 'All' && !searchQuery && !isAdultMode && (
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#050E24] via-[#0A2259] to-[#11429E] text-white px-6 sm:px-10 lg:px-12 py-8 sm:py-10 shadow-lg">
            <div className="absolute -right-12 -top-12 w-64 h-64 bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2.5 text-center md:text-left">
                <span className="text-xs font-bold uppercase tracking-widest text-blue-300">
                  Limited Time Offer
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold font-display">
                  Up to 30% Off
                </h2>
                <p className="text-sm text-blue-100">
                  On Selected Top-Rated Deals & Everyday Essentials
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => scrollToSection('deals')}
                    className="inline-flex items-center gap-2 bg-white text-[#0A2259] hover:bg-blue-50 font-bold text-xs sm:text-sm px-6 py-2.5 rounded-full shadow-md transition-all btn-press"
                  >
                    Shop Deals <ArrowRight size={15} />
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <img
                  src="/images/promo-phones.jpg"
                  alt="Limited Time Offer"
                  onClick={() => scrollToSection('deals')}
                  className="h-36 sm:h-44 w-auto object-contain rounded-2xl drop-shadow-2xl cursor-pointer hover:scale-105 transition-transform"
                />
              </div>
            </div>
          </section>
        )}

        {/* Best Deals Section */}
        {view === ViewState.HOME &&
          activeCategory === 'All' &&
          !searchQuery &&
          bestDeals.length > 0 && (
            <section ref={dealsSectionRef}>
              <div className="flex items-end justify-between mb-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-display">
                    Best Deals
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    Top offers. Limited time only.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {bestDeals.slice(0, 4).map((product) => (
                  <ProductCard
                    key={`deal-${product.id}`}
                    product={product}
                    onAddToCart={(p) => handleAddToCart(p, 1)}
                    onClick={handleProductClick}
                    isWishlisted={wishlistIds.includes(product.id)}
                    onToggleWishlist={handleToggleWishlist}
                    darkMode={darkMode}
                  />
                ))}
              </div>
            </section>
          )}

        {/* Active Category / All Products Section */}
        <section ref={hotProducts.length === 0 ? productsSectionRef : undefined}>
          {activeCategory !== 'All' && !searchQuery && !isAdultMode && (
            <div className="pt-6 mb-5 flex items-center gap-3">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-display">
                {activeCategory}
              </h2>
              <span className="text-xs font-semibold text-slate-500 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1 rounded-full">
                {filteredProducts.length} items
              </span>
            </div>
          )}

          {activeCategory === 'All' && !searchQuery && (
            <div className="flex items-end justify-between mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-display">
                  All Products
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Browse our complete catalog
                </p>
              </div>
            </div>
          )}

          {filteredProducts.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-dark-card rounded-3xl border border-slate-200/80 dark:border-dark-border">
              <div className="w-16 h-16 rounded-full bg-[#F4F7FB] dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
                <ShoppingBag size={28} className="text-slate-400" />
              </div>
              <p className="text-xl font-bold text-slate-900 dark:text-white mb-1">
                No products found
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
                Try adjusting your search or category filter
              </p>
              <button
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                  setView(ViewState.HOME);
                }}
                className="bg-[#1664F6] hover:bg-[#1354D1] text-white font-semibold py-2.5 px-7 rounded-full text-sm"
              >
                View All Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={(p) => handleAddToCart(p, 1)}
                  onClick={handleProductClick}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={handleToggleWishlist}
                  darkMode={darkMode}
                  isAdultMode={isAdultMode}
                />
              ))}
            </div>
          )}
        </section>

        {/* Stay Connected Newsletter Banner */}
        {!isAdultMode && (
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#050E24] via-[#0A2259] to-[#0E3A8A] text-white px-6 sm:px-10 py-8 sm:py-10 shadow-lg">
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="max-w-md text-center md:text-left">
                <h2 className="text-xl sm:text-2xl font-extrabold font-display mb-1">
                  Stay Connected
                </h2>
                <p className="text-xs sm:text-sm text-blue-100 mb-4">
                  Get the latest updates, exclusive offers, and new arrivals.
                </p>
                <form onSubmit={handleNewsletterSubmit} className="relative flex items-center max-w-sm mx-auto md:mx-0">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Your email address"
                    className="w-full h-11 pl-4 pr-12 rounded-full bg-white/10 border border-white/25 text-white placeholder-blue-200/70 text-sm focus:outline-none focus:border-white"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="absolute right-1.5 w-8 h-8 rounded-full bg-[#1664F6] hover:bg-[#1354D1] text-white flex items-center justify-center transition-colors"
                  >
                    <ArrowRight size={15} />
                  </button>
                </form>
                {newsletterSubscribed && (
                  <p className="mt-2 text-xs text-emerald-300 flex items-center justify-center md:justify-start gap-1">
                    <CheckCircle2 size={14} /> Subscribed! Thanks for joining.
                  </p>
                )}
              </div>
              <div className="hidden md:flex items-center gap-5 text-right">
                <img
                  src="/images/hero-phone.jpg"
                  alt="Stay Connected"
                  className="h-28 w-auto object-contain rounded-2xl drop-shadow-xl"
                />
                <div>
                  <p className="text-lg font-display font-bold text-blue-200">
                    Your Next Deal Awaits
                  </p>
                  <p className="text-xs text-slate-300">Curated daily by Dealykart</p>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );

  const renderCart = () => (
    <div className="container mx-auto px-4 lg:px-6 py-8 max-w-5xl min-h-screen">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => setView(ViewState.HOME)}
          className="w-9 h-9 rounded-full bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-[#1664F6]"
          aria-label="Back"
        >
          <ArrowLeft size={16} />
        </button>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white font-display">
          Your Cart ({cart.reduce((acc, i) => acc + i.quantity, 0)})
        </h1>
      </div>

      {cart.length === 0 ? (
        <div className="bg-white dark:bg-dark-card p-12 rounded-3xl shadow-sm text-center border border-slate-200/80 dark:border-dark-border">
          <div className="bg-[#F4F7FB] dark:bg-slate-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5">
            <CreditCard size={34} className="text-slate-400" />
          </div>
          <h2 className="text-xl font-bold mb-1 text-slate-900 dark:text-white">
            Your cart is empty
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            Looks like you haven't added anything yet
          </p>
          <button
            onClick={() => setView(ViewState.HOME)}
            className="bg-[#1664F6] hover:bg-[#1354D1] text-white font-semibold py-3 px-8 rounded-full shadow-md shadow-blue-600/20 transition-all btn-press"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-3.5">
            {cart.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-dark-card p-4 rounded-2xl shadow-sm border border-slate-200/80 dark:border-dark-border flex items-center gap-4"
              >
                <div
                  onClick={() => handleProductClick(item)}
                  className="w-20 h-20 sm:w-24 sm:h-24 bg-[#F6F8FC] dark:bg-slate-800 rounded-xl shrink-0 flex items-center justify-center p-2 cursor-pointer"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3
                        onClick={() => handleProductClick(item)}
                        className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate cursor-pointer hover:text-[#1664F6]"
                      >
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-400">{item.category}</p>
                    </div>
                    <button
                      onClick={() => handleRemoveFromCart(item.id)}
                      className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg transition-colors"
                      aria-label="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <p className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </p>
                    <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-full bg-[#F8FAFC] dark:bg-slate-800">
                      <button
                        onClick={() => handleUpdateQuantity(item.id, -1)}
                        className="p-2 text-slate-600 dark:text-slate-300 hover:text-[#1664F6]"
                        aria-label="Decrease"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="px-3 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleUpdateQuantity(item.id, 1)}
                        className="p-2 text-slate-600 dark:text-slate-300 hover:text-[#1664F6]"
                        aria-label="Increase"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4">
            <div className="bg-white dark:bg-dark-card p-6 rounded-2xl shadow-sm border border-slate-200/80 dark:border-dark-border sticky top-24">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
                Order Summary
              </h3>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Shipping</span>
                  <span className="text-emerald-600 font-semibold">
                    {shipping === 0 ? 'Free' : `₹${shipping}`}
                  </span>
                </div>
                <div className="h-px bg-slate-100 dark:bg-slate-800 my-2" />
                <div className="flex justify-between text-lg font-extrabold text-slate-900 dark:text-white">
                  <span>Total</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  setView(ViewState.CHECKOUT);
                  window.scrollTo(0, 0);
                }}
                className="w-full mt-5 bg-[#1664F6] hover:bg-[#1354D1] text-white font-semibold py-3.5 rounded-full flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 transition-all btn-press"
              >
                Proceed to Checkout <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderWishlist = () => (
    <div className="container mx-auto px-4 lg:px-6 py-8 max-w-6xl min-h-screen">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => setView(ViewState.HOME)}
          className="w-9 h-9 rounded-full bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-[#1664F6]"
          aria-label="Back"
        >
          <ArrowLeft size={16} />
        </button>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white font-display">
          Your Wishlist ({wishlistedProducts.length})
        </h1>
      </div>

      {wishlistedProducts.length === 0 ? (
        <div className="bg-white dark:bg-dark-card p-12 rounded-3xl shadow-sm text-center border border-slate-200/80 dark:border-dark-border">
          <div className="bg-[#F4F7FB] dark:bg-slate-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5">
            <Heart size={32} className="text-slate-400" />
          </div>
          <h2 className="text-xl font-bold mb-1 text-slate-900 dark:text-white">
            No saved items yet
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            Tap the heart icon on any product to save it for later.
          </p>
          <button
            onClick={() => setView(ViewState.HOME)}
            className="bg-[#1664F6] hover:bg-[#1354D1] text-white font-semibold py-3 px-8 rounded-full"
          >
            Explore Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {wishlistedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={(p) => handleAddToCart(p, 1)}
              onClick={handleProductClick}
              isWishlisted={true}
              onToggleWishlist={handleToggleWishlist}
              darkMode={darkMode}
            />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FB] dark:bg-dark-bg transition-colors duration-300">
      <Header
        cart={cart}
        wishlistCount={wishlistIds.length}
        currentView={view}
        onViewChange={setView}
        onSearch={handleSearch}
        onVoiceSearch={handleVoiceSearch}
        isListening={isListening}
        activeCategory={activeCategory}
        onCategoryClick={handleCategoryClick}
        user={user}
        categories={categories}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        isAdultMode={isAdultMode}
        onScrollToSection={scrollToSection}
      />

      <main className="flex-grow">
        {(view === ViewState.HOME || view === ViewState.SEARCH_RESULTS) && renderHome()}

        {view === ViewState.PRODUCT_DETAIL && selectedProduct && (
          <ProductDetail
            product={selectedProduct}
            relatedProducts={products.filter(
              (p) => p.category === selectedProduct.category && p.id !== selectedProduct.id
            )}
            onBack={() => setView(ViewState.HOME)}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onProductClick={handleProductClick}
            isWishlisted={wishlistIds.includes(selectedProduct.id)}
            onToggleWishlist={handleToggleWishlist}
            wishlistIds={wishlistIds}
            darkMode={darkMode}
            isAdultMode={selectedProduct.isAdult}
          />
        )}

        {view === ViewState.CART && renderCart()}

        {view === ViewState.WISHLIST && renderWishlist()}

        {view === ViewState.CHECKOUT && (
          <Checkout
            cart={cart}
            subtotal={subtotal}
            user={user}
            onBackToCart={() => setView(ViewState.CART)}
            onOrderComplete={handleOrderComplete}
          />
        )}

        {view === ViewState.ORDER_SUCCESS && lastOrder && (
          <OrderSuccess
            order={lastOrder}
            onTrackOrder={() => setView(ViewState.TRACK_ORDER)}
            onContinueShopping={() => setView(ViewState.HOME)}
          />
        )}

        {view === ViewState.TRACK_ORDER && (
          <TrackOrder
            order={lastOrder}
            onBack={() => setView(ViewState.HOME)}
            onContinueShopping={() => setView(ViewState.HOME)}
          />
        )}

        {(view === ViewState.LOGIN || view === ViewState.REGISTER) && (
          <Auth
            onLogin={(u) => {
              setUser(u);
              setView(ViewState.HOME);
            }}
            onCancel={() => setView(ViewState.HOME)}
            darkMode={darkMode}
          />
        )}

        {view === ViewState.PROFILE && user && (
          <Profile
            user={user}
            onLogout={() => {
              setUser(null);
              setView(ViewState.HOME);
              setIsAdultVerified(false);
            }}
            onGoAdmin={() => setView(ViewState.ADMIN_DASHBOARD)}
            onUpdateUser={(u) => setUser(u)}
            darkMode={darkMode}
          />
        )}

        {view === ViewState.ADMIN_DASHBOARD && user?.role === 'admin' && (
          <AdminPanel
            products={products}
            categories={categories}
            onRefresh={refreshData}
            darkMode={darkMode}
          />
        )}
      </main>

      {showAdultModal && <AdultVerification onVerify={handleAdultVerify} />}

      {/* Clean Light Footer matching reference */}
      <footer
        className={`border-t transition-colors ${
          isAdultMode
            ? 'bg-black border-orange-500/20 text-zinc-400'
            : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
        }`}
      >
        {isAdultMode ? (
          <div className="container mx-auto px-4 py-10 text-center">
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className="text-2xl">🔞</span>
              <span className="text-lg font-bold text-orange-400 font-display">ADULT ZONE</span>
            </div>
            <p className="text-xs text-zinc-500 mb-2">
              18+ Only • Discreet Packaging • Private Billing
            </p>
            <p className="text-xs text-zinc-500">
              Designed and Developed by{' '}
              <a
                href="https://abikrammondal.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-orange-400 hover:underline font-medium"
              >
                ABikram Mondal
              </a>
            </p>
          </div>
        ) : (
          <div className="container mx-auto px-4 lg:px-6 py-10">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-8 pb-8 border-b border-slate-100 dark:border-slate-800">
              <div className="col-span-2 md:col-span-1 space-y-3">
                <img src="/logo.png" alt="Dealykart" className="h-8 object-contain" />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Better Deals. Brighter Shopping.
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
                  Quick Links
                </h4>
                <ul className="space-y-2 text-xs">
                  <li>
                    <button onClick={() => setView(ViewState.HOME)} className="hover:text-[#1664F6]">
                      Home
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        setView(ViewState.HOME);
                        setTimeout(() => scrollToSection('products'), 50);
                      }}
                      className="hover:text-[#1664F6]"
                    >
                      Shop
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        setView(ViewState.HOME);
                        setTimeout(() => scrollToSection('deals'), 50);
                      }}
                      className="hover:text-[#1664F6]"
                    >
                      Best Deals
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setView(ViewState.WISHLIST)}
                      className="hover:text-[#1664F6]"
                    >
                      Wishlist
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
                  Categories
                </h4>
                <ul className="space-y-2 text-xs">
                  {categories.slice(0, 4).map((c) => (
                    <li key={c.name}>
                      <button
                        onClick={() => handleCategoryClick(c.name)}
                        className="hover:text-[#1664F6]"
                      >
                        {c.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
                  Customer Service
                </h4>
                <ul className="space-y-2 text-xs">
                  <li>
                    <button
                      onClick={() => setView(ViewState.TRACK_ORDER)}
                      className="hover:text-[#1664F6]"
                    >
                      Track Order
                    </button>
                  </li>
                  <li>
                    <button onClick={() => setView(ViewState.CART)} className="hover:text-[#1664F6]">
                      Shopping Cart
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setView(ViewState.LOGIN)}
                      className="hover:text-[#1664F6]"
                    >
                      My Account
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
                  Payment Methods
                </h4>
                <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                  <span className="px-2 py-1 rounded bg-[#F4F7FB] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                    VISA
                  </span>
                  <span className="px-2 py-1 rounded bg-[#F4F7FB] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                    Mastercard
                  </span>
                  <span className="px-2 py-1 rounded bg-[#F4F7FB] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                    UPI
                  </span>
                  <span className="px-2 py-1 rounded bg-[#F4F7FB] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                    COD
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
              <p>© 2026 Dealykart, Inc. All rights reserved.</p>
              <p>
                Designed and Developed by{' '}
                <a
                  href="https://abikrammondal.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1664F6] hover:underline font-medium"
                >
                  ABikram Mondal
                </a>
              </p>
            </div>
          </div>
        )}
      </footer>
    </div>
  );
};

export default App;

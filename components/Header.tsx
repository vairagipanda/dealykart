import React, { useState } from 'react';
import {
  Search,
  ShoppingCart,
  Mic,
  User as UserIcon,
  Moon,
  Sun,
  Menu,
  X,
  Heart,
  Package,
} from 'lucide-react';
import { CartItem, ViewState, User, CategoryItem } from '../types';

interface HeaderProps {
  cart: CartItem[];
  wishlistCount: number;
  currentView: ViewState;
  onViewChange: (view: ViewState) => void;
  onSearch: (query: string) => void;
  onVoiceSearch: () => void;
  isListening: boolean;
  activeCategory: string;
  onCategoryClick: (cat: string) => void;
  user: User | null;
  categories: CategoryItem[];
  darkMode: boolean;
  onToggleDarkMode: () => void;
  isAdultMode?: boolean;
  onScrollToSection?: (section: 'products' | 'categories' | 'deals') => void;
}

export const Header: React.FC<HeaderProps> = ({
  cart,
  wishlistCount,
  currentView,
  onViewChange,
  onSearch,
  onVoiceSearch,
  isListening,
  activeCategory,
  onCategoryClick,
  user,
  categories,
  darkMode,
  onToggleDarkMode,
  isAdultMode,
  onScrollToSection,
}) => {
  const [searchValue, setSearchValue] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim()) {
      onSearch(searchValue);
      setSearchOpen(false);
    }
  };

  const navLinkClass = (active: boolean) =>
    `relative py-1 text-sm font-medium transition-colors cursor-pointer ${
      isAdultMode
        ? active
          ? 'text-orange-400 font-semibold'
          : 'text-zinc-300 hover:text-orange-400'
        : active
          ? 'text-[#1664F6] font-semibold'
          : 'text-slate-600 dark:text-slate-300 hover:text-[#1664F6] dark:hover:text-blue-400'
    }`;

  return (
    <header className="sticky top-0 z-50 flex flex-col">
      {/* Main Top Navigation */}
      <div
        className={`backdrop-blur-md border-b transition-colors ${
          isAdultMode
            ? 'bg-black/95 border-orange-500/30 text-white'
            : 'bg-white/95 dark:bg-slate-900/95 border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white'
        }`}
      >
        <div className="container mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand Logo */}
          <div
            className="flex items-center gap-2.5 cursor-pointer shrink-0 group"
            onClick={() => {
              onCategoryClick('All');
              onViewChange(ViewState.HOME);
            }}
          >
            {isAdultMode ? (
              <div className="flex items-center gap-2">
                <span className="text-2xl">🔞</span>
                <span className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-500 font-display">
                  ADULT ZONE
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <img
                  src="/logo.png"
                  alt="Dealykart"
                  className="h-8 md:h-9 object-contain transition-transform duration-200 group-hover:scale-105"
                />
              </div>
            )}
          </div>

          {/* Center: Clean Nav Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-7">
            <button
              onClick={() => {
                onCategoryClick('All');
                onViewChange(ViewState.HOME);
              }}
              className={navLinkClass(currentView === ViewState.HOME && activeCategory === 'All')}
            >
              Home
              {currentView === ViewState.HOME && activeCategory === 'All' && (
                <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#1664F6] rounded-full" />
              )}
            </button>
            <button
              onClick={() => {
                onViewChange(ViewState.HOME);
                setTimeout(() => onScrollToSection?.('products'), 50);
              }}
              className={navLinkClass(false)}
            >
              Shop
            </button>
            <button
              onClick={() => {
                onViewChange(ViewState.HOME);
                setTimeout(() => onScrollToSection?.('categories'), 50);
              }}
              className={navLinkClass(activeCategory !== 'All' && !isAdultMode)}
            >
              Categories
            </button>
            <button
              onClick={() => {
                onViewChange(ViewState.HOME);
                setTimeout(() => onScrollToSection?.('deals'), 50);
              }}
              className={navLinkClass(false)}
            >
              Deals
            </button>
            <button
              onClick={() => onViewChange(ViewState.TRACK_ORDER)}
              className={navLinkClass(currentView === ViewState.TRACK_ORDER)}
            >
              Track Order
              {currentView === ViewState.TRACK_ORDER && (
                <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#1664F6] rounded-full" />
              )}
            </button>
          </nav>

          {/* Desktop Search Bar */}
          <div className="hidden md:block flex-1 max-w-sm lg:max-w-md">
            <form onSubmit={handleSubmit} className="relative flex items-center">
              <Search
                size={16}
                className={`absolute left-3.5 pointer-events-none ${
                  isAdultMode ? 'text-zinc-500' : 'text-slate-400'
                }`}
              />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder={isAdultMode ? 'Search adult products...' : 'Search products, brands...'}
                className={`w-full h-10 pl-10 pr-16 rounded-full text-sm border transition-all focus:outline-none ${
                  isAdultMode
                    ? 'bg-zinc-900 border-zinc-800 text-white placeholder-zinc-500 focus:border-orange-500'
                    : 'bg-[#F4F7FB] dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:border-[#1664F6] focus:bg-white dark:focus:bg-slate-800'
                }`}
              />
              <button
                type="button"
                onClick={onVoiceSearch}
                title="Voice Search"
                className={`absolute right-9 p-1.5 rounded-full transition-colors ${
                  isListening
                    ? 'text-red-500 animate-pulse'
                    : isAdultMode
                      ? 'text-zinc-500 hover:text-orange-400'
                      : 'text-slate-400 hover:text-[#1664F6]'
                }`}
              >
                <Mic size={15} />
              </button>
              <button
                type="submit"
                aria-label="Search"
                className={`absolute right-1.5 w-7 h-7 rounded-full flex items-center justify-center text-white transition-colors ${
                  isAdultMode
                    ? 'bg-orange-500 hover:bg-orange-600'
                    : 'bg-[#1664F6] hover:bg-[#1354D1]'
                }`}
              >
                <Search size={13} />
              </button>
            </form>
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Mobile Search Toggle */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="md:hidden p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
              aria-label="Search"
            >
              <Search size={20} />
            </button>

            {/* Wishlist */}
            <button
              onClick={() => onViewChange(ViewState.WISHLIST)}
              className={`relative p-2 rounded-full transition-colors ${
                currentView === ViewState.WISHLIST
                  ? 'bg-[#EBF2FF] text-[#1664F6] dark:bg-blue-900/30 dark:text-blue-400'
                  : isAdultMode
                    ? 'text-zinc-300 hover:bg-zinc-800'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              aria-label="Wishlist"
              title="Wishlist"
            >
              <Heart size={20} />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-[#1664F6] text-white text-[10px] font-bold min-w-[16px] h-[16px] px-1 flex items-center justify-center rounded-full">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={onToggleDarkMode}
              className={`p-2 rounded-full transition-colors ${
                isAdultMode
                  ? 'text-zinc-300 hover:bg-zinc-800'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              aria-label="Toggle dark mode"
              title={darkMode ? 'Light mode' : 'Dark mode'}
            >
              {darkMode ? <Sun size={19} className="text-amber-400" /> : <Moon size={19} />}
            </button>

            {/* Account / Profile */}
            {user ? (
              <button
                onClick={() => onViewChange(ViewState.PROFILE)}
                className="hidden sm:flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#F4F7FB] dark:bg-slate-800 hover:bg-[#EBF2FF] dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-[#1664F6] text-white flex items-center justify-center text-xs font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 max-w-[80px] truncate">
                  {user.name}
                </span>
              </button>
            ) : (
              <button
                onClick={() => onViewChange(ViewState.LOGIN)}
                className={`hidden sm:flex items-center gap-1.5 p-2 rounded-full transition-colors ${
                  isAdultMode
                    ? 'text-zinc-300 hover:bg-zinc-800'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                aria-label="Login"
                title="Login / Account"
              >
                <UserIcon size={20} />
              </button>
            )}

            {/* Cart */}
            <button
              onClick={() => onViewChange(ViewState.CART)}
              className={`relative p-2 rounded-full transition-colors ${
                currentView === ViewState.CART
                  ? 'bg-[#EBF2FF] text-[#1664F6] dark:bg-blue-900/30 dark:text-blue-400'
                  : isAdultMode
                    ? 'text-zinc-300 hover:bg-zinc-800'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              aria-label="Shopping Cart"
              title="Your Cart"
            >
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-[#1664F6] text-white text-[10px] font-bold min-w-[17px] h-[17px] px-1 flex items-center justify-center rounded-full shadow-sm">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Expandable Search */}
        {searchOpen && (
          <div className="md:hidden px-4 pb-3 border-t border-slate-100 dark:border-slate-800 pt-2">
            <form onSubmit={handleSubmit} className="relative flex items-center">
              <input
                type="text"
                autoFocus
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search products, brands..."
                className="w-full h-10 pl-4 pr-20 rounded-full bg-[#F4F7FB] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-[#1664F6]"
              />
              <button
                type="button"
                onClick={onVoiceSearch}
                className={`absolute right-10 p-1.5 ${isListening ? 'text-red-500 animate-pulse' : 'text-slate-400'}`}
              >
                <Mic size={16} />
              </button>
              <button
                type="submit"
                className="absolute right-1.5 w-7 h-7 bg-[#1664F6] text-white rounded-full flex items-center justify-center"
              >
                <Search size={14} />
              </button>
            </form>
          </div>
        )}

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden px-4 py-3 border-t border-slate-100 dark:border-slate-800 space-y-2 bg-white dark:bg-slate-900">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  onCategoryClick('All');
                  onViewChange(ViewState.HOME);
                  setMobileMenuOpen(false);
                }}
                className="text-left px-3 py-2 rounded-xl text-sm font-medium bg-[#F4F7FB] dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              >
                Home
              </button>
              <button
                onClick={() => {
                  onViewChange(ViewState.TRACK_ORDER);
                  setMobileMenuOpen(false);
                }}
                className="text-left px-3 py-2 rounded-xl text-sm font-medium bg-[#F4F7FB] dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
              >
                <Package size={15} className="text-[#1664F6]" />
                Track Order
              </button>
            </div>
            {!user ? (
              <button
                onClick={() => {
                  onViewChange(ViewState.LOGIN);
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 bg-[#1664F6] text-white py-2.5 rounded-xl font-semibold text-sm"
              >
                <UserIcon size={16} />
                Login / Register
              </button>
            ) : (
              <button
                onClick={() => {
                  onViewChange(ViewState.PROFILE);
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 bg-[#F4F7FB] dark:bg-slate-800 py-2.5 rounded-xl font-medium text-sm"
              >
                <UserIcon size={16} />
                {user.name}'s Profile
              </button>
            )}
          </div>
        )}
      </div>

      {/* Sub-header Category Pills */}
      <div
        className={`overflow-x-auto scrollbar-hide border-b ${
          isAdultMode
            ? 'bg-zinc-950 border-orange-500/20'
            : 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-slate-100 dark:border-slate-800'
        }`}
      >
        <div className="container mx-auto px-4 lg:px-6">
          <div className="flex items-center gap-1.5 text-xs md:text-sm font-medium h-11 whitespace-nowrap">
            <button
              onClick={() => onCategoryClick('All')}
              className={`px-3.5 py-1 rounded-full transition-all ${
                isAdultMode
                  ? activeCategory === 'All'
                    ? 'bg-orange-500 text-white'
                    : 'text-zinc-400 hover:bg-zinc-800'
                  : activeCategory === 'All'
                    ? 'bg-[#1664F6] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.name}
                onClick={() => onCategoryClick(cat.name)}
                className={`px-3.5 py-1 rounded-full transition-all flex items-center gap-1.5 ${
                  isAdultMode
                    ? activeCategory === cat.name
                      ? 'bg-orange-500 text-white'
                      : 'text-zinc-400 hover:bg-zinc-800'
                    : activeCategory === cat.name
                      ? 'bg-[#1664F6] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>{cat.icon}</span>
                {cat.name}
              </button>
            ))}
            <button
              onClick={() => onCategoryClick('Adult')}
              className={`px-3.5 py-1 rounded-full transition-all flex items-center gap-1.5 ml-1 ${
                activeCategory === 'Adult'
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-sm'
                  : 'bg-zinc-900 dark:bg-zinc-800 text-orange-400 border border-orange-500/30 hover:border-orange-500'
              }`}
            >
              <span>🔞</span>
              18+ Adult
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

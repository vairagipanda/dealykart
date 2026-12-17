import { Product, CategoryItem } from './types';

export const CATEGORIES_LIST: CategoryItem[] = [
  { name: 'Smartphones', icon: '📱' },
  { name: 'Audio', icon: '🎧' },
  { name: 'Wearables', icon: '⌚' },
  { name: 'Laptops', icon: '💻' },
  { name: 'Gaming', icon: '🎮' },
  { name: 'Cameras', icon: '📷' },
  { name: 'Accessories', icon: '🔌' },
  { name: 'Smart Home', icon: '🏠' },
];

export const CATEGORIES = ['All', ...CATEGORIES_LIST.map((c) => c.name)];

export const PRODUCTS: Product[] = [
  {
    id: 'dk-phone-16pro',
    title: 'iPhone 16 Pro',
    price: 119900,
    originalPrice: 129900,
    rating: 4.9,
    reviews: 2540,
    image: '/images/hero-phone.jpg',
    category: 'Smartphones',
    description: '256GB • Titanium Blue • A18 Pro Chip',
    longDescription:
      'Experience flagship performance with a forged titanium design, pro-grade triple camera system, 120Hz ProMotion OLED display, and all-day battery life.',
    isPrime: true,
    tag: 'Best Seller',
    isHot: true,
    isDealOfDay: true,
  },
  {
    id: 'dk-earbuds-pro',
    title: 'NovaPods Pro 2',
    price: 14999,
    originalPrice: 19999,
    rating: 4.8,
    reviews: 1820,
    image: '/images/prod-earbuds.jpg',
    category: 'Audio',
    description: 'Active Noise Cancellation • Spatial Audio • USB-C',
    longDescription:
      'Studio-grade Active Noise Cancellation, adaptive transparency mode, and up to 30 hours of total listening time with the MagSafe charging case.',
    isPrime: true,
    tag: 'Best Seller',
    discountLabel: '-25%',
    isHot: true,
  },
  {
    id: 'dk-watch-ultra',
    title: 'Titanium Watch Ultra',
    price: 34999,
    originalPrice: 44999,
    rating: 4.9,
    reviews: 940,
    image: '/images/prod-watch.jpg',
    category: 'Wearables',
    description: '49mm Titanium • Dual-Frequency GPS • OLED',
    longDescription:
      'Built for endurance with a sapphire crystal display, 100m water resistance, advanced health sensors, and multi-day battery life.',
    isPrime: true,
    tag: 'Tech Pick',
    discountLabel: '-22%',
    isHot: true,
  },
  {
    id: 'dk-flagship-bundle',
    title: 'Flagship 5G Series',
    price: 69999,
    originalPrice: 89999,
    rating: 4.7,
    reviews: 1120,
    image: '/images/promo-phones.jpg',
    category: 'Smartphones',
    description: '256GB • 5G Ready • 120Hz AMOLED Display',
    longDescription:
      'Ultra-fast 5G connectivity, flagship camera optics, and rapid wireless charging in four signature finishes.',
    isPrime: true,
    discountLabel: '-22%',
    isHot: true,
  },
];

export interface User {
  id: string;
  name: string;
  username: string;
  whatsapp: string;
  email?: string; // Optional now, kept for legacy compatibility if needed
  role: 'user' | 'admin';
  address?: string;
  profilePicture?: string;
}

export interface Product {
  id: string;
  title: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviews: number;
  image: string;
  category: string;
  description: string; // Short description
  longDescription?: string; // Long description for product page
  isPrime?: boolean;
  tag?: string; 
  discountLabel?: string; 
  isAdult?: boolean;
  isDealOfDay?: boolean;
  isHot?: boolean;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  products?: Product[];
}

export enum ViewState {
  HOME = 'HOME',
  PRODUCT_DETAIL = 'PRODUCT_DETAIL',
  CART = 'CART',
  CHECKOUT = 'CHECKOUT',
  ORDER_SUCCESS = 'ORDER_SUCCESS',
  TRACK_ORDER = 'TRACK_ORDER',
  WISHLIST = 'WISHLIST',
  SEARCH_RESULTS = 'SEARCH_RESULTS',
  LOGIN = 'LOGIN',
  REGISTER = 'REGISTER',
  ADMIN_DASHBOARD = 'ADMIN_DASHBOARD',
  PROFILE = 'PROFILE'
}

export interface CategoryItem {
  name: string;
  icon: string;
}

export interface HeroConfig {
  title: string;
  subtitle: string;
  buttonText: string;
  imageUrl?: string;
}

export interface OrderInfo {
  orderNumber: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  shippingAddress: {
    fullName: string;
    address: string;
    city: string;
    phone: string;
    postalCode: string;
  };
  paymentMethod: 'card' | 'upi' | 'wallet' | 'cod';
  createdAt: string;
  estimatedDelivery: string;
}

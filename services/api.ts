import { Product, CategoryItem, User, HeroConfig, OrderInfo } from '../types';

// Google Apps Script Web App URL (configured for bikrammondalrr840@gmail.com Google Drive JSON folder).
// You can override this via VITE_DRIVE_API_URL in .env or Netlify environment variables.
const DEFAULT_API_URL =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_DRIVE_API_URL) ||
  'https://script.google.com/macros/s/AKfycbx6g_46IxvQLyOvC2nH7GdXIgvl6nXYwGo1M3WIzICPgv7idkqYIfdJsW4YIJ1JItz87g/exec';

const STORAGE_KEYS = {
  PRODUCTS: 'dealykart_products',
  CATEGORIES: 'dealykart_categories',
  USERS: 'dealykart_users',
  HERO: 'dealykart_hero',
  ORDERS: 'dealykart_orders',
  SYNC_QUEUE: 'dealykart_sync_queue',
  DRIVE_URL: 'dealykart_drive_api_url',
};

export interface SyncQueueItem {
  id: string;
  action: string;
  timestamp: string;
}

export interface StoreSnapshot {
  accountEmail: string;
  updatedAt: string;
  users: any[];
  products: Product[];
  categories: CategoryItem[];
  heroConfig: HeroConfig;
  orders: OrderInfo[];
}

// --- Low-Latency In-Memory + LocalStorage Cache ---
const memoryCache: {
  products: Product[] | null;
  categories: CategoryItem[] | null;
  users: any[] | null;
  heroConfig: HeroConfig | null;
  orders: OrderInfo[] | null;
} = {
  products: null,
  categories: null,
  users: null,
  heroConfig: null,
  orders: null,
};

function readCache<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeCache<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

const localDB = {
  getProducts: (): Product[] => {
    if (!memoryCache.products) {
      memoryCache.products = readCache<Product[]>(STORAGE_KEYS.PRODUCTS, []);
    }
    return memoryCache.products;
  },
  saveProducts: (products: Product[]) => {
    memoryCache.products = products;
    writeCache(STORAGE_KEYS.PRODUCTS, products);
  },

  getCategories: (): CategoryItem[] => {
    if (!memoryCache.categories) {
      memoryCache.categories = readCache<CategoryItem[]>(STORAGE_KEYS.CATEGORIES, []);
    }
    return memoryCache.categories;
  },
  saveCategories: (categories: CategoryItem[]) => {
    memoryCache.categories = categories;
    writeCache(STORAGE_KEYS.CATEGORIES, categories);
  },

  getUsers: (): any[] => {
    if (!memoryCache.users) {
      memoryCache.users = readCache<any[]>(STORAGE_KEYS.USERS, []);
    }
    return memoryCache.users;
  },
  saveUsers: (users: any[]) => {
    memoryCache.users = users;
    writeCache(STORAGE_KEYS.USERS, users);
  },

  getOrders: (): OrderInfo[] => {
    if (!memoryCache.orders) {
      memoryCache.orders = readCache<OrderInfo[]>(STORAGE_KEYS.ORDERS, []);
    }
    return memoryCache.orders;
  },
  saveOrders: (orders: OrderInfo[]) => {
    memoryCache.orders = orders;
    writeCache(STORAGE_KEYS.ORDERS, orders);
  },

  getHeroConfig: (): HeroConfig => {
    if (!memoryCache.heroConfig) {
      memoryCache.heroConfig = readCache<HeroConfig>(STORAGE_KEYS.HERO, {
        title: 'BIG SAVINGS ON TOP BRANDS',
        subtitle: 'Welcome to Dealykart',
        buttonText: 'Shop Now',
        imageUrl: '',
      });
    }
    return memoryCache.heroConfig;
  },
  saveHeroConfig: (config: HeroConfig) => {
    memoryCache.heroConfig = config;
    writeCache(STORAGE_KEYS.HERO, config);
  },
};

function getApiUrl(): string {
  return readCache<string>(STORAGE_KEYS.DRIVE_URL, '') || DEFAULT_API_URL;
}

// --- Sync Queue Management ---
function getSyncQueue(): SyncQueueItem[] {
  return readCache<SyncQueueItem[]>(STORAGE_KEYS.SYNC_QUEUE, []);
}

function enqueueSync(action: string): void {
  const queue = getSyncQueue();
  queue.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    action,
    timestamp: new Date().toISOString(),
  });
  writeCache(STORAGE_KEYS.SYNC_QUEUE, queue);
}

function clearSyncQueue(): void {
  writeCache(STORAGE_KEYS.SYNC_QUEUE, []);
}

function buildSnapshot(): StoreSnapshot {
  return {
    accountEmail: 'bikrammondalrr840@gmail.com',
    updatedAt: new Date().toISOString(),
    users: localDB.getUsers(),
    products: localDB.getProducts(),
    categories: localDB.getCategories(),
    heroConfig: localDB.getHeroConfig(),
    orders: localDB.getOrders(),
  };
}

let isFlushing = false;

/**
 * Uploads the queued JSON snapshot to Google Drive.
 * Automatically clears the pending sync queue cache once Drive confirms upload.
 */
async function flushSyncQueue(): Promise<boolean> {
  const queue = getSyncQueue();
  if (queue.length === 0 || isFlushing) return true;

  isFlushing = true;
  try {
    const url = `${getApiUrl()}?action=syncSnapshot`;
    const res = await fetch(url, {
      method: 'POST',
      body: JSON.stringify(buildSnapshot()),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data && (data.success || data.ok)) {
      clearSyncQueue();
      return true;
    }
    return false;
  } catch {
    // Keep items in queue; they will auto-retry on next write or online event
    return false;
  } finally {
    isFlushing = false;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    void flushSyncQueue();
  });
}

export const api = {
  getSyncQueueCount(): number {
    return getSyncQueue().length;
  },

  async forceSyncToDrive(): Promise<boolean> {
    return flushSyncQueue();
  },

  setDriveApiUrl(url: string) {
    writeCache(STORAGE_KEYS.DRIVE_URL, url.trim());
  },

  async getData() {
    // Return instant cached data first if present, while refreshing from Drive in background
    const cached = {
      products: localDB.getProducts(),
      categories: localDB.getCategories(),
      heroConfig: localDB.getHeroConfig(),
      orders: localDB.getOrders(),
    };

    try {
      const res = await fetch(`${getApiUrl()}?action=getData`, { method: 'GET' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data) {
        if (Array.isArray(data.products) && data.products.length > 0) {
          localDB.saveProducts(data.products);
        }
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          localDB.saveCategories(data.categories);
        }
        if (data.heroConfig) {
          localDB.saveHeroConfig(data.heroConfig);
        }
        if (Array.isArray(data.users) && data.users.length > 0) {
          localDB.saveUsers(data.users);
        }
        if (Array.isArray(data.orders) && data.orders.length > 0) {
          localDB.saveOrders(data.orders);
        }
        return {
          products: localDB.getProducts(),
          categories: localDB.getCategories(),
          heroConfig: localDB.getHeroConfig(),
          orders: localDB.getOrders(),
        };
      }
    } catch {
      // Offline or Drive endpoint unavailable: serve low-latency cache
    }
    return cached;
  },

  async login(username: string, password: string) {
    const users = localDB.getUsers();
    const localUser = users.find((u) => u.username === username && u.password === password);
    if (localUser) {
      const { password: _, ...safeUser } = localUser;
      return { success: true, user: safeUser };
    }

    try {
      const res = await fetch(`${getApiUrl()}?action=login`, {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.success) return data;
      }
    } catch {
      // Fallback handled below
    }
    return { success: false, message: 'Invalid username or password' };
  },

  async register(name: string, username: string, whatsapp: string, password: string) {
    const users = localDB.getUsers();
    if (users.find((u) => u.username === username)) {
      return { success: false, message: 'Username already taken' };
    }

    const newUser = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
      name,
      username,
      whatsapp,
      password,
      role: username === 'admin' ? 'admin' : ('user' as 'admin' | 'user'),
      address: '',
      profilePicture: '',
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    localDB.saveUsers(users);
    enqueueSync('register');
    void flushSyncQueue();

    const { password: _, ...safeUser } = newUser;
    return { success: true, user: safeUser };
  },

  async updateUser(user: User) {
    const users = localDB.getUsers();
    const index = users.findIndex((u) => u.username === user.username);
    if (index !== -1) {
      users[index] = { ...users[index], ...user };
      localDB.saveUsers(users);
      enqueueSync('updateUser');
      void flushSyncQueue();
      return { success: true, user };
    }
    return { success: false, message: 'User not found' };
  },

  async saveOrder(order: OrderInfo) {
    const orders = localDB.getOrders();
    orders.unshift(order);
    localDB.saveOrders(orders);
    enqueueSync('saveOrder');
    void flushSyncQueue();
    return { success: true, order };
  },

  async saveProduct(product: Product) {
    const products = localDB.getProducts();
    const index = products.findIndex((p) => p.id === product.id);
    if (index !== -1) {
      products[index] = product;
    } else {
      products.push(product);
    }
    localDB.saveProducts(products);
    enqueueSync('saveProduct');
    void flushSyncQueue();
    return { success: true };
  },

  async deleteProduct(id: string) {
    const products = localDB.getProducts().filter((p) => p.id !== id);
    localDB.saveProducts(products);
    enqueueSync('deleteProduct');
    void flushSyncQueue();
    return { success: true };
  },

  async saveCategory(category: CategoryItem) {
    const categories = localDB.getCategories();
    const index = categories.findIndex((c) => c.name === category.name);
    if (index !== -1) {
      categories[index] = category;
    } else {
      categories.push(category);
    }
    localDB.saveCategories(categories);
    enqueueSync('saveCategory');
    void flushSyncQueue();
    return { success: true };
  },

  async saveHeroConfig(config: HeroConfig) {
    localDB.saveHeroConfig(config);
    enqueueSync('saveHeroConfig');
    void flushSyncQueue();
    return { success: true };
  },

  async getHeroConfig() {
    return localDB.getHeroConfig();
  },
};

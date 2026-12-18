# Dealykart — Modern E-Commerce Storefront

A fast, mobile-first, iOS-friendly e-commerce web application featuring a clean royal-blue storefront UI, low-latency local cache-queue synchronization backed by Google Drive JSON storage, dynamic UPI QR payments with WhatsApp screenshot verification, an age-gated 18+ Adult Zone, and live order tracking.

**Live Site:** https://dealykart1.netlify.app  
**Designed & Developed by:** **ABikram Mondal** — [abikrammondal.com](https://abikrammondal.com) | GitHub: [@vairagipanda](https://github.com/vairagipanda)  
**Contact / Orders WhatsApp:** `+91 8910514967`  
**UPI ID:** `bikrammondal840@okicici`

---

## Purpose

Dealykart is designed to provide a responsive, zero-friction online shopping experience without requiring a heavy traditional database server. Catalog data, user profiles, and customer orders are served instantaneously from an in-memory + `localStorage` cache and automatically synchronized in JSON format to a dedicated Google Drive folder (`Dealykart_Data/dealykart_db.json`).

---

## Key Features

- **Modern Storefront UI:**
  - Crisp white and ice-blue (`#F4F7FB`) theme with royal-blue (`#1664F6`) CTAs and dark-mode toggle.
  - Deep midnight-navy hero carousel, 4-column trust strip, category grid, **Popular Products**, **Limited Time Offer** promo banner, **Best Deals**, newsletter signup, and 5-column footer.
  - Studio product & banner visuals in `public/images/`.
- **Low-Latency Cache Memory + Google Drive JSON Backend (`services/api.ts`, `google-apps-script/Code.gs`):**
  - Instant `0ms` reads from in-memory + `localStorage` cache.
  - Every write (user registration, profile updates, orders, product/category/hero changes) updates the cache immediately and pushes an entry to `dealykart_sync_queue`.
  - Background sync uploads the full JSON snapshot (`users`, `products`, `categories`, `heroConfig`, `orders`) to Google Drive (`Dealykart_Data/dealykart_db.json`) and **automatically clears the pending queue cache** once Drive confirms the upload.
- **Dynamic UPI QR Code + WhatsApp Verification (`components/Checkout.tsx`):**
  - Dynamically generates an in-browser UPI QR code (`qrcode.react`) per order amount and order ID for `bikrammondal840@okicici`.
  - Includes one-tap **Open UPI App** support (iOS & Android) and a **Send Payment Screenshot on WhatsApp** button targeting `+91 8910514967` with pre-filled order and shipping details.
  - Also supports Cash on Delivery (COD).
- **Complete Shopping Experience:**
  - Product detail view with gallery, highlights, quantity stepper, `Add to Cart`, and `Buy Now`.
  - Persistent Wishlist, Shopping Cart, 3-step Checkout (`Shipping` → `Payment` → `Confirmation`), and **Track Your Order** timeline.
  - Voice search, live search filtering, and age-verified **18+ Adult Zone**.
  - Built-in **Admin Panel** for managing products, categories, and hero banner configuration.
- **iOS-Friendly & Responsive:**
  - `viewport-fit=cover`, Apple web-app meta tags, `env(safe-area-inset-bottom)`, `touch-action: manipulation`, and `16px` mobile input font sizing to prevent iOS Safari auto-zoom.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend Framework** | React 19 + TypeScript |
| **Build Tool** | Vite 6 |
| **Styling** | Tailwind CSS + Plus Jakarta Sans & Space Grotesk |
| **Icons & QR** | `lucide-react`, `qrcode.react` |
| **AI Shopping Assistant** | `@google/genai` (Gemini) |
| **Backend & Storage** | Google Apps Script Web App → Google Drive (`Dealykart_Data/dealykart_db.json`) |
| **Client Caching** | In-memory cache + `localStorage` sync queue (`dealykart_sync_queue`) |
| **Hosting** | Netlify (`netlify.toml`) |

---

## Project Structure

```text
├── App.tsx                     # Main app router, state, cart, wishlist, storefront & footer
├── index.tsx                   # React root mount with ErrorBoundary
├── index.html                  # iOS meta tags, Tailwind config, fonts & responsive styles
├── types.ts                    # TypeScript interfaces (Product, CartItem, OrderInfo, User, ViewState)
├── constants.ts                # Starter categories & product catalog
├── netlify.toml                # Netlify build & SPA redirect configuration
├── components/
│   ├── Header.tsx              # Sticky white navigation, search, voice search, wishlist & cart
│   ├── Hero.tsx                # Midnight-navy hero carousel, trust strip & categories
│   ├── ProductCard.tsx         # Product card with discount/hot badges, wishlist & Add to Cart
│   ├── ProductDetail.tsx       # Product details, highlights, quantity stepper & Buy Now
│   ├── Checkout.tsx            # Shipping, dynamic UPI QR, WhatsApp screenshot & Track Order
│   ├── Auth.tsx                # Login & registration
│   ├── Profile.tsx             # User profile & admin entry
│   ├── AdminPanel.tsx          # Product, category & hero management
│   ├── AdultVerification.tsx   # 18+ age verification modal
│   └── DealyBot.tsx            # AI shopping assistant
├── services/
│   ├── api.ts                  # Low-latency cache + sync queue + Google Drive JSON sync
│   └── geminiService.ts        # Gemini AI integration
├── google-apps-script/
│   └── Code.gs                 # Google Apps Script Drive JSON backend
└── public/
    ├── logo.png                # Transparent Dealykart logo
    └── images/                 # Studio product & banner images
```

---

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

---

## Author

Designed and Developed by **ABikram Mondal** — Website: [abikrammondal.com](https://abikrammondal.com) | GitHub: [@vairagipanda](https://github.com/vairagipanda)

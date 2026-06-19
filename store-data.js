/* ===========================================================
   FLUX FIT — Data Layer
   সব ডেটা browser-এর localStorage-এ সেভ হয়।
   পরে real hosting/backend বসালে এই ফাইলের জায়গায়
   server API call বসাতে হবে (নিচে নোট দেওয়া আছে)।
=========================================================== */

const STORAGE_KEYS = {
  products: "fluxfit_products",
  categories: "fluxfit_categories",
  settings: "fluxfit_settings",
  cart: "fluxfit_cart",
  orders: "fluxfit_orders",
};

// ডিফল্ট ক্যাটাগরি (ইউজার চাইলে অ্যাডমিন থেকে আরও যোগ/বাদ দিতে পারবে)
const DEFAULT_CATEGORIES = [
  { id: "shirt", name: "Shirt" },
  { id: "cap", name: "Cap" },
  { id: "gadget", name: "Gadget" },
];

const DEFAULT_SETTINGS = {
  shopName: "Flux Fit",
  tagline: "Sportswear & Gear",
  phone: "",
  email: "",
  address: "",
  deliveryNote: "ফ্রি ডেলিভারি ঢাকার ভিতরে ১০০০৳+ অর্ডারে",
  theme: {
    bg: "#FAFAF8",
    ink: "#1A1A1A",
    accent: "#C8FF4D",
  },
  payments: {
    bkash: { enabled: true, number: "" },
    nagad: { enabled: true, number: "" },
    cod: { enabled: true },
  },
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ---- Public data API ----
const DB = {
  getProducts() {
    return loadJSON(STORAGE_KEYS.products, []); // খালি দিয়ে শুরু — ইউজার নিজে অ্যাড করবে
  },
  saveProducts(list) {
    saveJSON(STORAGE_KEYS.products, list);
  },
  getCategories() {
    return loadJSON(STORAGE_KEYS.categories, DEFAULT_CATEGORIES);
  },
  saveCategories(list) {
    saveJSON(STORAGE_KEYS.categories, list);
  },
  getSettings() {
    const s = loadJSON(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
    // merge with defaults so new fields don't break old saved data
    return {
      ...DEFAULT_SETTINGS,
      ...s,
      theme: { ...DEFAULT_SETTINGS.theme, ...(s.theme || {}) },
      payments: { ...DEFAULT_SETTINGS.payments, ...(s.payments || {}) },
    };
  },
  saveSettings(settings) {
    saveJSON(STORAGE_KEYS.settings, settings);
  },
  getCart() {
    return loadJSON(STORAGE_KEYS.cart, []);
  },
  saveCart(cart) {
    saveJSON(STORAGE_KEYS.cart, cart);
  },
  getOrders() {
    return loadJSON(STORAGE_KEYS.orders, []);
  },
  saveOrders(orders) {
    saveJSON(STORAGE_KEYS.orders, orders);
  },
  newId(prefix) {
    return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  },
};

/* ===========================================================
   পরে real domain/hosting বসানোর সময়:
   - এই DB অবজেক্টের প্রতিটা ফাংশনকে fetch('/api/...') কলে
     রিপ্লেস করতে হবে যাতে ডেটা সব ভিজিটরের জন্য শেয়ার হয়
     (এখন এটা শুধু এই ব্রাউজারে সেভ থাকে)।
   - bKash/Nagad real পেমেন্টের জন্য SSLCommerz বা bKash/Nagad
     merchant API integrate করতে হবে ব্যাকএন্ডে।
=========================================================== */

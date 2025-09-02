// Environment Variables and API Endpoints
export const API_ENDPOINTS = {
  // Main Backend
  BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3000",

  // Admin Backend
  ADMIN_BACKEND_URL:
    process.env.NEXT_PUBLIC_BACKEND_URL_ADMIN || "http://localhost:3000",

  // Base URL for metadata
  BASE_URL: process.env.NEXT_PUBLIC_BASE_URL || "https://egodeals.com",

  // Payment Gateway
  RAZORPAY_KEY_ID: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,

  // SEO Verification Codes
  GOOGLE_SITE_VERIFICATION: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  YANDEX_VERIFICATION: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION,
  YAHOO_VERIFICATION: process.env.NEXT_PUBLIC_YAHOO_VERIFICATION,
};

// SEO Constants
export const SEO_CONFIG = {
  siteName: "EgoDeals",
  defaultTitle: "EgoDeals - Find Best Local Deals & Services",
  defaultDescription:
    "Discover amazing local deals, services, and products in your area. Connect with trusted businesses and find what you need at great prices.",
  defaultKeywords:
    "local deals, services, products, business listings, marketplace, community",
  author: "EgoDeals Team",
  twitterHandle: "@egodeals",
  fbAppId: process.env.NEXT_PUBLIC_FACEBOOK_APP_ID,
};

// Application Constants
export const APP_CONFIG = {
  maxImagesPerListing: 10,
  maxTagsPerListing: 15,
  maxHighlightsPerListing: 10,
  maxImageSize: 5 * 1024 * 1024, // 5MB
  supportedImageTypes: ["image/jpeg", "image/png", "image/webp"],
  defaultUserAvatar: "/images/default-user.png",
  placeholderImage: "/images/placeholder.jpg",
};

// Color Palette (from Tailwind config)
export const COLORS = {
  primary: {
    50: "#f0fdfa",
    100: "#ccfbf1",
    500: "#14b8a6",
    600: "#0d9488",
    700: "#0f766e",
  },
  gray: {
    50: "#f9fafb",
    100: "#f3f4f6",
    200: "#e5e7eb",
    300: "#d1d5db",
    400: "#9ca3af",
    500: "#6b7280",
    600: "#4b5563",
    700: "#374151",
    800: "#1f2937",
    900: "#111827",
  },
  success: {
    100: "#dcfce7",
    600: "#16a34a",
    800: "#166534",
  },
  error: {
    100: "#fee2e2",
    600: "#dc2626",
    800: "#991b1b",
  },
  warning: {
    100: "#fef3c7",
    600: "#d97706",
    800: "#92400e",
  },
  info: {
    100: "#dbeafe",
    600: "#2563eb",
    800: "#1e40af",
  },
};

// Status and Badge Colors
export const STATUS_COLORS = {
  PENDING_APPROVAL: {
    bg: "bg-yellow-100",
    text: "text-yellow-800",
    border: "border-yellow-200",
  },
  APPROVED: {
    bg: "bg-green-100",
    text: "text-green-800",
    border: "border-green-200",
  },
  REJECTED: {
    bg: "bg-red-100",
    text: "text-red-800",
    border: "border-red-200",
  },
  DRAFT: {
    bg: "bg-gray-100",
    text: "text-gray-800",
    border: "border-gray-200",
  },
};

export const LISTING_TIER_COLORS = {
  FREE: {
    bg: "bg-gray-100",
    text: "text-gray-800",
    border: "border-gray-200",
  },
  PREMIUM: {
    bg: "bg-blue-100",
    text: "text-blue-800",
    border: "border-blue-200",
  },
  PREMIUM_PLUS: {
    bg: "bg-purple-100",
    text: "text-purple-800",
    border: "border-purple-200",
  },
};

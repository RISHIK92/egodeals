/**
 * Performance optimization utilities
 */

/**
 * Lazy load images with IntersectionObserver
 */
export function setupLazyLoading() {
  if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
    return;
  }

  const lazyImages = document.querySelectorAll("img[data-src]");

  const imageObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.classList.remove("lazy");
          img.classList.add("loaded");
          imageObserver.unobserve(img);
        }
      });
    },
    {
      rootMargin: "50px 0px",
      threshold: 0.01,
    }
  );

  lazyImages.forEach((img) => imageObserver.observe(img));

  return () => {
    lazyImages.forEach((img) => imageObserver.unobserve(img));
  };
}

/**
 * Debounce function for search and input events
 */
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function for scroll events
 */
export function throttle(func, limit) {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Preload critical resources
 */
export function preloadCriticalResources() {
  const criticalImages = [
    "/images/logo.png",
    "/images/hero-bg.jpg",
    "/images/og-default.jpg",
  ];

  criticalImages.forEach((src) => {
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.href = src;
    document.head.appendChild(link);
  });
}

/**
 * Optimize images with WebP support detection
 */
export function supportsWebP() {
  if (typeof window === "undefined") return false;

  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  return canvas.toDataURL("image/webp").indexOf("webp") > -1;
}

/**
 * Get optimized image URL based on device and format support
 */
export function getOptimizedImageUrl(baseUrl, options = {}) {
  const { width = 800, height = 600, quality = 80, format = "auto" } = options;

  // Return original URL if no optimization service
  if (!baseUrl) return "";

  // Check if it's already optimized URL
  if (baseUrl.includes("w_") || baseUrl.includes("q_")) {
    return baseUrl;
  }

  // Simple responsive image logic
  const devicePixelRatio =
    typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  const scaledWidth = Math.round(width * devicePixelRatio);
  const scaledHeight = Math.round(height * devicePixelRatio);

  // For development, return original URL
  // In production, you'd integrate with your image optimization service
  return baseUrl;
}

/**
 * Resource preloading strategies
 */
export const preloadStrategies = {
  // Preload next page resources
  preloadNextPage(href) {
    if (typeof window === "undefined") return;

    const link = document.createElement("link");
    link.rel = "prefetch";
    link.href = href;
    document.head.appendChild(link);
  },

  // Preload DNS for external domains
  preloadDNS(domains) {
    if (typeof window === "undefined") return;

    domains.forEach((domain) => {
      const link = document.createElement("link");
      link.rel = "dns-prefetch";
      link.href = `//${domain}`;
      document.head.appendChild(link);
    });
  },

  // Preconnect to critical origins
  preconnect(origins) {
    if (typeof window === "undefined") return;

    origins.forEach((origin) => {
      const link = document.createElement("link");
      link.rel = "preconnect";
      link.href = origin;
      link.crossOrigin = "anonymous";
      document.head.appendChild(link);
    });
  },
};

/**
 * Bundle size optimization helpers
 */
export const bundleOptimization = {
  // Dynamic import with error handling
  async importComponent(componentPath) {
    try {
      const module = await import(componentPath);
      return module.default || module;
    } catch (error) {
      console.error(`Failed to load component: ${componentPath}`, error);
      return null;
    }
  },

  // Lazy load heavy libraries
  async loadLibrary(libraryName) {
    const libraries = {
      chart: () => import("chart.js"),
      datePicker: () => import("react-datepicker"),
      editor: () => import("react-quill"),
    };

    const loader = libraries[libraryName];
    if (!loader) {
      throw new Error(`Unknown library: ${libraryName}`);
    }

    return loader();
  },
};

/**
 * Memory management utilities
 */
export const memoryManagement = {
  // Clean up event listeners
  createCleanupManager() {
    const cleanupFunctions = [];

    const addCleanup = (fn) => {
      cleanupFunctions.push(fn);
    };

    const cleanup = () => {
      cleanupFunctions.forEach((fn) => {
        try {
          fn();
        } catch (error) {
          console.error("Cleanup error:", error);
        }
      });
      cleanupFunctions.length = 0;
    };

    return { addCleanup, cleanup };
  },

  // Object URL cleanup
  createObjectURL(blob) {
    const url = URL.createObjectURL(blob);

    // Auto cleanup after 5 minutes
    setTimeout(() => {
      try {
        URL.revokeObjectURL(url);
      } catch (error) {
        console.warn("Failed to revoke object URL:", error);
      }
    }, 5 * 60 * 1000);

    return url;
  },
};

/**
 * Web Vitals optimization helpers
 */
export const webVitals = {
  // Measure and log Core Web Vitals
  measureCWV() {
    if (typeof window === "undefined") return;

    // Dynamic import to avoid loading in SSR
    import("web-vitals")
      .then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
        getCLS(console.log);
        getFID(console.log);
        getFCP(console.log);
        getLCP(console.log);
        getTTFB(console.log);
      })
      .catch(() => {
        // web-vitals not available
      });
  },

  // Optimize LCP by preloading hero images
  optimizeLCP(heroImageSrc) {
    if (typeof window === "undefined" || !heroImageSrc) return;

    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.href = heroImageSrc;
    document.head.appendChild(link);
  },

  // Reduce CLS by setting image dimensions
  preventCLS(imgElement, width, height) {
    if (!imgElement) return;

    imgElement.style.aspectRatio = `${width} / ${height}`;
    imgElement.width = width;
    imgElement.height = height;
  },
};

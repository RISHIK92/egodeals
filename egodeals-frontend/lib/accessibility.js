/**
 * Accessibility utilities and constants
 */

// ARIA labels and descriptions
export const ARIA_LABELS = {
  // Navigation
  mainNavigation: "Main navigation",
  breadcrumb: "Breadcrumb navigation",
  pagination: "Pagination navigation",

  // Actions
  search: "Search",
  filter: "Filter",
  sort: "Sort",
  close: "Close",
  back: "Go back",
  next: "Next",
  previous: "Previous",

  // Forms
  required: "Required field",
  optional: "Optional field",
  showPassword: "Show password",
  hidePassword: "Hide password",

  // Listing actions
  bookmark: "Bookmark this listing",
  removeBookmark: "Remove bookmark",
  share: "Share this listing",
  viewDetails: "View listing details",
  editListing: "Edit listing",
  deleteListing: "Delete listing",
  approveListing: "Approve listing",
  rejectListing: "Reject listing",

  // Media
  imageGallery: "Image gallery",
  playVideo: "Play video",
  pauseVideo: "Pause video",

  // Status
  loading: "Loading content",
  error: "Error message",
  success: "Success message",
  warning: "Warning message",
};

// Screen reader only text helper
export const SR_ONLY = "sr-only";

/**
 * Generate accessible button props
 */
export function getAccessibleButtonProps({
  label,
  description,
  disabled = false,
  pressed = null, // For toggle buttons
}) {
  const props = {
    "aria-label": label,
    ...(description && { "aria-describedby": description }),
    ...(disabled && { "aria-disabled": true }),
    ...(pressed !== null && { "aria-pressed": pressed }),
  };

  return props;
}

/**
 * Generate accessible form field props
 */
export function getAccessibleFieldProps({
  id,
  label,
  required = false,
  error = null,
  description = null,
}) {
  const props = {
    id,
    "aria-label": label,
    ...(required && { "aria-required": true }),
    ...(error && { "aria-invalid": true, "aria-describedby": `${id}-error` }),
    ...(description && { "aria-describedby": `${id}-description` }),
  };

  return props;
}

/**
 * Generate accessible table props
 */
export function getAccessibleTableProps({
  caption,
  sortColumn = null,
  sortDirection = null,
}) {
  return {
    role: "table",
    "aria-label": caption,
    ...(sortColumn && {
      "aria-sort":
        sortDirection === "asc"
          ? "ascending"
          : sortDirection === "desc"
          ? "descending"
          : "none",
    }),
  };
}

/**
 * Generate accessible modal props
 */
export function getAccessibleModalProps({
  title,
  description,
  isOpen = false,
}) {
  return {
    role: "dialog",
    "aria-modal": true,
    "aria-labelledby": `${title}-title`,
    "aria-describedby": description ? `${title}-description` : undefined,
    "aria-hidden": !isOpen,
  };
}

/**
 * Focus management utilities
 */
export const focusUtils = {
  // Trap focus within an element
  trapFocus(element) {
    const focusableElements = element.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];

    function handleTabKey(e) {
      if (e.key === "Tab") {
        if (e.shiftKey) {
          if (document.activeElement === firstFocusable) {
            lastFocusable.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastFocusable) {
            firstFocusable.focus();
            e.preventDefault();
          }
        }
      }

      if (e.key === "Escape") {
        element.dispatchEvent(new CustomEvent("escape"));
      }
    }

    element.addEventListener("keydown", handleTabKey);
    firstFocusable?.focus();

    return () => {
      element.removeEventListener("keydown", handleTabKey);
    };
  },

  // Save and restore focus
  saveFocus() {
    return document.activeElement;
  },

  restoreFocus(element) {
    if (element && typeof element.focus === "function") {
      element.focus();
    }
  },
};

/**
 * Keyboard navigation constants
 */
export const KEYBOARD_KEYS = {
  ENTER: "Enter",
  SPACE: " ",
  ESCAPE: "Escape",
  ARROW_UP: "ArrowUp",
  ARROW_DOWN: "ArrowDown",
  ARROW_LEFT: "ArrowLeft",
  ARROW_RIGHT: "ArrowRight",
  HOME: "Home",
  END: "End",
  TAB: "Tab",
};

/**
 * Check if element is keyboard focusable
 */
export function isFocusable(element) {
  if (!element) return false;

  const focusableElements = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])',
    "[contenteditable]",
  ];

  return focusableElements.some((selector) => element.matches(selector));
}

/**
 * Announce to screen readers
 */
export function announceToScreenReader(message, priority = "polite") {
  const announcement = document.createElement("div");
  announcement.setAttribute("aria-live", priority);
  announcement.setAttribute("aria-atomic", "true");
  announcement.className = "sr-only";
  announcement.textContent = message;

  document.body.appendChild(announcement);

  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
}

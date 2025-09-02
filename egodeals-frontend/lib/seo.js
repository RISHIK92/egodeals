import { SEO_CONFIG, API_ENDPOINTS } from "./constants";

/**
 * Generate metadata for pages
 */
export function generateMetadata({
  title,
  description,
  keywords = [],
  image,
  url,
  type = "website",
  noIndex = false,
  canonical,
}) {
  const fullTitle = title
    ? `${title} | ${SEO_CONFIG.siteName}`
    : SEO_CONFIG.defaultTitle;

  const fullDescription = description || SEO_CONFIG.defaultDescription;

  const allKeywords = [
    ...keywords,
    ...SEO_CONFIG.defaultKeywords.split(", "),
  ].join(", ");

  const fullUrl = url
    ? `${API_ENDPOINTS.BASE_URL}${url}`
    : API_ENDPOINTS.BASE_URL;
  const imageUrl = image
    ? `${API_ENDPOINTS.BASE_URL}${image}`
    : `${API_ENDPOINTS.BASE_URL}/images/og-default.jpg`;

  return {
    title: fullTitle,
    description: fullDescription,
    keywords: allKeywords,
    authors: [{ name: SEO_CONFIG.author }],
    creator: SEO_CONFIG.author,
    publisher: SEO_CONFIG.siteName,
    robots: noIndex ? "noindex,nofollow" : "index,follow",
    canonical: canonical ? `${API_ENDPOINTS.BASE_URL}${canonical}` : fullUrl,

    openGraph: {
      type,
      title: fullTitle,
      description: fullDescription,
      url: fullUrl,
      siteName: SEO_CONFIG.siteName,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
      locale: "en_US",
    },

    twitter: {
      card: "summary_large_image",
      site: SEO_CONFIG.twitterHandle,
      creator: SEO_CONFIG.twitterHandle,
      title: fullTitle,
      description: fullDescription,
      images: [imageUrl],
    },

    // Verification codes
    verification: {
      google: API_ENDPOINTS.GOOGLE_SITE_VERIFICATION,
      yandex: API_ENDPOINTS.YANDEX_VERIFICATION,
      yahoo: API_ENDPOINTS.YAHOO_VERIFICATION,
    },

    // Additional meta tags
    other: {
      "fb:app_id": SEO_CONFIG.fbAppId,
    },
  };
}

/**
 * Generate structured data for listings
 */
export function generateListingStructuredData(listing) {
  if (!listing) return null;

  const baseUrl = API_ENDPOINTS.BASE_URL;
  const listingUrl = `${baseUrl}/page/${listing.slug || listing.id}`;

  return {
    "@context": "https://schema.org",
    "@type": listing.type === "Professional" ? "Service" : "Product",
    name: listing.title,
    description: listing.description,
    url: listingUrl,
    image:
      listing.images?.length > 0
        ? listing.images.map((img) => img.url)
        : [`${baseUrl}/images/placeholder.jpg`],

    offers: listing.price
      ? {
          "@type": "Offer",
          price: listing.price,
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
          url: listingUrl,
        }
      : undefined,

    provider: listing.user
      ? {
          "@type": listing.type === "Professional" ? "Organization" : "Person",
          name: `${listing.user.firstName || ""} ${
            listing.user.lastName || ""
          }`.trim(),
          email: listing.user.email,
          telephone: listing.phone,
          address: listing.city
            ? {
                "@type": "PostalAddress",
                addressLocality: listing.city.name,
                postalCode: listing.pincode,
                addressCountry: "IN",
              }
            : undefined,
        }
      : undefined,

    category: listing.category?.name,
    location: listing.city
      ? {
          "@type": "Place",
          name: listing.city.name,
          address: {
            "@type": "PostalAddress",
            addressLocality: listing.city.name,
            postalCode: listing.pincode,
            addressCountry: "IN",
          },
        }
      : undefined,

    aggregateRating: listing.averageRating
      ? {
          "@type": "AggregateRating",
          ratingValue: listing.averageRating,
          reviewCount: listing.reviewCount || 0,
          bestRating: 5,
          worstRating: 1,
        }
      : undefined,
  };
}

/**
 * Generate breadcrumb structured data
 */
export function generateBreadcrumbStructuredData(breadcrumbs) {
  if (!breadcrumbs || breadcrumbs.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url ? `${API_ENDPOINTS.BASE_URL}${item.url}` : undefined,
    })),
  };
}

/**
 * Generate organization structured data
 */
export function generateOrganizationStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SEO_CONFIG.siteName,
    url: API_ENDPOINTS.BASE_URL,
    logo: `${API_ENDPOINTS.BASE_URL}/images/logo.png`,
    description: SEO_CONFIG.defaultDescription,
    sameAs: [
      // Add social media URLs when available
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      availableLanguage: ["English", "Hindi"],
    },
  };
}

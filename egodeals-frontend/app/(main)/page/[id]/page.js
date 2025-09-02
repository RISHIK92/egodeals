import React from "react";
import ImageGallery from "@/components/PageComponents/imageGallery";
import AdDetails from "@/components/PageComponents/adDetails";
import SellerCard from "@/components/PageComponents/sellerCard";
import SimilarAds from "@/components/PageComponents/similarAds";
import ProductDescription from "@/components/PageComponents/productDescription";
import ProductFeatures from "@/components/PageComponents/productFeatures";
import LocationMap from "@/components/PageComponents/locationMap";
import Sidebar from "@/components/PageComponents/sidebar";
import { Star } from "lucide-react";
import TagsComponent from "@/components/PageComponents/tagComponent";
import ListingPageClient from "@/components/PageComponents/shareClient";
import ReviewSystem from "@/components/PageComponents/reviewSystem";
import { cookies } from "next/headers";
import {
  generateMetadata as generateSEOMetadata,
  generateListingStructuredData,
  generateBreadcrumbStructuredData,
} from "@/lib/seo";
import { API_ENDPOINTS } from "@/lib/constants";

const API_BASE_URL = API_ENDPOINTS.BACKEND_URL;

async function getListingDetails(slug) {
  try {
    const response = await fetch(`${API_BASE_URL}/list/${slug}`, {
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch listing: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching listing details:", error);
    return { listing: null, similarListings: [] };
  }
}

async function getAuthStatus() {
  try {
    const cookieStore = await cookies();
    const authCookie = cookieStore.get("token");

    if (!authCookie) {
      return { isAuthenticated: false, user: null };
    }

    const response = await fetch(`${API_BASE_URL}/check-auth`, {
      credentials: "include",
      headers: {
        Cookie: `${authCookie.name}=${authCookie.value}`,
      },
    });

    if (!response.ok) {
      return { isAuthenticated: false, user: null };
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error checking auth status:", error);
    return { isAuthenticated: false, user: null };
  }
}

// Generate dynamic metadata for SEO
export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const { listing } = await getListingDetails(resolvedParams.id);

  if (!listing) {
    return generateSEOMetadata({
      title: "Listing Not Found",
      description: "The requested listing could not be found.",
      noIndex: true,
    });
  }

  const primaryImage =
    listing.images?.find((img) => img.isPrimary) || listing.images?.[0];
  const keywords = [
    listing.title,
    listing.category?.name,
    listing.city?.name,
    listing.type,
    ...(listing.tags || []),
    "local service",
    "marketplace",
  ].filter(Boolean);

  return {
    ...generateSEOMetadata({
      title: listing.title,
      description:
        listing.description?.substring(0, 160) +
        (listing.description?.length > 160 ? "..." : ""),
      keywords,
      image: primaryImage?.url,
      url: `/page/${resolvedParams.id}`,
      type: "article",
    }),
    other: {
      "article:author": `${listing.user?.firstName || ""} ${
        listing.user?.lastName || ""
      }`.trim(),
      "article:published_time": listing.createdAt,
      "article:modified_time": listing.updatedAt,
    },
  };
}

export default async function ListingPage({ params }) {
  const { id } = await params;
  const { listing, similarListings } = await getListingDetails(id);
  const { isAuthenticated, user: authUser } = await getAuthStatus();

  function extractYouTubeId(url) {
    const regExp =
      /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  }

  if (!listing) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">
          Listing not found
        </h2>
        <p className="text-gray-600 text-lg">
          The listing you're looking for doesn't exist or has been removed.
        </p>
      </div>
    );
  }

  // Get images sorted with primary first
  const images = listing.images.filter((image) => !image.isBanner) || [];
  const primaryImage =
    images.find((img) => img.isPrimary)?.url || images[0]?.url;

  // Format user data
  const user = listing.user
    ? {
        name:
          `${listing.user.firstName || ""} ${
            listing.user.lastName || ""
          }`.trim() || "Anonymous",
        image: "https://egodeals.com/storage/app/default/user.png",
        phone: listing.user.phone,
        email: listing.user.email,
        city: listing.user.city?.name,
        memberSince: listing.user.createdAt
          ? new Date(listing.user.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
            })
          : "Recently",
        isFeatured: listing.promotions?.length > 0,
      }
    : null;

  // Format price display
  const priceDisplay = listing.price
    ? `₹${listing.price.toFixed(2)}`
    : "Contact for Price";

  // Generate structured data
  const structuredData = generateListingStructuredData(listing);
  const breadcrumbData = generateBreadcrumbStructuredData([
    { name: "Home", url: "/" },
    { name: "Listings", url: "/listings" },
    {
      name: listing.category?.name || "Category",
      url: `/category/${listing.category?.slug}`,
    },
    { name: listing.title },
  ]);

  return (
    <>
      {/* Structured Data */}
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
        />
      )}
      {breadcrumbData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbData),
          }}
        />
      )}

      <div className="min-h-screen bg-gray-50">
        {/* Hero Section */}
        <div className="relative h-96 bg-gray-800 overflow-hidden">
          {primaryImage ? (
            <img
              src={primaryImage}
              alt={listing.title}
              className="absolute inset-0 w-full h-full object-contain"
            />
          ) : (
            <div className="absolute inset-0 bg-gray-600"></div>
          )}
          <div className="absolute inset-0 bg-black/40"></div>

          <div className="absolute bottom-0 left-0 w-full">
            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
                {listing.title}
              </h1>
              <div className="flex flex-wrap gap-3">
                {listing.category?.name && (
                  <span className="bg-teal-600 text-white text-sm font-medium px-4 py-2 rounded-full">
                    {listing.category.name}
                  </span>
                )}
                {listing.city?.name && (
                  <span className="bg-white/20 backdrop-blur-sm text-white text-sm font-medium px-4 py-2 rounded-full border border-white/30">
                    {listing.city.name}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Business Info Bar */}
        {user && (
          <div className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                <div className="flex items-center space-x-6">
                  <img
                    src={user.image}
                    alt={user.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-gray-100"
                  />
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">
                      {user.name}
                    </h2>
                    <div className="flex items-center space-x-1">
                      {Array(5)
                        .fill(0)
                        .map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < listing.rating
                                ? "text-yellow-400 fill-yellow-400"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      <span className="text-sm text-gray-500 ml-2">
                        Member since {user.memberSince}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex items-center gap-4">
                    {user.isFeatured && (
                      <span className="bg-teal-600 text-white text-sm font-medium px-4 py-2 rounded-full">
                        FEATURED BUSINESS
                      </span>
                    )}
                    <div className="text-right">
                      <p className="text-sm text-gray-500 mb-1">Price</p>
                      <div className="flex items-center gap-3">
                        <span className="text-3xl font-bold text-gray-900">
                          {priceDisplay}
                        </span>
                        {listing.negotiable && (
                          <span className="bg-green-100 text-green-700 text-sm font-medium px-3 py-1 rounded-full">
                            Negotiable
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <ListingPageClient
                    listing={listing}
                    similarListings={similarListings}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {listing.description && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
                  <ProductDescription description={listing.description} />
                </div>
              )}

              {listing.youtubeVideo && (
                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="p-6 lg:p-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                      <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
                        <svg
                          className="w-4 h-4 text-white"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </div>
                      Video Preview
                    </h2>
                    <div className="relative pt-[56.25%] rounded-xl overflow-hidden bg-gray-100">
                      <iframe
                        className="absolute top-0 left-0 w-full h-full"
                        src={`https://www.youtube.com/embed/${extractYouTubeId(
                          listing.youtubeVideo
                        )}?modestbranding=1&rel=0`}
                        title={`${listing.title} video`}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                    {listing.videoDescription && (
                      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                        <p className="text-gray-600 leading-relaxed">
                          {listing.videoDescription}
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {images.length > 0 && (
                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <ImageGallery images={images.map((img) => img.url)} />
                </section>
              )}

              {listing.highlights?.length > 0 && (
                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm">
                  <ProductFeatures
                    features={listing.highlights}
                    listingDetails={{
                      businessCategory: listing.businessCategory,
                      establishedYear: listing.establishedYear,
                      serviceArea: listing.serviceArea,
                      teamSize: listing.teamSize,
                    }}
                  />
                </section>
              )}

              {listing.tags?.length > 0 && (
                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm">
                  <TagsComponent tags={listing.tags} />
                </section>
              )}

              {listing.locationUrl && (
                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <LocationMap locationUrl={listing.locationUrl} />
                </section>
              )}

              {(authUser?.userId || listing.reviews?.length > 0) && (
                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm">
                  <ReviewSystem
                    listingId={listing.id}
                    userId={authUser?.userId}
                  />
                </section>
              )}

              {similarListings.length > 0 && (
                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm">
                  <SimilarAds
                    ads={similarListings.map((item) => ({
                      id: item.id,
                      title: item.title,
                      price: item.price
                        ? `₹${item.price.toFixed(2)}`
                        : "Contact for Price",
                      location: item.city || "Unknown Location",
                      image: item.images?.[0]?.url || "/placeholder-image.jpg",
                      featured: item.promotions?.length > 0,
                      negotiable: item.negotiable,
                      businessCategory: item.category?.name,
                      slug: item.slug,
                    }))}
                  />
                </section>
              )}
            </div>

            <div className="space-y-6">
              {user && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <SellerCard
                    name={user.name}
                    memberSince={user.memberSince}
                    image={user.image}
                    verified={true}
                    phone={user.phone}
                    email={user.email}
                    location={user.city}
                  />
                </div>
              )}

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <Sidebar
                  listing={{
                    ...listing,
                    priceDisplay,
                    category: listing.category?.name,
                    city: listing.city?.name,
                  }}
                />
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}

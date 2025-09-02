"use client";

import { useState, useEffect } from "react";
import {
  Camera,
  Clock,
  MapPin,
  Bookmark,
  ChevronRight,
  Search,
  AlertCircle,
  RefreshCw,
  Phone,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function RandomListingsSection() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pin, setPin] = useState(null);
  const [savedListings, setSavedListings] = useState(new Set());
  const router = useRouter();

  useEffect(() => {
    const userLocation =
      typeof window !== "undefined"
        ? localStorage.getItem("userLocation")
        : null;
    setPin(userLocation);

    const url = userLocation
      ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/listings/random?pincode=${userLocation}`
      : `${process.env.NEXT_PUBLIC_BACKEND_URL}/listings/random`;

    const fetchRandomListings = async () => {
      try {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error("Failed to fetch listings");
        }
        const data = await response.json();
        setListings(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRandomListings();
  }, []);

  const handleSaveToggle = (listingId, event) => {
    event.stopPropagation();
    setSavedListings((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(listingId)) {
        newSet.delete(listingId);
      } else {
        newSet.add(listingId);
      }
      return newSet;
    });
  };

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    window.location.reload();
  };

  const handleListingClick = (listing) => {
    router.push(`/page/${listing.title.toLowerCase().replace(/\s+/g, "-")}`);
  };

  const handleKeyPress = (event, listing) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleListingClick(listing);
    }
  };

  if (loading) {
    return (
      <section className="py-20 px-4 bg-gray-50" aria-label="Loading listings">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden h-80 animate-pulse"
                role="presentation"
                aria-hidden="true"
              >
                <div className="bg-gray-200 h-48 w-full"></div>
                <div className="p-6 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        className="py-20 px-4 bg-gray-50"
        aria-label="Error loading listings"
      >
        <div className="max-w-7xl mx-auto text-center">
          <div className="bg-white rounded-xl border border-gray-200 p-8 max-w-md mx-auto">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Something went wrong
            </h3>
            <p className="text-red-600 mb-6" role="alert">
              Error: {error}
            </p>
            <button
              onClick={handleRetry}
              className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className="py-16 px-4 bg-white"
      aria-label={pin ? "Businesses near you" : "Random listings"}
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {pin ? (
                <>
                  Businesses for <span className="text-teal-600">You</span>
                </>
              ) : (
                <>
                  Businesses for <span className="text-teal-600">You</span>
                </>
              )}
            </h2>
            <p className="text-gray-600">
              {pin
                ? `Discover local businesses in your area`
                : `Explore handpicked businesses and services`}
            </p>
          </div>
          <a
            href="/businesses"
            className="inline-flex items-center text-teal-600 hover:text-teal-700 font-semibold bg-teal-50 hover:bg-teal-100 px-6 py-3 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
            aria-label="View all businesses"
          >
            View All <ChevronRight className="ml-2 h-4 w-4" />
          </a>
        </div>

        {listings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {listings.map((listing) => (
              <article
                key={listing.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-gray-300 transition-all duration-200 cursor-pointer focus-within:ring-2 focus-within:ring-teal-500 focus-within:ring-offset-2 group"
                onClick={() => handleListingClick(listing)}
                onKeyPress={(e) => handleKeyPress(e, listing)}
                tabIndex={0}
                role="button"
                aria-label={`View details for ${listing.title}`}
              >
                <div className="relative">
                  <img
                    src={listing.imageSrc}
                    alt={`${listing.title} business image`}
                    className="w-full h-48 object-cover"
                    loading="lazy"
                  />
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-gray-700 px-2 py-1 rounded-md flex items-center text-xs font-medium">
                    <Camera className="h-3 w-3 mr-1" aria-hidden="true" />
                    <span aria-label={`${listing.images} photos available`}>
                      {listing.images}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-bold text-gray-900 text-lg line-clamp-2 flex-1 pr-2">
                      {listing.title}
                    </h3>
                    <button
                      className={`p-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 flex-shrink-0 ${
                        savedListings.has(listing.id)
                          ? "text-red-500 bg-red-50"
                          : "text-gray-400 hover:text-red-500 hover:bg-red-50"
                      }`}
                      onClick={(e) => handleSaveToggle(listing.id, e)}
                      aria-label={
                        savedListings.has(listing.id)
                          ? "Remove from saved listings"
                          : "Save this listing"
                      }
                    >
                      <Bookmark
                        className={`h-5 w-5 ${
                          savedListings.has(listing.id) ? "fill-current" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center text-gray-500 text-sm">
                      <Clock
                        className="h-4 w-4 mr-2 flex-shrink-0"
                        aria-hidden="true"
                      />
                      <time dateTime={listing.date}>
                        Listed {new Date(listing.date).toLocaleDateString()}
                      </time>
                    </div>

                    <div className="flex items-center text-gray-500 text-sm">
                      <MapPin
                        className="h-4 w-4 mr-2 flex-shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">{listing.location}</span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-100 text-teal-800">
                        {listing.category}
                      </span>
                      {listing.subcategory && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                          {listing.subcategory}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-100">
                    <button
                      className="w-full bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium py-3 px-4 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 flex items-center justify-center gap-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Handle contact action
                      }}
                      aria-label={`Contact ${listing.title}`}
                    >
                      <Phone className="h-4 w-4" />
                      Contact Business
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="bg-white rounded-xl border border-gray-200 p-8 max-w-md mx-auto">
              <Search className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                No listings found
              </h3>
              <p className="text-gray-500">
                Try adjusting your location or check back later for new
                listings.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

"use client";

import { useState, useEffect, useRef } from "react";
import {
  Camera,
  MapPin,
  Bookmark,
  ChevronRight,
  Search,
  AlertCircle,
  RefreshCw,
  Phone,
  MessageCircle,
  ChevronLeft,
  ExternalLink,
} from "lucide-react";
import { useRouter } from "next/navigation";
import LoadingSpinner from "@/components/ui/loading";

export default function RandomListingsSection() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pin, setPin] = useState(null);
  const [savedListings, setSavedListings] = useState(new Set());
  const [imageSliders, setImageSliders] = useState({});
  const router = useRouter();
  const intervalRefs = useRef({});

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

        // Initialize image sliders for listings with multiple images
        const sliders = {};
        data.forEach((listing) => {
          if (listing.images && listing.images.length > 1) {
            sliders[listing._id] = 0;
          }
        });
        setImageSliders(sliders);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRandomListings();
  }, []);

  // Auto-slide images effect
  useEffect(() => {
    listings.forEach((listing) => {
      if (listing.images && listing.images.length > 1) {
        const listingId = listing._id;

        if (intervalRefs.current[listingId]) {
          clearInterval(intervalRefs.current[listingId]);
        }

        intervalRefs.current[listingId] = setInterval(() => {
          setImageSliders((prev) => ({
            ...prev,
            [listingId]: ((prev[listingId] || 0) + 1) % listing.images.length,
          }));
        }, 3000);
      }
    });

    return () => {
      Object.values(intervalRefs.current).forEach((interval) => {
        if (interval) clearInterval(interval);
      });
    };
  }, [listings]);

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

  const handleContactAction = (listing, type, event) => {
    event.stopPropagation();

    if (type === "phone") {
      if (listing.phone) {
        window.open(`tel:${listing.phone}`, "_self");
      } else {
        alert("Phone number not available for this listing");
      }
    } else if (type === "whatsapp") {
      if (listing.phone) {
        const message = `Hi, I'm interested in your listing: ${listing.title}`;
        const whatsappUrl = `https://wa.me/${listing.phone.replace(
          /[^0-9]/g,
          ""
        )}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, "_blank");
      } else {
        alert("Phone number not available for WhatsApp contact");
      }
    }
  };

  if (loading) {
    return (
      <section className="py-16 px-4 bg-white" aria-label="Loading listings">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Featured Listings
            </h2>
            <LoadingSpinner size="xl" className="mx-auto mb-4" />
            <p className="text-gray-600">Loading latest listings...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-8 px-4 bg-white" aria-label="Listings section">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Businesses for <span className="text-teal-600">You</span>
              </h2>
              <p className="text-gray-600">
                {pin
                  ? `Discover local businesses in ${pin}`
                  : "Explore businesses and services"}
              </p>
            </div>
          </div>

          <div className="text-center py-8">
            <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-sm mx-auto">
              <div className="mb-4">
                <img
                  src="/error-fetch.png"
                  alt="Loading issue"
                  className="h-16 w-16 mx-auto object-contain opacity-60"
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.nextElementSibling.style.display = "block";
                  }}
                />
                <AlertCircle className="h-12 w-12 text-gray-400 mx-auto hidden" />
              </div>
              <h3 className="text-lg font-medium text-gray-700 mb-2">
                Unable to load listings
              </h3>
              <p className="text-gray-500 text-sm mb-4">
                Please check your connection and try again.
              </p>
              <button
                onClick={handleRetry}
                className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 text-sm"
              >
                <RefreshCw className="h-4 w-4" />
                Retry
              </button>
            </div>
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
              Businesses for <span className="text-teal-600">You</span>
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
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((listing) => (
                <article
                  key={listing.id}
                  className="bg-white rounded-lg border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer group"
                  onClick={() => handleListingClick(listing)}
                  onKeyPress={(e) => handleKeyPress(e, listing)}
                  tabIndex={0}
                  role="button"
                  aria-label={`View details for ${listing.title}`}
                >
                  <div className="relative overflow-hidden">
                    {/* Image Slider */}
                    {listing.images && listing.images.length > 0 ? (
                      <div className="relative">
                        <img
                          src={
                            listing.images[imageSliders[listing._id] || 0] ||
                            "/placeholder.svg?height=200&width=300"
                          }
                          alt={listing.title}
                          className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                          onError={(e) => {
                            e.target.src =
                              "/placeholder.svg?height=200&width=300";
                          }}
                        />

                        {/* Image navigation buttons */}
                        {listing.images.length > 1 && (
                          <>
                            <button
                              className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/20 hover:bg-black/40 text-white p-1.5 rounded-full transition-all duration-200 opacity-0 group-hover:opacity-100"
                              onClick={(e) =>
                                handleImageNavigation(listing._id, "prev", e)
                              }
                              aria-label="Previous image"
                            >
                              <ChevronLeft className="h-3 w-3" />
                            </button>
                            <button
                              className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/20 hover:bg-black/40 text-white p-1.5 rounded-full transition-all duration-200 opacity-0 group-hover:opacity-100"
                              onClick={(e) =>
                                handleImageNavigation(listing._id, "next", e)
                              }
                              aria-label="Next image"
                            >
                              <ChevronRight className="h-3 w-3" />
                            </button>

                            {/* Image indicators */}
                            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex space-x-1">
                              {listing.images.map((_, index) => (
                                <div
                                  key={index}
                                  className={`h-1.5 w-1.5 rounded-full transition-all duration-200 ${
                                    index === (imageSliders[listing._id] || 0)
                                      ? "bg-white"
                                      : "bg-white/50"
                                  }`}
                                />
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    ) : (
                      <img
                        src={
                          listing.imageSrc ||
                          "/placeholder.svg?height=200&width=300"
                        }
                        alt={listing.title}
                        className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                        onError={(e) => {
                          e.target.src =
                            "/placeholder.svg?height=200&width=300";
                        }}
                      />
                    )}

                    {/* Image count badge */}
                    {listing.images && listing.images.length > 0 && (
                      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg p-1.5 flex items-center gap-1">
                        <Camera className="h-3 w-3 text-gray-600" />
                        <span className="text-xs font-medium text-gray-600">
                          {listing.images.length}
                        </span>
                      </div>
                    )}

                    {/* Bookmark button */}
                    <button
                      className={`absolute top-3 right-3 p-2 rounded-lg backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
                        savedListings.has(listing.id)
                          ? "text-red-500 bg-white/90"
                          : "text-gray-600 bg-white/70 hover:text-red-500 hover:bg-white/90"
                      }`}
                      onClick={(e) => handleSaveToggle(listing.id, e)}
                      aria-label={
                        savedListings.has(listing.id)
                          ? "Remove from saved listings"
                          : "Save this listing"
                      }
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          savedListings.has(listing.id) ? "fill-current" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-5">
                    <h3 className="font-semibold text-gray-900 text-lg line-clamp-2 mb-3 group-hover:text-teal-600 transition-colors duration-200">
                      {listing.title}
                    </h3>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-gray-500 text-sm">
                        <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
                        <span className="truncate">{listing.location}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200">
                        {listing.category}
                      </span>
                      {listing.subcategory && (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-50 text-gray-600 border border-gray-200">
                          {listing.subcategory}
                        </span>
                      )}
                    </div>

                    {/* Contact buttons */}
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        className="w-full bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium py-3 px-4 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 flex items-center justify-center gap-2 cursor-pointer"
                        onClick={(e) =>
                          handleContactAction(listing, "phone", e)
                        }
                        aria-label={`Call ${listing.title}`}
                      >
                        <Phone className="h-4 w-4" />
                        Contact
                      </button>
                      <button
                        className={`w-full text-white text-sm font-medium py-3 px-4 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 flex items-center justify-center gap-2 cursor-pointer ${
                          listing.phone
                            ? "bg-green-600 hover:bg-green-700 focus:ring-green-500"
                            : "bg-green-400 hover:bg-green-500 focus:ring-green-400"
                        }`}
                        onClick={(e) =>
                          handleContactAction(listing, "whatsapp", e)
                        }
                        aria-label={`WhatsApp ${listing.title}`}
                      >
                        <MessageCircle className="h-4 w-4" />
                        WhatsApp
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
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

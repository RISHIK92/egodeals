"use client";

import { useState, useEffect } from "react";
import {
  Tag,
  Gift,
  Percent,
  Store,
  Lock,
  LogIn,
  Eye,
  EyeOff,
  Sparkles,
  Clock,
  Star,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Copy,
  Check,
  X,
} from "lucide-react";
import LoadingSpinner, { LoadingCard } from "@/components/ui/loading";
import { useRouter } from "next/navigation";

export default function OfferZoneSection() {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [offers, setOffers] = useState([]);
  const [copiedCode, setCopiedCode] = useState(null);
  const [hasError, setHasError] = useState(false);
  const router = useRouter();

  // Color patterns that repeat every 6 offers
  const colorPatterns = [
    {
      color: "bg-purple-50 text-purple-500",
      borderColor: "border-purple-200",
    },
    {
      color: "bg-cyan-50 text-cyan-500",
      borderColor: "border-cyan-200",
    },
    {
      color: "bg-red-50 text-red-500",
      borderColor: "border-red-200",
    },
    {
      color: "bg-rose-50 text-rose-500",
      borderColor: "border-rose-200",
    },
    {
      color: "bg-amber-50 text-amber-500",
      borderColor: "border-amber-200",
    },
    {
      color: "bg-yellow-50 text-yellow-500",
      borderColor: "border-yellow-200",
    },
  ];

  // Fetch offers from backend
  useEffect(() => {
    const fetchOffers = async () => {
      try {
        setIsLoading(true);
        setHasError(false);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/offer-zone`
        );
        if (!response.ok) {
          throw new Error("Failed to fetch offers");
        }
        const data = await response.json();

        // Check if data exists and has offers
        if (
          !data ||
          !data.data ||
          !Array.isArray(data.data) ||
          data.data.length === 0
        ) {
          setOffers([]);
          setHasError(false); // Not an error, just no offers
          // Notify other components that there are no offers
          window.dispatchEvent(
            new CustomEvent("offers-updated", {
              detail: { hasOffers: false },
            })
          );
          return;
        }

        // Add color patterns to offers
        const offersWithColors = data.data.map((offer, index) => ({
          ...offer,
          ...colorPatterns[index % 6],
        }));

        setOffers(offersWithColors);
        // Notify other components that offers exist
        window.dispatchEvent(
          new CustomEvent("offers-updated", {
            detail: { hasOffers: true },
          })
        );
      } catch (error) {
        console.error("Error fetching offers:", error);
        setOffers([]);
        setHasError(true);
        // Notify other components that there are no offers (due to error)
        window.dispatchEvent(
          new CustomEvent("offers-updated", {
            detail: { hasOffers: false },
          })
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchOffers();
  }, []);

  // Authentication check
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/check-auth`,
          {
            credentials: "include",
          }
        );

        if (!response.ok) {
          setIsLoggedIn(false);
        } else {
          const data = await response.json();
          setIsLoggedIn(data);
        }
      } catch (error) {
        console.error("Authentication error:", error);
        setIsLoggedIn(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const handleOfferClick = (e, offer) => {
    if (!isLoggedIn) {
      e.preventDefault();
      e.stopPropagation();
      setShowLoginPrompt(true);
      return;
    }

    if (offer.link) {
      window.open(offer.link, "_blank");
    }
  };

  const handleLogin = () => {
    router.push("/login");
  };

  const handleCopyCode = async (e, code, offerId) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(offerId);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const OfferCard = ({ offer, index }) => {
    const isCopied = copiedCode === offer.id;

    return (
      <article
        className="group bg-white rounded-xl border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-gray-100 hover:-translate-y-1 focus-within:ring-2 focus-within:ring-teal-500 focus-within:ring-offset-2 cursor-pointer"
        onMouseEnter={() => setHoveredIndex(index)}
        onMouseLeave={() => setHoveredIndex(null)}
        onClick={(e) => handleOfferClick(e, offer)}
      >
        {/* Header with discount badge */}
        <div className={`${offer.color} px-6 py-4 border-b border-gray-100`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <Percent className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-sm">
                  {isLoggedIn ? offer.vendorName : "Premium Vendor"}
                </h3>
                {offer.category && (
                  <p className="text-xs text-gray-600">{offer.category}</p>
                )}
              </div>
            </div>
            <div className="text-right">
              <div
                className={`text-2xl font-bold ${offer.color.split(" ")[1]}`}
              >
                {offer.discount}
              </div>
              {offer.rating && (
                <div className="flex items-center gap-1 justify-end">
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  <span className="text-xs text-gray-500">{offer.rating}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Description */}
          {offer.description && (
            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
              {offer.description}
            </p>
          )}

          {/* Promo code section */}
          <div className="mb-4">
            {isLoggedIn ? (
              <div className="bg-gray-50 rounded-lg p-4 border border-dashed border-gray-300">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      PROMO CODE
                    </label>
                    <code className="block font-mono font-semibold text-lg text-gray-900 tracking-wider">
                      {offer.promoCode}
                    </code>
                  </div>
                  <button
                    onClick={(e) =>
                      handleCopyCode(e, offer.promoCode, offer.id)
                    }
                    className={`ml-3 p-2 rounded-lg transition-all duration-200 ${
                      isCopied
                        ? "bg-green-100 text-green-600"
                        : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                    }`}
                    aria-label={isCopied ? "Copied!" : "Copy promo code"}
                  >
                    {isCopied ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {isCopied && (
                  <p className="text-xs text-green-600 mt-2 font-medium">
                    Copied to clipboard!
                  </p>
                )}
              </div>
            ) : (
              <div className="bg-gray-100 rounded-lg p-4 border border-dashed border-gray-300 relative overflow-hidden">
                <div className="flex items-center justify-between opacity-40">
                  <div>
                    <p className="text-xs font-medium text-gray-500 mb-1">
                      PROMO CODE
                    </p>
                    <div className="w-24 h-6 bg-gray-300 rounded"></div>
                  </div>
                  <Lock className="w-4 h-4 text-gray-400" />
                </div>
                <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-[1px]">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Lock className="w-4 h-4" />
                    <span>Login to reveal</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between text-xs text-gray-500">
            {offer.validUntil && (
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>
                  Valid until {new Date(offer.validUntil).toLocaleDateString()}
                </span>
              </div>
            )}

            {isLoggedIn && offer.link ? (
              <button
                onClick={(e) => handleOfferClick(e, offer)}
                className="flex items-center gap-1 text-teal-600 hover:text-teal-700 font-medium transition-colors"
              >
                <span>Visit Store</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            ) : !isLoggedIn ? (
              <button
                onClick={(e) => handleOfferClick(e, offer)}
                className="flex items-center gap-1 text-gray-400 hover:text-teal-600 font-medium transition-colors"
              >
                <Lock className="w-3 h-3" />
                <span>Login to access</span>
              </button>
            ) : null}
          </div>
        </div>
      </article>
    );
  };

  if (isLoading) {
    return (
      <div className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center space-x-2 rounded-full bg-teal-100 px-4 py-1.5 text-sm font-medium text-teal-600 mb-4">
              <LoadingSpinner size="sm" />
              <span>LOADING OFFERS...</span>
            </div>
            <div className="h-12 bg-gray-200 rounded-lg mx-auto max-w-md animate-pulse mb-6"></div>
            <div className="h-6 bg-gray-100 rounded mx-auto max-w-lg animate-pulse"></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <LoadingCard key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Don't render anything if there are no offers or if there's an error
  if (!offers || offers.length === 0 || hasError) {
    return null;
  }

  const initialOffers = offers.slice(0, 6);
  const remainingOffers = offers.slice(6);

  return (
    <div className="py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div className="text-center sm:text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-600 px-4 py-2 text-sm font-medium text-white mb-3">
              <Gift className="w-4 h-4" />
              EXCLUSIVE REWARDS
              <Sparkles className="w-4 h-4" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              Special Offer Zone
            </h2>
            <p className="text-gray-600 max-w-xl">
              Unlock amazing discounts and exclusive deals from our premium
              vendors
            </p>
          </div>
          <button
            onClick={() => router.push("/offers")}
            className="inline-flex items-center text-teal-600 hover:text-teal-700 font-semibold bg-white hover:bg-gray-50 px-6 py-3 rounded-lg border border-teal-200 hover:border-teal-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 shadow-sm"
          >
            View All Offers <ArrowRight className="ml-2 h-4 w-4" />
          </button>
        </div>

        {/* Compact grid layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {initialOffers.map((offer, index) => (
            <OfferCard key={offer.id} offer={offer} index={index} />
          ))}
        </div>

        {/* View More Button */}
        {remainingOffers.length > 0 && (
          <div className="text-center mt-6">
            <button
              onClick={() => setShowMore(!showMore)}
              className="inline-flex items-center gap-2 bg-white text-gray-700 px-4 py-2 rounded-lg font-medium border border-gray-300 hover:bg-gray-50 transition-all duration-200"
            >
              {showMore ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Show Less
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  View More ({remainingOffers.length})
                </>
              )}
            </button>
          </div>
        )}

        {/* Additional offers */}
        {showMore && remainingOffers.length > 0 && (
          <div className="mt-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {remainingOffers.map((offer, index) => (
                <OfferCard key={offer.id} offer={offer} index={index + 6} />
              ))}
            </div>
          </div>
        )}

        {/* Call to action */}
        {!isLoggedIn && (
          <div className="text-center mt-8 p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="bg-teal-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
              <Lock className="w-6 h-6 text-teal-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Unlock All Exclusive Offers
            </h3>
            <p className="text-gray-600 mb-4 text-sm">
              Sign in to access promo codes and special discounts
            </p>
            <button
              onClick={() => setShowLoginPrompt(true)}
              className="inline-flex items-center gap-2 bg-teal-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-teal-700 transition-all duration-200"
            >
              <LogIn className="w-4 h-4" />
              Sign In Now
            </button>
          </div>
        )}
      </div>

      {/* Login Prompt Modal */}
      {showLoginPrompt && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowLoginPrompt(false)}
        >
          <div
            className="bg-white rounded-xl p-8 max-w-md w-full shadow-xl transform transition-all duration-300 scale-100 opacity-100"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-labelledby="login-modal-title"
            aria-describedby="login-modal-description"
          >
            <div className="text-center relative">
              <button
                onClick={() => setShowLoginPrompt(false)}
                className="absolute top-0 right-0 p-1 text-gray-400 hover:text-gray-600"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="bg-teal-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="w-8 h-8 text-teal-600" />
              </div>

              <h3
                id="login-modal-title"
                className="text-2xl font-bold text-gray-900 mb-2"
              >
                Login Required
              </h3>

              <p id="login-modal-description" className="text-gray-600 mb-6">
                Sign in to your account to access exclusive promo codes and
                special offers from our verified vendors.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={handleLogin}
                  className="flex-1 bg-teal-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-teal-700 transition-all duration-200 flex items-center justify-center gap-2 focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
                >
                  <LogIn className="w-5 h-5" />
                  Login Now
                </button>
                <button
                  onClick={() => setShowLoginPrompt(false)}
                  className="flex-1 bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-200 transition-colors duration-200 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

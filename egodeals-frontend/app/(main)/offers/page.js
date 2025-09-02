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
  Filter,
  Search,
} from "lucide-react";
import { useRouter } from "next/navigation";
import LoadingSpinner from "@/components/ui/loading";

export default function OffersPage() {
  const [offers, setOffers] = useState([]);
  const [filteredOffers, setFilteredOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [copiedCode, setCopiedCode] = useState(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const router = useRouter();

  // Color patterns for offers
  const colorPatterns = [
    { color: "bg-purple-50 text-purple-500", borderColor: "border-purple-200" },
    { color: "bg-cyan-50 text-cyan-500", borderColor: "border-cyan-200" },
    { color: "bg-red-50 text-red-500", borderColor: "border-red-200" },
    { color: "bg-rose-50 text-rose-500", borderColor: "border-rose-200" },
    { color: "bg-amber-50 text-amber-500", borderColor: "border-amber-200" },
    { color: "bg-yellow-50 text-yellow-500", borderColor: "border-yellow-200" },
  ];

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/offer-zone`
        );
        if (!response.ok) {
          throw new Error("Failed to fetch offers");
        }
        const data = await response.json();

        if (data.data && data.data.length > 0) {
          const offersWithColors = data.data.map((offer, index) => ({
            ...offer,
            ...colorPatterns[index % 6],
          }));

          setOffers(offersWithColors);
          setFilteredOffers(offersWithColors);
        } else {
          // No offers available
          setOffers([]);
          setFilteredOffers([]);
        }
      } catch (error) {
        console.error("Error fetching offers:", error);
        // Set empty arrays on error
        setOffers([]);
        setFilteredOffers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOffers();
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/check-auth`,
          { credentials: "include" }
        );
        setIsLoggedIn(response.ok);
      } catch (error) {
        // Silently handle auth failures - expected for non-logged-in users
        setIsLoggedIn(false);
      }
    };

    checkAuth();
  }, []);

  // Filter and sort offers
  useEffect(() => {
    let filtered = offers;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (offer) =>
          offer.vendorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          offer.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          offer.category?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== "All") {
      filtered = filtered.filter(
        (offer) => offer.category === selectedCategory
      );
    }

    // Sort offers
    switch (sortBy) {
      case "newest":
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case "discount":
        filtered.sort((a, b) => {
          const aDiscount = parseInt(a.discount) || 0;
          const bDiscount = parseInt(b.discount) || 0;
          return bDiscount - aDiscount;
        });
        break;
      case "popularity":
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
    }

    setFilteredOffers(filtered);
  }, [offers, searchTerm, selectedCategory, sortBy]);

  const categories = [
    "All",
    ...new Set(offers.map((offer) => offer.category).filter(Boolean)),
  ];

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

  const OfferCard = ({ offer }) => {
    const isCopied = copiedCode === offer.id;

    return (
      <article
        className="group bg-white rounded-xl border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer"
        onClick={(e) => handleOfferClick(e, offer)}
      >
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
          {offer.description && (
            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
              {offer.description}
            </p>
          )}

          <div className="mb-4">
            {isLoggedIn ? (
              <div className="bg-gray-50 rounded-lg p-4 border border-dashed border-gray-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Promo Code</p>
                    <code className="text-sm font-mono font-bold text-gray-900">
                      {offer.promoCode}
                    </code>
                  </div>
                  <button
                    onClick={(e) =>
                      handleCopyCode(e, offer.promoCode, offer.id)
                    }
                    className="flex items-center gap-1 bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3 h-3" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-4 border border-dashed border-gray-300 text-center">
                <Lock className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500 mb-2">
                  Login to reveal promo code
                </p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push("/login");
                  }}
                  className="text-teal-600 hover:text-teal-700 font-medium text-sm"
                >
                  Login now
                </button>
              </div>
            )}
          </div>

          {offer.validUntil && (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Clock className="w-3 h-3" />
              Valid until {new Date(offer.validUntil).toLocaleDateString()}
            </div>
          )}
        </div>
      </article>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center py-20">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-gray-600">Loading exclusive offers...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-600 px-4 py-2 text-sm font-medium text-white mb-4">
              <Gift className="w-4 h-4" />
              EXCLUSIVE REWARDS
              <Sparkles className="w-4 h-4" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              All Offers & Deals
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Discover amazing discounts and exclusive deals from our premium
              vendors. Save more on your favorite services and products.
            </p>
          </div>

          {/* Filters and Search */}
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search offers..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent w-full sm:w-64"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Category Filter */}
              <select
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <select
              className="px-4 py-2 border border-neutral-100 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="discount">Highest Discount</option>
              <option value="popularity">Most Popular</option>
            </select>
          </div>
        </div>
      </div>

      {/* Offers Grid */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {filteredOffers.length === 0 ? (
          <div className="min-h-[400px] flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-6xl font-bold text-teal-600 mb-4">404</h2>
              <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                No Offers Found
              </h3>
              <p className="text-gray-600 mb-6">
                Try adjusting your search or filters to find available offers.
              </p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("All");
                  setSortBy("newest");
                }}
                className="bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 transition-colors duration-200 font-medium"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600">
                Showing {filteredOffers.length} offer
                {filteredOffers.length !== 1 ? "s" : ""}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOffers.map((offer) => (
                <OfferCard key={offer.id} offer={offer} />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Login Prompt Modal */}
      {showLoginPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <div className="text-center mb-4">
              <Lock className="w-12 h-12 text-teal-600 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Login Required
              </h3>
              <p className="text-gray-600 text-sm">
                Please login to access exclusive offer codes and deals
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLoginPrompt(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => router.push("/login")}
                className="flex-1 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
              >
                Login
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

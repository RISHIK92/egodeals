"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import {
  Search,
  MapPin,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  X,
  Bookmark,
  Camera,
  Check,
  Star,
  Phone,
  Users,
  Badge,
  Award,
  Grid3X3,
  List,
  MessageCircle,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import debounce from "lodash.debounce";
import LoadingSpinner from "@/components/ui/loading";
import toast from "react-hot-toast";

// Helper function to capitalize text properly
const capitalizeText = (text) => {
  if (!text) return text;
  return text
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export default function ProfessionalListings() {
  const searchParams = useSearchParams();
  const [listings, setListings] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalListings, setTotalListings] = useState(0);
  const [itemsPerPage] = useState(12);
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search")?.toLowerCase() || ""
  );
  const [searchInput, setSearchInput] = useState(
    searchParams.get("search")?.toLowerCase() || ""
  );
  const [locationFilter, setLocationFilter] = useState(
    capitalizeText(searchParams.get("location")) || "All Locations"
  );
  const [categoryFilter, setCategoryFilter] = useState(
    capitalizeText(searchParams.get("category")) || "All Categories"
  );
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("recent");
  const [viewMode, setViewMode] = useState("horizontal");
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [categories, setCategories] = useState(["All Categories"]);
  const [locations, setLocations] = useState(["All Locations"]);
  const [error, setError] = useState(null);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [locationSearch, setLocationSearch] = useState("");
  const [bookmarkedListings, setBookmarkedListings] = useState([]);

  const categoryDropdownRef = useRef(null);
  const locationDropdownRef = useRef(null);
  const sortDropdownRef = useRef(null);
  const router = useRouter();

  const filteredCategories = categories.filter((cat) =>
    cat.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const filteredLocations = locations.filter((loc) =>
    loc.toLowerCase().includes(locationSearch.toLowerCase())
  );

  const fetchListings = useCallback(async () => {
    setIsFetching(true);
    setError(null);
    try {
      const response = await fetch(
        `${
          process.env.NEXT_PUBLIC_BACKEND_URL
        }/listing/professional?page=${currentPage}&limit=${itemsPerPage}&search=${searchTerm.toLowerCase()}&category=${categoryFilter}&location=${locationFilter}&type=${typeFilter}&sort=${sortBy}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setListings(
        data.listings.map((listing) => ({
          ...listing,
          city: listing.city?.name || "Unknown Location",
        }))
      );
      setTotalListings(data.total);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error("Error fetching listings:", err);
      setError("Failed to load listings. Please try again later.");
    } finally {
      setIsFetching(false);
      setIsLoading(false);
    }
  }, [
    currentPage,
    searchTerm,
    categoryFilter,
    locationFilter,
    typeFilter,
    itemsPerPage,
    sortBy,
  ]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        categoryOpen &&
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(event.target)
      ) {
        setCategoryOpen(false);
      }
      if (
        locationOpen &&
        locationDropdownRef.current &&
        !locationDropdownRef.current.contains(event.target)
      ) {
        setLocationOpen(false);
      }
      if (
        sortOpen &&
        sortDropdownRef.current &&
        !sortDropdownRef.current.contains(event.target)
      ) {
        setSortOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [categoryOpen, locationOpen, sortOpen]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [categoriesRes, locationsRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/categories`),
          fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/cities`),
        ]);

        if (!categoriesRes.ok || !locationsRes.ok) {
          throw new Error("Failed to load filter options");
        }

        const [categoriesData, locationsData] = await Promise.all([
          categoriesRes.json(),
          locationsRes.json(),
        ]);

        setCategories([
          "All Categories",
          ...categoriesData.map((cat) => capitalizeText(cat)),
        ]);
        setLocations([
          "All Locations",
          ...locationsData.map((loc) => capitalizeText(loc)),
        ]);

        await fetchListings();
      } catch (err) {
        console.error("Error fetching initial data:", err);
        setError("Failed to load initial data. Please refresh the page.");
      }
    };

    fetchInitialData();
  }, []);

  const fetchBookmarkedListings = useCallback(async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/listings/favorites`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (response.ok) {
        const data = await response.json();
        setBookmarkedListings(data.map((fav) => fav.listingId));
      }
    } catch (err) {
      console.error("Error fetching bookmarks:", err);
    }
  }, []);

  useEffect(() => {
    fetchBookmarkedListings();
  }, [fetchBookmarkedListings, isLoading]);

  const toggleBookmark = async (listingId) => {
    try {
      const isCurrentlyBookmarked = bookmarkedListings.includes(listingId);

      if (isCurrentlyBookmarked) {
        await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/listings/${listingId}/favorite`,
          {
            method: "DELETE",
            credentials: "include",
          }
        );
        setBookmarkedListings(
          bookmarkedListings.filter((id) => id !== listingId)
        );
        toast.success("Removed from bookmarks");
      } else {
        await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/listings/${listingId}/favorite`,
          {
            method: "POST",
            credentials: "include",
          }
        );
        setBookmarkedListings([...bookmarkedListings, listingId]);
        toast.success("Added to bookmarks");
      }
    } catch (err) {
      console.error("Error toggling bookmark:", err);
      toast.error("Failed to update bookmark");
    }
  };

  const handleContactAction = (listing, type, event) => {
    event.stopPropagation();

    if (type === "phone") {
      if (listing.phone) {
        window.open(`tel:${listing.phone}`, "_self");
      } else {
        toast.error("Phone number not available for this listing");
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
        toast.error("Phone number not available for WhatsApp contact");
      }
    }
  };

  const searchCities = useCallback(
    debounce(async (query) => {
      if (!query) {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/cities`
          );
          const data = await response.json();
          setLocations(["All Locations", ...data]);
        } catch (err) {
          console.error("Error fetching cities:", err);
        }
        return;
      }

      try {
        const response = await fetch(
          `${
            process.env.NEXT_PUBLIC_BACKEND_URL
          }/cities?search=${query.toLowerCase()}`
        );
        const data = await response.json();
        setLocations(["All Locations", ...data]);
      } catch (err) {
        console.error("Error searching cities:", err);
      }
    }, 300),
    []
  );

  useEffect(() => {
    searchCities(locationSearch);
    return () => searchCities.cancel();
  }, [locationSearch, searchCities]);

  useEffect(() => {
    const debouncedSearch = debounce(() => {
      setSearchTerm(searchInput.toLowerCase());
      setCurrentPage(1);
    }, 500);

    debouncedSearch();

    return () => {
      debouncedSearch.cancel();
    };
  }, [searchInput]);

  useEffect(() => {
    if (!isLoading) {
      fetchListings();
    }
  }, [fetchListings, isLoading]);

  const handleCategoryChange = (value) => {
    setCategoryFilter(value);
    setCurrentPage(1);
  };

  const handleLocationChange = (value) => {
    setLocationFilter(value);
    setCurrentPage(1);
  };

  const handleTypeChange = (value) => {
    setTypeFilter(value);
    setCurrentPage(1);
  };

  const handleSortChange = (value) => {
    setSortBy(value);
    setCurrentPage(1);
  };

  const generatePageTitle = () => {
    if (
      categoryFilter !== "All Categories" &&
      locationFilter !== "All Locations"
    ) {
      return `Popular ${capitalizeText(categoryFilter)} in ${capitalizeText(
        locationFilter
      )}`;
    } else if (categoryFilter !== "All Categories") {
      return `Popular ${capitalizeText(categoryFilter)}`;
    } else if (locationFilter !== "All Locations") {
      return `Popular Businesses in ${capitalizeText(locationFilter)}`;
    }
    return "Discover Popular Businesses";
  };

  const resetFilters = () => {
    setSearchInput("");
    setCategoryFilter("All Categories");
    setLocationFilter("All Locations");
    setTypeFilter("ALL");
    setSortBy("recent");
    setCurrentPage(1);
    router.push("/businesses");
  };

  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  const nextPage = () =>
    currentPage < totalPages && setCurrentPage(currentPage + 1);
  const prevPage = () => currentPage > 1 && setCurrentPage(currentPage - 1);

  if (isLoading) {
    return (
      <div className="py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto text-center py-20">
          <LoadingSpinner size="xl" className="mx-auto mb-4" />
          <p className="text-gray-600">Loading listings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-6xl font-bold text-teal-600 mb-4">404</h2>
          <h3 className="text-2xl font-semibold text-gray-900 mb-2">
            Connection Failed
          </h3>
          <p className="text-gray-600 mb-6">
            Unable to load businesses. Please check your connection and try
            again.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 transition-colors duration-200 font-medium"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header with dynamic title */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            {generatePageTitle()}
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Find verified professionals and quality services in your area
          </p>
        </div>

        {/* Search Bar and View Mode */}
        <div className="mb-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex flex-col lg:flex-row gap-4 items-center">
              {/* Main Search Input */}
              <div className="relative flex-1 group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                </div>
                <input
                  type="text"
                  placeholder="Search businesses, services, or categories..."
                  className="block w-full pl-12 pr-12 py-3 border border-gray-200 rounded-lg shadow-sm focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-white text-gray-700 placeholder-gray-400 transition-all duration-200"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value.toLowerCase())}
                />
                {searchInput && (
                  <button
                    onClick={() => setSearchInput("")}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center"
                  >
                    <X className="h-5 w-5 text-gray-400 hover:text-gray-600 transition-colors" />
                  </button>
                )}
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">View:</span>
                <div className="flex rounded-lg border border-gray-200 overflow-hidden">
                  <button
                    onClick={() => setViewMode("horizontal")}
                    className={`py-2 px-3 text-center transition-colors ${
                      viewMode === "horizontal"
                        ? "bg-teal-600 text-white"
                        : "bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`py-2 px-3 text-center transition-colors ${
                      viewMode === "grid"
                        ? "bg-teal-600 text-white"
                        : "bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Business Type Filter Tabs */}
        <div className="mb-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleTypeChange("ALL")}
                className={`py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  typeFilter === "ALL"
                    ? "bg-teal-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <Users className="h-4 w-4 inline mr-2" />
                All Listings
              </button>
              <button
                onClick={() => handleTypeChange("PROFESSIONAL")}
                className={`py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  typeFilter === "PROFESSIONAL"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <Award className="h-4 w-4 inline mr-2" />
                Professional
              </button>
              <button
                onClick={() => handleTypeChange("PRIVATE_INDIVIDUAL")}
                className={`py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  typeFilter === "PRIVATE_INDIVIDUAL"
                    ? "bg-purple-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <Badge className="h-4 w-4 inline mr-2" />
                Individual
              </button>
            </div>
          </div>
        </div>

        {/* Main Content with Sidebar */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Filters */}
          <div className="lg:w-80">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
                {(searchTerm ||
                  categoryFilter !== "All Categories" ||
                  locationFilter !== "All Locations" ||
                  typeFilter !== "ALL") && (
                  <button
                    onClick={resetFilters}
                    className="text-sm text-teal-600 hover:text-teal-700 font-medium transition-colors"
                  >
                    Reset
                  </button>
                )}
              </div>

              <div className="space-y-6">
                {/* Category Filter */}
                <div ref={categoryDropdownRef}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      className="relative w-full bg-white border border-gray-200 rounded-lg py-3 pl-4 pr-10 text-left focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 hover:border-gray-300 transition-colors"
                      onClick={() => {
                        setCategoryOpen(!categoryOpen);
                        setLocationOpen(false);
                        setSortOpen(false);
                        setCategorySearch("");
                      }}
                    >
                      <span className="block truncate text-gray-700">
                        {categoryFilter}
                      </span>
                      <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <ChevronDown
                          className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
                            categoryOpen ? "transform rotate-180" : ""
                          }`}
                        />
                      </span>
                    </button>

                    {categoryOpen && (
                      <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-lg overflow-hidden border border-gray-200">
                        <div className="p-2 sticky top-0 bg-white border-b border-gray-100">
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                              type="text"
                              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                              placeholder="Search categories..."
                              value={categorySearch}
                              onChange={(e) =>
                                setCategorySearch(e.target.value.toLowerCase())
                              }
                              onClick={(e) => e.stopPropagation()}
                            />
                          </div>
                        </div>
                        <div className="max-h-56 overflow-y-auto py-1">
                          {filteredCategories.length > 0 ? (
                            filteredCategories.map((category) => (
                              <button
                                key={category}
                                className={`flex items-center w-full px-4 py-2.5 text-sm hover:bg-gray-50 ${
                                  categoryFilter === category
                                    ? "bg-teal-50 text-teal-700"
                                    : "text-gray-700"
                                }`}
                                onClick={() => {
                                  handleCategoryChange(category);
                                  setCategoryOpen(false);
                                }}
                              >
                                <span className="flex-grow text-left">
                                  {category}
                                </span>
                                {categoryFilter === category && (
                                  <Check className="h-4 w-4 text-teal-600 ml-2" />
                                )}
                              </button>
                            ))
                          ) : (
                            <div className="px-4 py-2.5 text-sm text-gray-500">
                              No categories found
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Location Filter */}
                <div ref={locationDropdownRef}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      className="relative w-full bg-white border border-gray-200 rounded-lg py-3 pl-4 pr-10 text-left focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 hover:border-gray-300 transition-colors"
                      onClick={() => {
                        setLocationOpen(!locationOpen);
                        setCategoryOpen(false);
                        setSortOpen(false);
                        setLocationSearch("");
                      }}
                    >
                      <span className="flex items-center">
                        {locationFilter !== "All Locations" && (
                          <MapPin className="h-4 w-4 text-teal-500 mr-2" />
                        )}
                        <span className="block truncate text-gray-700">
                          {locationFilter}
                        </span>
                      </span>
                      <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <ChevronDown
                          className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
                            locationOpen ? "transform rotate-180" : ""
                          }`}
                        />
                      </span>
                    </button>

                    {locationOpen && (
                      <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-lg overflow-hidden border border-gray-200">
                        <div className="p-2 sticky top-0 bg-white border-b border-gray-100">
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                              type="text"
                              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                              placeholder="Search locations..."
                              value={locationSearch}
                              onChange={(e) =>
                                setLocationSearch(e.target.value.toLowerCase())
                              }
                              onClick={(e) => e.stopPropagation()}
                            />
                          </div>
                        </div>
                        <div className="max-h-56 overflow-y-auto py-1">
                          {filteredLocations.length > 0 ? (
                            filteredLocations.map((location) => (
                              <button
                                key={location}
                                className={`flex items-center w-full px-4 py-2.5 text-sm hover:bg-gray-50 ${
                                  locationFilter === location
                                    ? "bg-teal-50 text-teal-700"
                                    : "text-gray-700"
                                }`}
                                onClick={() => {
                                  handleLocationChange(location);
                                  setLocationOpen(false);
                                }}
                              >
                                {location !== "All Locations" && (
                                  <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                                )}
                                <span className="flex-grow text-left">
                                  {location}
                                </span>
                                {locationFilter === location && (
                                  <Check className="h-4 w-4 text-teal-600 ml-2" />
                                )}
                              </button>
                            ))
                          ) : (
                            <div className="px-4 py-2.5 text-sm text-gray-500">
                              No locations found
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Sort Filter */}
                <div ref={sortDropdownRef}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      className="relative w-full bg-white border border-gray-200 rounded-lg py-3 pl-4 pr-10 text-left focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 hover:border-gray-300 transition-colors"
                      onClick={() => {
                        setSortOpen(!sortOpen);
                        setCategoryOpen(false);
                        setLocationOpen(false);
                      }}
                    >
                      <span className="block truncate text-gray-700">
                        {sortBy === "recent"
                          ? "Most Recent"
                          : sortBy === "oldest"
                          ? "Oldest First"
                          : sortBy === "name_asc"
                          ? "Name A-Z"
                          : "Name Z-A"}
                      </span>
                      <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <ChevronDown
                          className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
                            sortOpen ? "transform rotate-180" : ""
                          }`}
                        />
                      </span>
                    </button>

                    {sortOpen && (
                      <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-lg overflow-hidden border border-gray-200">
                        <div className="py-1">
                          {[
                            { value: "recent", label: "Most Recent" },
                            { value: "oldest", label: "Oldest First" },
                            { value: "name_asc", label: "Name A-Z" },
                            { value: "name_desc", label: "Name Z-A" },
                          ].map((option) => (
                            <button
                              key={option.value}
                              className={`flex items-center w-full px-4 py-2.5 text-sm hover:bg-gray-50 ${
                                sortBy === option.value
                                  ? "bg-teal-50 text-teal-700"
                                  : "text-gray-700"
                              }`}
                              onClick={() => {
                                handleSortChange(option.value);
                                setSortOpen(false);
                              }}
                            >
                              <span className="flex-grow text-left">
                                {option.label}
                              </span>
                              {sortBy === option.value && (
                                <Check className="h-4 w-4 text-teal-600 ml-2" />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Results Summary */}
            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <p className="text-sm text-gray-600">
                Showing{" "}
                <span className="font-medium">
                  {totalListings > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}
                </span>{" "}
                to{" "}
                <span className="font-medium">
                  {Math.min(currentPage * itemsPerPage, totalListings)}
                </span>{" "}
                of <span className="font-medium">{totalListings}</span> results
              </p>
            </div>

            {/* Loading Indicator */}
            {isFetching && (
              <div className="flex justify-center my-8">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-teal-500"></div>
              </div>
            )}

            {/* Listings Display */}
            {listings.length > 0 ? (
              <>
                {viewMode === "horizontal" ? (
                  // Horizontal Card Layout
                  <div className="space-y-4 mb-8">
                    {listings.map((listing) => {
                      const isBookmarked = bookmarkedListings.includes(
                        listing.id
                      );
                      return (
                        <div
                          key={listing.id}
                          className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 overflow-hidden group"
                        >
                          <div className="flex flex-col md:flex-row">
                            {/* Image Section */}
                            <div
                              className="relative md:w-80  cursor-pointer overflow-hidden flex-shrink-0"
                              onClick={() =>
                                router.push(
                                  `/page/${listing.slug
                                    .toLowerCase()
                                    .replace(/\s+/g, "-")}`
                                )
                              }
                            >
                              {listing.images?.length > 0 ? (
                                <img
                                  src={listing.images[0].url}
                                  alt={listing.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              ) : (
                                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                  <span className="text-gray-500 text-lg">
                                    No Image
                                  </span>
                                </div>
                              )}

                              {/* Image Count Badge */}
                              <div className="absolute top-3 right-3 bg-black bg-opacity-75 text-white px-2 py-1 rounded-full flex items-center text-xs font-medium">
                                <Camera className="h-3 w-3 mr-1" />
                                {listing.images?.length || 0}
                              </div>

                              {/* Professional/Individual Badge */}
                              <div className="absolute top-3 left-3">
                                <span
                                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                                    listing.type === "PROFESSIONAL"
                                      ? "bg-blue-100 text-blue-800"
                                      : "bg-purple-100 text-purple-800"
                                  }`}
                                >
                                  {listing.type === "PROFESSIONAL" ? (
                                    <Award className="h-3 w-3 mr-1" />
                                  ) : (
                                    <Badge className="h-3 w-3 mr-1" />
                                  )}
                                  {listing.type === "PROFESSIONAL"
                                    ? "Professional"
                                    : "Individual"}
                                </span>
                              </div>
                            </div>

                            {/* Content Section */}
                            <div className="flex-1 p-6">
                              <div className="flex justify-between items-start mb-3">
                                <h3
                                  className="font-bold text-xl text-gray-900 line-clamp-2 cursor-pointer hover:text-teal-600 transition-colors"
                                  onClick={() =>
                                    router.push(
                                      `/page/${listing.slug
                                        .toLowerCase()
                                        .replace(/\s+/g, "-")}`
                                    )
                                  }
                                >
                                  {listing.title}
                                </h3>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleBookmark(listing.id);
                                  }}
                                  className={`transition-colors p-2 rounded-full hover:bg-gray-100 ${
                                    isBookmarked
                                      ? "text-amber-500"
                                      : "text-gray-400 hover:text-amber-500"
                                  }`}
                                >
                                  <Bookmark
                                    className={`h-5 w-5 ${
                                      isBookmarked ? "fill-current" : ""
                                    }`}
                                  />
                                </button>
                              </div>

                              {/* Location */}
                              <div className="flex items-center text-gray-600 mb-3">
                                <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                                <span className="text-sm">{listing.city}</span>
                              </div>

                              {/* Description */}
                              <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                {listing.description ||
                                  "No description available."}
                              </p>

                              {/* Tags */}
                              <div className="flex flex-wrap gap-2 mb-4">
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-teal-100 text-teal-800">
                                  {listing.category?.name || "Uncategorized"}
                                </span>
                                {listing.featured && (
                                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                                    <Star className="h-3 w-3 mr-1" />
                                    Featured
                                  </span>
                                )}
                              </div>

                              {/* Action Buttons */}
                              <div className="grid grid-cols-2 gap-3">
                                <button
                                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm cursor-pointer"
                                  onClick={(e) =>
                                    handleContactAction(listing, "phone", e)
                                  }
                                >
                                  <Phone className="h-4 w-4" />
                                  Contact
                                </button>
                                <button
                                  className={`w-full text-white font-medium py-3 px-4 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 text-sm ${
                                    listing.phone
                                      ? "bg-green-600 hover:bg-green-700"
                                      : "bg-green-400 hover:bg-green-500"
                                  }`}
                                  onClick={(e) =>
                                    handleContactAction(listing, "whatsapp", e)
                                  }
                                  title="Contact via WhatsApp"
                                >
                                  <MessageCircle className="h-4 w-4" />
                                  WhatsApp
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  // Grid Layout
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {listings.map((listing) => {
                      const isBookmarked = bookmarkedListings.includes(
                        listing.id
                      );
                      return (
                        <div
                          key={listing.id}
                          className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-lg transition-all duration-300 cursor-pointer group"
                        >
                          <div
                            className="relative h-48"
                            onClick={() =>
                              router.push(
                                `/page/${listing.slug
                                  .toLowerCase()
                                  .replace(/\s+/g, "-")}`
                              )
                            }
                          >
                            {listing.images?.length > 0 ? (
                              <img
                                src={listing.images[0].url}
                                alt={listing.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                <span className="text-gray-500">No Image</span>
                              </div>
                            )}

                            <div className="absolute top-3 right-3 bg-black bg-opacity-75 text-white px-2 py-1 rounded-full flex items-center text-xs font-medium">
                              <Camera className="h-3 w-3 mr-1" />
                              {listing.images?.length || 0}
                            </div>

                            <div className="absolute top-3 left-3">
                              <span
                                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                  listing.type === "PROFESSIONAL"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-purple-100 text-purple-800"
                                }`}
                              >
                                {listing.type === "PROFESSIONAL" ? (
                                  <Award className="h-3 w-3 mr-1" />
                                ) : (
                                  <Badge className="h-3 w-3 mr-1" />
                                )}
                                {listing.type === "PROFESSIONAL"
                                  ? "Pro"
                                  : "Ind"}
                              </span>
                            </div>
                          </div>

                          <div className="p-5">
                            <div className="flex justify-between items-start mb-2">
                              <h3
                                className="font-semibold text-lg text-gray-900 line-clamp-2 cursor-pointer hover:text-teal-600 transition-colors"
                                onClick={() =>
                                  router.push(
                                    `/page/${listing.slug
                                      .toLowerCase()
                                      .replace(/\s+/g, "-")}`
                                  )
                                }
                              >
                                {listing.title}
                              </h3>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleBookmark(listing.id);
                                }}
                                className={`transition-colors ${
                                  isBookmarked
                                    ? "text-amber-500"
                                    : "text-gray-400 hover:text-amber-500"
                                }`}
                              >
                                <Bookmark
                                  className={`h-5 w-5 ${
                                    isBookmarked ? "fill-current" : ""
                                  }`}
                                />
                              </button>
                            </div>

                            <div className="flex items-center text-sm text-gray-500 mb-3">
                              <MapPin className="h-4 w-4 mr-1 text-gray-400" />
                              <span>{listing.city}</span>
                            </div>

                            <div className="flex flex-wrap gap-2 mb-4">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-100 text-teal-800">
                                {listing.category?.name || "Uncategorized"}
                              </span>
                              {listing.featured && (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                                  <Star className="h-3 w-3 mr-1" />
                                  Featured
                                </span>
                              )}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <button
                                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm cursor-pointer"
                                onClick={(e) =>
                                  handleContactAction(listing, "phone", e)
                                }
                              >
                                <Phone className="h-4 w-4" />
                                Contact
                              </button>
                              <button
                                className={`w-full text-white font-medium py-3 px-4 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 text-sm ${
                                  listing.phone
                                    ? "bg-green-600 hover:bg-green-700"
                                    : "bg-green-400 hover:bg-green-500"
                                }`}
                                onClick={(e) =>
                                  handleContactAction(listing, "whatsapp", e)
                                }
                                title="Contact via WhatsApp"
                              >
                                <MessageCircle className="h-4 w-4" />
                                WhatsApp
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Simple Pagination */}
                {totalPages > 1 && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={prevPage}
                        disabled={currentPage === 1}
                        className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          currentPage === 1
                            ? "text-gray-400 cursor-not-allowed bg-gray-50"
                            : "text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>

                      <span className="px-4 py-2 text-sm font-medium text-gray-700">
                        {currentPage} - {Math.min(currentPage + 9, totalPages)}{" "}
                        of {totalPages}
                      </span>

                      <button
                        onClick={nextPage}
                        disabled={currentPage === totalPages}
                        className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          currentPage === totalPages
                            ? "text-gray-400 cursor-not-allowed bg-gray-50"
                            : "text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="min-h-[400px] flex items-center justify-center">
                <div className="text-center">
                  <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                    No Businesses Found
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Try adjusting your search or filters to find businesses in
                    your area.
                  </p>
                  <button
                    onClick={resetFilters}
                    className="bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 transition-colors duration-200 font-medium"
                  >
                    Reset Filters
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

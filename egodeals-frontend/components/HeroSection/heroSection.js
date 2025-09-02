"use client";
import { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import {
  ChevronUp,
  ChevronDown,
  Search,
  MapPin,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function HeroSection() {
  // Search bar states
  const [searchTerm, setSearchTerm] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const [categories, setCategories] = useState([
    "All Categories",
    "Restaurants",
    "Shopping",
    "Services",
  ]);
  const [cities, setCities] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Refs for dropdowns - Using separate refs for mobile and desktop to avoid conflicts
  const categoryRefDesktop = useRef(null);
  const locationRefDesktop = useRef(null);
  const categoryRefMobile = useRef(null);
  const locationRefMobile = useRef(null);

  const searchContainerRef = useRef(null);
  const locationInputRef = useRef(null);

  // Banner slider states
  const [banners, setBanners] = useState([
    {
      id: 1,
      Image: "/banner-fallback.png",
      alt: "Welcome to EgoDeals",
      ListingUrl: "/businesses",
    },
  ]);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [isAutoSliding, setIsAutoSliding] = useState(true);
  const bannerIntervalRef = useRef(null);

  // Helper function to extract YouTube video ID from URL
  const getYouTubeVideoId = (url) => {
    if (!url) return null;
    const regExp =
      /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[7].length === 11 ? match[7] : null;
  };

  // Helper function to get YouTube embed URL with autoplay
  const getYouTubeEmbedUrl = (videoId) => {
    return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&rel=0&modestbranding=1`;
  };

  // Fetch categories on component mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        if (!process.env.NEXT_PUBLIC_BACKEND_URL) return;
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/categories`
        );
        if (response.ok) {
          const data = await response.json();
          setCategories(["All Categories", ...data]);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    fetchCategories();
  }, []);

  // Auto-detect or load location from localStorage on component mount
  useEffect(() => {
    const userLocation =
      typeof window !== "undefined"
        ? localStorage.getItem("userLocation")
        : null;
    if (userLocation) {
    } else {
      detectUserLocation();
    }
  }, []);

  const detectUserLocation = async () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.coords.latitude}&lon=${position.coords.longitude}&addressdetails=1`
            );
            const data = await response.json();
            if (data.address) {
              const city =
                data.address.city || data.address.town || data.address.village;
              if (city) {
                setLocation(city);
                localStorage.setItem("userLocation", city);
              }
            }
          } catch (error) {
            console.error("Error getting location:", error);
          }
        },
        (error) => {
          console.error("Geolocation error:", error);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 600000 }
      );
    }
  };

  // Fetch banners based on location
  useEffect(() => {
    const userLocation =
      typeof window !== "undefined"
        ? localStorage.getItem("userLocation")
        : null;
    const fetchBanners = async () => {
      try {
        if (!process.env.NEXT_PUBLIC_BACKEND_URL) return;
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/hero-banners?location=${userLocation}`
        );
        if (response.ok) {
          const data = await response.json();
          if (data.length > 0) {
            setBanners(data);
          }
        }
      } catch (error) {
        console.error("Error fetching banners:", error);
      }
    };
    fetchBanners();
  }, []);

  // Auto-slide banners
  useEffect(() => {
    if (isAutoSliding && banners.length > 1) {
      startAutoSlide();
    }
    return () => stopAutoSlide();
  }, [isAutoSliding, banners.length]);

  const startAutoSlide = () => {
    stopAutoSlide();
    bannerIntervalRef.current = setInterval(() => {
      setCurrentBannerIndex((prevIndex) =>
        prevIndex === banners.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000);
  };

  const stopAutoSlide = () => {
    if (bannerIntervalRef.current) {
      clearInterval(bannerIntervalRef.current);
      bannerIntervalRef.current = null;
    }
  };

  const goToNextBanner = () => {
    setCurrentBannerIndex((prevIndex) =>
      prevIndex === banners.length - 1 ? 0 : prevIndex + 1
    );
  };

  const goToPrevBanner = () => {
    setCurrentBannerIndex((prevIndex) =>
      prevIndex === 0 ? banners.length - 1 : prevIndex - 1
    );
  };

  const goToBanner = (index) => {
    setCurrentBannerIndex(index);
  };

  const handleBannerNavigation = (direction) => {
    setIsAutoSliding(false);
    if (direction === "next") {
      goToNextBanner();
    } else {
      goToPrevBanner();
    }
    setTimeout(() => setIsAutoSliding(true), 10000);
  };

  const handleBannerClick = (index) => {
    setIsAutoSliding(false);
    goToBanner(index);
    setTimeout(() => setIsAutoSliding(true), 10000);
  };

  // Debounce function for location search
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (location.trim() !== "") {
        fetchCities(location);
      } else {
        setCities([]);
      }
    }, 300);
    return () => clearTimeout(debounceTimer);
  }, [location]);

  // Handle clicks outside dropdowns
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        categoryRefDesktop.current &&
        !categoryRefDesktop.current.contains(event.target) &&
        categoryRefMobile.current &&
        !categoryRefMobile.current.contains(event.target)
      ) {
        setIsCategoryDropdownOpen(false);
      }
      if (
        locationRefDesktop.current &&
        !locationRefDesktop.current.contains(event.target) &&
        locationRefMobile.current &&
        !locationRefMobile.current.contains(event.target)
      ) {
        setIsLocationDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const fetchCities = async (searchQuery) => {
    try {
      setIsLoading(true);
      if (!process.env.NEXT_PUBLIC_BACKEND_URL) {
        setTimeout(() => {
          setCities(
            ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix"].filter(
              (city) => city.toLowerCase().includes(searchQuery.toLowerCase())
            )
          );
          setIsLoading(false);
        }, 500);
        return;
      }
      const response = await fetch(
        `${
          process.env.NEXT_PUBLIC_BACKEND_URL
        }/cities?search=${encodeURIComponent(searchQuery)}`
      );
      if (response.ok) {
        const data = await response.json();
        setCities(data);
      } else {
        throw new Error("Failed to fetch cities");
      }
    } catch (error) {
      console.error("Error fetching cities:", error);
      setCities(
        ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix"].filter(
          (city) => city.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set("search", searchTerm.trim());
    if (location.trim()) params.set("location", location.trim());
    if (category && category !== "All Categories")
      params.set("category", category);
    router.push(`/businesses?${params.toString()}`);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const selectCategory = (cat) => {
    setCategory(cat);
    setIsCategoryDropdownOpen(false);
  };

  const selectCity = (city) => {
    setLocation(city);
    setIsLocationDropdownOpen(false);
  };

  const toggleCategoryDropdown = (e) => {
    e.stopPropagation();
    setIsCategoryDropdownOpen(!isCategoryDropdownOpen);
    setIsLocationDropdownOpen(false);
  };

  const toggleLocationDropdown = (e) => {
    e.stopPropagation();
    setIsLocationDropdownOpen(!isLocationDropdownOpen);
    setIsCategoryDropdownOpen(false);
  };

  const handleBannerImageClick = (banner) => {
    if (banner.ListingUrl) {
      router.push(banner.ListingUrl);
    }
  };

  return (
    <div className="w-full">
      {/* Banner Slider Section */}
      <div className="relative w-full">
        <div className="relative w-full">
          {banners.map((banner, index) => {
            const youtubeVideoId = getYouTubeVideoId(banner?.youtubeUrl);
            return (
              <div
                key={banner.id}
                className={`${
                  index === currentBannerIndex ? "block" : "hidden"
                } w-full relative ${banner.ListingUrl ? "cursor-pointer" : ""}`}
                onClick={() => handleBannerImageClick(banner)}
              >
                {youtubeVideoId ? (
                  <div className="w-full aspect-video overflow-hidden">
                    <iframe
                      className="w-full h-full"
                      src={getYouTubeEmbedUrl(youtubeVideoId)}
                      title={banner?.title || "YouTube video"}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <img
                    src={
                      banner.imageUrl || banner.Image || "/banner-fallback.png"
                    }
                    alt={banner.alt || "Hero Banner"}
                    className="w-full h-auto block"
                    loading={index === 0 ? "eager" : "lazy"}
                    onError={(e) => {
                      e.target.src = "/banner-fallback.png";
                    }}
                  />
                )}
                <div className="absolute inset-0" />
              </div>
            );
          })}

          {banners.length > 1 && (
            <>
              <button
                className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-20 bg-black/20 hover:bg-black/40 text-white p-2 md:p-3 rounded-full transition-all duration-200 backdrop-blur-sm"
                onClick={() => handleBannerNavigation("prev")}
                aria-label="Previous banner"
              >
                <ChevronLeft size={20} className="md:w-6 md:h-6" />
              </button>
              <button
                className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-20 bg-black/20 hover:bg-black/40 text-white p-2 md:p-3 rounded-full transition-all duration-200 backdrop-blur-sm"
                onClick={() => handleBannerNavigation("next")}
                aria-label="Next banner"
              >
                <ChevronRight size={20} className="md:w-6 md:h-6" />
              </button>
            </>
          )}

          {banners.length > 1 && (
            <div className="absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 z-20 flex space-x-2">
              {banners.map((_, index) => (
                <button
                  key={index}
                  className={`h-2 md:h-3 rounded-full transition-all duration-200 ${
                    index === currentBannerIndex
                      ? "bg-white w-6 md:w-8"
                      : "bg-white/50 hover:bg-white/70 w-2 md:w-3"
                  }`}
                  onClick={() => handleBannerClick(index)}
                  aria-label={`Go to banner ${index + 1}`}
                />
              ))}
            </div>
          )}

          {/* Search Bar Section for Desktop - Overlaid on banner */}
          <div className="hidden lg:block absolute bottom-6 left-0 right-0 px-4 md:px-6 w-full z-10">
            <div className="bg-white/95 backdrop-blur-md rounded-xl shadow-2xl overflow-visible mx-auto border border-white/20 max-w-6xl">
              <div className="p-3">
                <div className="flex flex-col lg:flex-row gap-3">
                  <div className="flex-1 relative group">
                    <div className="flex items-center gap-3 p-5 rounded-lg bg-gray-50/50 transition-all duration-200 border border-transparent hover:bg-white hover:shadow-md focus-within:bg-white focus-within:border-teal-200 focus-within:shadow-md">
                      <Search className="h-6 w-6 text-gray-500 flex-shrink-0 group-focus-within:text-teal-600" />
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          placeholder="Search for businesses, services..."
                          className="w-full outline-none text-gray-800 placeholder-gray-500 text-base bg-transparent font-medium"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          onKeyPress={handleKeyPress}
                        />
                      </div>
                    </div>
                  </div>

                  <div
                    className="flex-1 relative group"
                    ref={locationRefDesktop}
                  >
                    <div className="flex items-center gap-3 p-4 rounded-lg bg-gray-50/50 transition-all duration-200 border border-transparent hover:bg-white hover:shadow-md focus-within:bg-white focus-within:border-teal-200 focus-within:shadow-md">
                      <MapPin className="h-5 w-5 text-gray-500 flex-shrink-0 group-focus-within:text-teal-600" />
                      <div className="flex-1">
                        <input
                          ref={locationInputRef}
                          type="text"
                          placeholder="Enter city"
                          className="w-full outline-none text-gray-800 placeholder-gray-500 text-sm bg-transparent font-medium"
                          value={location}
                          onChange={(e) => {
                            setLocation(e.target.value);
                            if (e.target.value.trim() !== "") {
                              setIsLocationDropdownOpen(true);
                            } else {
                              setIsLocationDropdownOpen(false);
                            }
                          }}
                          onKeyPress={handleKeyPress}
                          onFocus={() => {
                            if (location.trim() !== "") {
                              setIsLocationDropdownOpen(true);
                            }
                          }}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 text-gray-500 transition-transform duration-300 ${
                          isLocationDropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                    {isLocationDropdownOpen && (
                      <div className="absolute left-0 right-0 top-full mt-2 bg-white shadow-xl rounded-lg z-[9999] max-h-64 overflow-y-auto border border-gray-200">
                        {isLoading ? (
                          <div className="p-4 text-center">
                            <div className="animate-spin h-6 w-6 border-2 border-teal-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                            <span className="text-gray-500 text-sm">
                              Searching locations...
                            </span>
                          </div>
                        ) : cities.length > 0 ? (
                          <div className="py-1 z-50">
                            {cities.map((city, index) => (
                              <div
                                key={index}
                                className="px-4 py-3 hover:bg-gray-50 cursor-pointer text-gray-700 transition-colors duration-150 flex items-center"
                                onClick={() => selectCity(city)}
                              >
                                <MapPin className="h-4 w-4 text-gray-400 mr-3" />
                                <span className="text-sm font-medium">
                                  {city}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : location.trim() !== "" ? (
                          <div className="p-4 text-center text-gray-500 text-sm">
                            No locations found for "{location}"
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>

                  <div
                    className="flex-1 relative group"
                    ref={categoryRefDesktop}
                  >
                    <div
                      className="flex items-center gap-3 p-4 rounded-lg bg-gray-50/50 transition-all duration-200 border border-transparent hover:bg-white hover:shadow-md focus-within:bg-white focus-within:border-teal-200 focus-within:shadow-md cursor-pointer"
                      onClick={toggleCategoryDropdown}
                    >
                      <div className="h-5 w-5 text-gray-500 flex-shrink-0 group-hover:text-teal-600">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M4 6H8V10H4V6Z"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                          <path
                            d="M10 6H14V10H10V6Z"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                          <path
                            d="M16 6H20V10H16V6Z"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                          <path
                            d="M4 12H8V16H4V12Z"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                          <path
                            d="M10 12H14V16H10V12Z"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-gray-800 text-sm font-medium truncate block">
                          {category}
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 text-gray-500 transition-transform duration-300 ${
                          isCategoryDropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                    {isCategoryDropdownOpen && (
                      <div className="absolute left-0 right-0 top-full mt-2 bg-white shadow-xl rounded-lg z-[9999] max-h-64 overflow-y-auto border border-gray-200">
                        <div className="py-1">
                          {categories.map((cat, index) => (
                            <div
                              key={index}
                              className="px-4 py-3 hover:bg-gray-50 cursor-pointer text-gray-700 transition-colors duration-150 flex items-center"
                              onClick={() => selectCategory(cat)}
                            >
                              <div className="h-4 w-4 text-gray-400 mr-3">
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M4 6H8V10H4V6Z"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                  />
                                  <path
                                    d="M10 6H14V10H10V6Z"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                  />
                                  <path
                                    d="M16 6H20V10H16V6Z"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                  />
                                </svg>
                              </div>
                              <span className="text-sm font-medium">{cat}</span>
                              {cat === category && (
                                <div className="ml-auto h-2 w-2 bg-teal-500 rounded-full"></div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="lg:w-auto w-full">
                    <button
                      className="w-full lg:w-auto bg-teal-600 hover:bg-teal-700 text-white font-semibold px-8 py-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center gap-2 min-w-[140px]"
                      onClick={handleSearch}
                    >
                      <Search className="h-5 w-5" />
                      <span className="whitespace-nowrap">Search</span>
                    </button>
                  </div>
                </div>
              </div>
              <div className="px-6 pb-4">
                <div className="flex flex-wrap gap-2 justify-center">
                  <span className="text-xs text-gray-500 mr-2">Popular:</span>
                  {[
                    "Restaurants",
                    "Shopping",
                    "Beauty & Spa",
                    "Auto Services",
                  ].map((filter) => (
                    <button
                      key={filter}
                      className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 rounded-md transition-colors duration-150"
                      onClick={() => {
                        setCategory(filter);
                        handleSearch();
                      }}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar Section for Mobile/Tablet - Below the banner */}
        <div
          ref={searchContainerRef}
          className="lg:hidden px-4 py-6 bg-white border-t border-gray-200"
        >
          <div className="bg-white rounded-xl shadow-lg overflow-visible mx-auto border border-gray-200 max-w-4xl">
            <div className="p-4">
              <div className="space-y-4">
                <div className="relative group">
                  <div className="flex items-center gap-3 p-4 rounded-lg bg-gray-50 transition-all duration-200 border border-transparent hover:bg-white hover:shadow-md focus-within:bg-white focus-within:border-teal-200 focus-within:shadow-md">
                    <Search className="h-5 w-5 text-gray-500 flex-shrink-0 group-focus-within:text-teal-600" />
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder="What are you looking for?"
                        className="w-full outline-none text-gray-800 placeholder-gray-500 text-sm bg-transparent font-medium"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyPress={handleKeyPress}
                      />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative group" ref={locationRefMobile}>
                    <div className="flex items-center gap-3 p-4 rounded-lg bg-gray-50 transition-all duration-200 border border-transparent hover:bg-white hover:shadow-md focus-within:bg-white focus-within:border-teal-200 focus-within:shadow-md">
                      <MapPin className="h-5 w-5 text-gray-500 flex-shrink-0 group-focus-within:text-teal-600" />
                      <div className="flex-1">
                        <input
                          type="text"
                          placeholder="City"
                          className="w-full outline-none text-gray-800 placeholder-gray-500 text-sm bg-transparent font-medium"
                          value={location}
                          onChange={(e) => {
                            setLocation(e.target.value);
                            if (e.target.value.trim() !== "") {
                              setIsLocationDropdownOpen(true);
                            } else {
                              setIsLocationDropdownOpen(false);
                            }
                          }}
                          onKeyPress={handleKeyPress}
                          onFocus={() => {
                            if (location.trim() !== "") {
                              setIsLocationDropdownOpen(true);
                            }
                          }}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 text-gray-500 transition-transform duration-300 ${
                          isLocationDropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                    {isLocationDropdownOpen && (
                      <div className="absolute left-0 right-0 top-full mt-2 bg-white shadow-xl rounded-lg z-[9999] max-h-64 overflow-y-auto border border-gray-200">
                        {isLoading ? (
                          <div className="p-4 text-center">
                            <div className="animate-spin h-6 w-6 border-2 border-teal-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                            <span className="text-gray-500 text-sm">
                              Searching locations...
                            </span>
                          </div>
                        ) : cities.length > 0 ? (
                          <div className="py-1 z-50">
                            {cities.map((city, index) => (
                              <div
                                key={index}
                                className="px-4 py-3 hover:bg-gray-50 cursor-pointer text-gray-700 transition-colors duration-150 flex items-center"
                                onClick={() => selectCity(city)}
                              >
                                <MapPin className="h-4 w-4 text-gray-400 mr-3" />
                                <span className="text-sm font-medium">
                                  {city}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : location.trim() !== "" ? (
                          <div className="p-4 text-center text-gray-500 text-sm">
                            No locations found for "{location}"
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>
                  <div className="relative group" ref={categoryRefMobile}>
                    <div
                      className="flex items-center gap-3 p-4 rounded-lg bg-gray-50 transition-all duration-200 border border-transparent hover:bg-white hover:shadow-md focus-within:bg-white focus-within:border-teal-200 focus-within:shadow-md cursor-pointer"
                      onClick={toggleCategoryDropdown}
                    >
                      <div className="h-5 w-5 text-gray-500 flex-shrink-0 group-hover:text-teal-600">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M4 6H8V10H4V6Z"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                          <path
                            d="M10 6H14V10H10V6Z"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                          <path
                            d="M16 6H20V10H16V6Z"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                          <path
                            d="M4 12H8V16H4V12Z"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                          <path
                            d="M10 12H14V16H10V12Z"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-gray-800 text-sm font-medium truncate block">
                          {category}
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 text-gray-500 transition-transform duration-300 ${
                          isCategoryDropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                    {isCategoryDropdownOpen && (
                      <div className="absolute left-0 right-0 top-full mt-2 bg-white shadow-xl rounded-lg z-[9999] max-h-64 overflow-y-auto border border-gray-200">
                        <div className="py-1">
                          {categories.map((cat, index) => (
                            <div
                              key={index}
                              className="px-4 py-3 hover:bg-gray-50 cursor-pointer text-gray-700 transition-colors duration-150 flex items-center"
                              onClick={() => selectCategory(cat)}
                            >
                              <div className="h-4 w-4 text-gray-400 mr-3">
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M4 6H8V10H4V6Z"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                  />
                                  <path
                                    d="M10 6H14V10H10V6Z"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                  />
                                  <path
                                    d="M16 6H20V10H16V6Z"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                  />
                                </svg>
                              </div>
                              <span className="text-sm font-medium">{cat}</span>
                              {cat === category && (
                                <div className="ml-auto h-2 w-2 bg-teal-500 rounded-full"></div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="w-full">
                  <button
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold px-8 py-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                    onClick={handleSearch}
                  >
                    <Search className="h-5 w-5" />
                    <span className="whitespace-nowrap">Search</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="px-4 pb-4">
              <div className="flex flex-wrap gap-2">
                <span className="text-xs text-gray-500 mr-2 mb-2">
                  Popular:
                </span>
                {[
                  "Restaurants",
                  "Shopping",
                  "Beauty & Spa",
                  "Auto Services",
                ].map((filter) => (
                  <button
                    key={filter}
                    className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 rounded-md transition-colors duration-150"
                    onClick={() => {
                      setCategory(filter);
                      handleSearch();
                    }}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

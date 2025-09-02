"use client";
import { useState, useEffect } from "react";
import {
  Edit,
  Menu,
  X,
  User,
  MapPin,
  ChevronDown,
  Search,
  Home,
  Building2,
  DollarSign,
  Tag,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [activeItem, setActiveItem] = useState("Home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [locationDropdownOpen, setLocationDropdownOpen] = useState(false);
  const [searchPopupOpen, setSearchPopupOpen] = useState(false);
  const [currentLocation, setCurrentLocation] = useState("Select Location");
  const [popularCategories, setPopularCategories] = useState([
    "Restaurants",
    "Beauty Salons",
    "Auto Services",
    "Real Estate",
  ]);
  const [categoriesError, setCategoriesError] = useState(null);
  const [manualPincode, setManualPincode] = useState("");
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const router = useRouter();

  const navItems = ["Home", "Businesses", "Offers", "Pricing"];

  // Icon mapping for nav items
  const getNavIcon = (item) => {
    switch (item) {
      case "Home":
        return <Home className="h-4 w-4 mr-2" />;
      case "Businesses":
        return <Building2 className="h-4 w-4 mr-2" />;
      case "Offers":
        return <Tag className="h-4 w-4 mr-2" />;
      case "Pricing":
        return <DollarSign className="h-4 w-4 mr-2" />;
      default:
        return null;
    }
  };

  useEffect(() => {
    checkAuthStatus();

    // Fetch popular categories
    const fetchCategories = async () => {
      try {
        setCategoriesError(null);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/categories`
        );
        if (response.ok) {
          const data = await response.json();
          // Get first 8 categories or fallback to defaults
          const categories = data.slice(0, 8).map((cat) => cat.name || cat);
          setPopularCategories(categories);
        } else {
          throw new Error("Failed to fetch categories");
        }
      } catch (error) {
        setCategoriesError("Failed to load categories");
        // Keep default categories on error
      }
    };

    fetchCategories();

    // Try to get location from localStorage if available
    const savedLocation = localStorage.getItem("userLocation");
    if (savedLocation) {
      setCurrentLocation(savedLocation);
    }

    // Prefetch all navigation routes for instant navigation
    router.prefetch("/");
    router.prefetch("/businesses");
    router.prefetch("/offers");
    router.prefetch("/pricing");

    // Handle scroll to adjust navbar position
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 32); // 32px is the height of top nav (py-2 = 8px top/bottom + content)
    };

    window.addEventListener("scroll", handleScroll);

    // Handle keyboard shortcuts
    const handleKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        setSearchPopupOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    const handleClickOutside = (event) => {
      if (
        profileDropdownOpen &&
        !event.target.closest(".profile-dropdown-container")
      ) {
        setProfileDropdownOpen(false);
      }
      if (
        locationDropdownOpen &&
        !event.target.closest(".location-dropdown-container")
      ) {
        setLocationDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileDropdownOpen, locationDropdownOpen]);

  const checkAuthStatus = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/check-auth`,
        {
          credentials: "include",
        }
      );
      if (response.ok) {
        setIsLoggedIn(true);
      } else {
        setIsLoggedIn(false);
      }
    } catch (error) {
      // Silently handle auth check failures - this is expected for non-logged-in users
      setIsLoggedIn(false);
    }
  };

  const handleClick = (item) => {
    setActiveItem(item);

    // Immediate state update for better UX
    const path = item === "Home" ? "/" : `/${item.toLowerCase()}`;

    // Check if authentication is required for certain pages
    const requiresAuth = ["profile"];
    if (
      requiresAuth.some((authItem) =>
        item.toLowerCase().includes(authItem.toLowerCase())
      ) &&
      !isLoggedIn
    ) {
      router.push("/login");
      return;
    }

    // Use router.prefetch for instant navigation
    router.prefetch(path);
    router.push(path);
    setMobileMenuOpen(false);
  };

  // Update active item based on current route
  useEffect(() => {
    const updateActiveItem = () => {
      const currentPath = window.location.pathname;
      if (currentPath === "/") {
        setActiveItem("Home");
      } else if (currentPath.startsWith("/businesses")) {
        setActiveItem("Businesses");
      } else if (currentPath.startsWith("/offers")) {
        setActiveItem("Offers");
      } else if (currentPath.startsWith("/pricing")) {
        setActiveItem("Pricing");
      } else {
        // Default to Home if no match to prevent incorrect active states
        setActiveItem("Home");
      }
    };

    updateActiveItem();
  }, []);

  // Listen to route changes with router events
  useEffect(() => {
    const handleRouteChange = () => {
      const currentPath = window.location.pathname;
      if (currentPath === "/") {
        setActiveItem("Home");
      } else if (currentPath.startsWith("/businesses")) {
        setActiveItem("Businesses");
      } else if (currentPath.startsWith("/offers")) {
        setActiveItem("Offers");
      } else if (currentPath.startsWith("/pricing")) {
        setActiveItem("Pricing");
      } else {
        // Default to Home if no match
        setActiveItem("Home");
      }
    };

    // Listen to browser navigation (back/forward)
    window.addEventListener("popstate", handleRouteChange);

    // Also listen to route changes via router
    const handlePathnameChange = () => {
      setTimeout(handleRouteChange, 50); // Small delay to ensure router has updated
    };

    // Check if we're on client side
    if (typeof window !== "undefined") {
      // Use a mutation observer to watch for URL changes
      const observer = new MutationObserver(handlePathnameChange);
      observer.observe(document, { subtree: true, childList: true });

      return () => {
        window.removeEventListener("popstate", handleRouteChange);
        observer.disconnect();
      };
    }

    return () => window.removeEventListener("popstate", handleRouteChange);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/logout`, {
        method: "POST",
        credentials: "include",
      });
      setIsLoggedIn(false);
      setProfileDropdownOpen(false);
      router.push("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const toggleProfileDropdown = () => {
    setProfileDropdownOpen(!profileDropdownOpen);
  };

  const toggleLocationDropdown = () => {
    setLocationDropdownOpen(!locationDropdownOpen);
  };

  const handleLocationSelect = (location) => {
    setCurrentLocation(location);
    localStorage.setItem("userLocation", location);
    setLocationDropdownOpen(false);
  };

  const handleManualPincodeSubmit = (e) => {
    e.preventDefault();
    if (manualPincode.trim()) {
      handleLocationSelect(manualPincode);
      setManualPincode("");
    }
  };

  const reverseGeocode = async (lat, lon) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`
      );
      const data = await response.json();

      if (data.address && data.address.postcode) {
        return data.address.postcode;
      }
      return null;
    } catch (error) {
      console.error("Reverse geocoding failed:", error);
      return null;
    }
  };

  const detectLocation = async () => {
    setIsDetectingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const pincode = await reverseGeocode(
              position.coords.latitude,
              position.coords.longitude
            );

            if (pincode) {
              handleLocationSelect(pincode);
            } else {
              alert(
                "Could not determine pincode for this location. Please enter manually."
              );
            }
          } catch (error) {
            console.error("Error getting location:", error);
            alert("Error determining your location. Please enter manually.");
          } finally {
            setIsDetectingLocation(false);
          }
        },
        (error) => {
          console.error("Error getting location:", error);
          alert("Could not detect your location. Please enter manually.");
          setIsDetectingLocation(false);
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
      setIsDetectingLocation(false);
    }
  };

  return (
    <>
      {/* Main Navigation */}
      <div className="flex items-center justify-center h-20 px-4 lg:px-8 bg-white/90 backdrop-blur-md border-b border-gray-200 fixed left-0 right-0 z-50 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center">
            <div
              className="h-16 w-auto cursor-pointer"
              onClick={() => router.push("/")}
            >
              <img
                src="/logo.png"
                alt="egodeals logo"
                className="h-16 object-contain"
              />
            </div>
          </div>

          <div className="hidden md:flex gap-3 items-center">
            {/* Location dropdown - made prominent */}
            <div className="relative location-dropdown-container">
              <button
                className={`flex items-center gap-1 px-4 py-2 rounded-lg border transition-all duration-200 ${
                  locationDropdownOpen
                    ? "border-teal-500 bg-neutral-50 text-neutral-700"
                    : "border-neutral-300  bg-neutral-50/50 hover:border-teal-400 hover:bg-teal-50"
                }`}
                onClick={toggleLocationDropdown}
              >
                <MapPin className="h-4 w-4 cursor-pointer text-teal-600" />
                <span className="text-sm font-semibold cursor-pointer text-neutral-700">
                  {currentLocation}
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 cursor-pointer text-neutral-600 ${
                    locationDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {locationDropdownOpen && (
                <div className="absolute left-0 mt-2 w-64 bg-white rounded-xl shadow-lg py-3 z-50 border border-gray-200">
                  <div className="px-4 py-2 text-sm font-medium text-teal-800">
                    Your Location
                  </div>
                  <button
                    onClick={detectLocation}
                    disabled={isDetectingLocation}
                    className={`block px-4 py-2 text-sm w-full text-left ${
                      isDetectingLocation
                        ? "text-gray-400 cursor-not-allowed"
                        : "text-gray-700 hover:bg-teal-50 hover:text-teal-700"
                    }`}
                  >
                    {isDetectingLocation
                      ? "Detecting..."
                      : "Detect my location"}
                  </button>
                  <form
                    onSubmit={handleManualPincodeSubmit}
                    className="px-4 pr-6 py-2"
                  >
                    <div className="flex">
                      <input
                        type="text"
                        placeholder="Enter pincode"
                        className="flex-1 border border-neutral-200 rounded-l-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-teal-500"
                        value={manualPincode}
                        onChange={(e) => setManualPincode(e.target.value)}
                      />
                      <button
                        type="submit"
                        className="bg-teal-600 text-white px-3 py-1.5 rounded-r-md text-sm hover:bg-teal-700 transition-colors duration-200"
                      >
                        Go
                      </button>
                    </div>
                  </form>
                  <div className="border-t border-gray-200 mt-2 pt-2">
                    <div className="px-4 py-1 text-sm font-medium text-teal-800">
                      Popular Locations
                    </div>
                    {["110001", "400001", "560001", "700001"].map((pincode) => (
                      <button
                        key={pincode}
                        onClick={() => handleLocationSelect(pincode)}
                        className="block px-4 py-1.5 text-sm text-gray-700 hover:bg-teal-50 hover:text-teal-700 w-full text-left"
                      >
                        {pincode}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {navItems.map((item) => (
              <div
                key={item}
                className="flex items-center cursor-pointer relative"
                onClick={() => handleClick(item)}
              >
                <span
                  className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 flex items-center ${
                    activeItem === item
                      ? "text-teal-700 bg-gray-100"
                      : "text-gray-700 hover:text-teal-700 hover:bg-gray-50"
                  }`}
                >
                  {getNavIcon(item)}
                  {item}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {/* Search Button */}
            <button
              className="p-2 rounded-lg hover:bg-gray-50 transition-all duration-200 cursor-pointer"
              onClick={() => setSearchPopupOpen(true)}
              title="Search"
            >
              <Search className="h-5 w-5 text-gray-700 hover:text-teal-700" />
            </button>

            {isLoggedIn ? (
              <div className="relative profile-dropdown-container">
                <button
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    profileDropdownOpen
                      ? "bg-gray-100 text-teal-700"
                      : "hover:bg-gray-50"
                  }`}
                  onClick={toggleProfileDropdown}
                >
                  <User
                    className={`h-5 w-5 ${
                      profileDropdownOpen ? "text-teal-700" : "text-gray-700"
                    } cursor-pointer`}
                  />
                </button>
                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg py-2 z-50 border border-gray-200">
                    <button
                      onClick={() => {
                        router.push("/profile");
                        setProfileDropdownOpen(false);
                      }}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-teal-50 hover:text-teal-700 w-full text-left cursor-pointer"
                    >
                      My Profile
                    </button>
                    <hr className="my-2 border-gray-200" />
                    <button
                      onClick={() => {
                        if (
                          window.confirm("Are you sure you want to logout?")
                        ) {
                          handleLogout();
                        }
                        setProfileDropdownOpen(false);
                      }}
                      className="block px-4 py-2 text-sm text-red-600 hover:bg-red-50 hover:text-red-700 w-full text-left cursor-pointer font-medium"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                className="hidden md:block text-teal-700 font-medium hover:text-teal-800 cursor-pointer transition-colors duration-200 px-3 py-2 rounded-lg hover:bg-gray-50"
                onClick={() => router.push("/login")}
              >
                Login
              </button>
            )}
            <button
              className="hidden md:flex bg-teal-700 hover:bg-teal-800 text-white px-4 py-2.5 rounded-lg items-center cursor-pointer shadow-sm hover:shadow transition-all duration-200"
              onClick={() =>
                router.push(isLoggedIn ? "/create-listing" : "/login")
              }
            >
              <Edit className="h-4 w-4 mr-2" />
              List your business
            </button>

            <button
              className="md:hidden text-gray-700 hover:text-teal-700 transition-colors duration-200 p-2 rounded-lg hover:bg-gray-50"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          className={`fixed left-0 right-0 bg-white/90 backdrop-blur-md shadow-lg z-40 md:hidden border-b border-gray-200 transition-all duration-300 ${
            isScrolled ? "top-20" : "top-28"
          }`}
        >
          <div className="flex flex-col px-6 py-4 space-y-4">
            {/* Mobile location selector */}
            <div className="pb-4 border-b border-gray-200">
              <div className="flex items-center gap-2 text-teal-800">
                <MapPin className="h-4 w-4" />
                <span className="font-medium">Location: {currentLocation}</span>
              </div>
              <div className="mt-3 flex flex-col gap-2">
                <button
                  onClick={detectLocation}
                  disabled={isDetectingLocation}
                  className={`text-sm w-full text-left flex items-center gap-1.5 ${
                    isDetectingLocation
                      ? "text-gray-400 cursor-not-allowed"
                      : "text-teal-700 hover:text-teal-800"
                  }`}
                >
                  <Search className="h-3.5 w-3.5" />
                  {isDetectingLocation
                    ? "Detecting location..."
                    : "Detect my location"}
                </button>
                <form
                  onSubmit={handleManualPincodeSubmit}
                  className="flex mt-1"
                >
                  <input
                    type="text"
                    placeholder="Enter pincode"
                    className="flex-1 border border-teal-200 rounded-l-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-teal-500"
                    value={manualPincode}
                    onChange={(e) => setManualPincode(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="bg-teal-600 text-white px-3 py-2 rounded-r-md text-sm hover:bg-teal-700 transition-colors duration-200"
                  >
                    Go
                  </button>
                </form>
              </div>
            </div>

            {navItems.map((item) => (
              <div
                key={item}
                className="py-3 border-b border-gray-200 last:border-b-0"
                onClick={() => handleClick(item)}
              >
                <span
                  className={`${
                    activeItem === item ? "text-teal-700" : "text-gray-700"
                  } font-medium text-lg transition-colors duration-200 flex items-center`}
                >
                  {getNavIcon(item)}
                  {item}
                </span>
              </div>
            ))}
            <div className="pt-4 space-y-3">
              {isLoggedIn ? (
                <>
                  <button
                    className="w-full text-teal-700 font-medium hover:text-teal-800 py-2 transition-colors duration-200"
                    onClick={() => {
                      router.push("/profile");
                      setMobileMenuOpen(false);
                    }}
                  >
                    Profile
                  </button>
                  <hr className="my-2 border-gray-200" />
                  <button
                    className="w-full text-red-600 font-medium hover:text-red-700 py-2 transition-colors duration-200"
                    onClick={() => {
                      if (window.confirm("Are you sure you want to logout?")) {
                        handleLogout();
                      }
                      setMobileMenuOpen(false);
                    }}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <button
                  className="w-full text-teal-700 font-medium hover:text-teal-800 py-2 transition-colors duration-200"
                  onClick={() => {
                    router.push("/login");
                    setMobileMenuOpen(false);
                  }}
                >
                  Login
                </button>
              )}
              <button
                className="w-full bg-teal-700 hover:bg-teal-800 text-white px-5 py-3 rounded-lg flex items-center justify-center cursor-pointer shadow-sm hover:shadow transition-all duration-200 mt-2"
                onClick={() => {
                  router.push("/create-listing");
                  setMobileMenuOpen(false);
                }}
              >
                <Edit className="h-4 w-4 mr-2" />
                List your business
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Search Popup Modal */}
      {searchPopupOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center pt-16"
          onClick={() => setSearchPopupOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl mx-4 animate-in slide-in-from-top-4 duration-300 border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center">
                  <Search className="h-5 w-5 text-teal-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Quick Search
                  </h2>
                  <p className="text-sm text-gray-500">
                    Find businesses and services instantly
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSearchPopupOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer group"
              >
                <X className="h-5 w-5 text-gray-400 group-hover:text-gray-600" />
              </button>
            </div>

            {/* Search Input */}
            <div className="p-6">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  id="search-popup-input"
                  type="text"
                  placeholder="Search for businesses, services, or products..."
                  className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-lg transition-all duration-200"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const searchTerm = e.target.value.trim();
                      if (searchTerm) {
                        router.push(
                          `/businesses?search=${encodeURIComponent(searchTerm)}`
                        );
                        setSearchPopupOpen(false);
                      }
                    }
                    if (e.key === "Escape") {
                      setSearchPopupOpen(false);
                    }
                  }}
                  autoFocus
                />
              </div>

              {/* Quick Search Suggestions */}
              <div className="mt-6">
                <p className="text-sm font-medium text-gray-700 mb-3">
                  Popular searches
                </p>
                {categoriesError ? (
                  <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="font-medium">Error: {categoriesError}</p>
                    <p className="text-xs mt-1 text-red-500">
                      Please check your connection and try again
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {popularCategories.map((term) => (
                      <button
                        key={term}
                        onClick={() => {
                          router.push(
                            `/businesses?search=${encodeURIComponent(term)}`
                          );
                          setSearchPopupOpen(false);
                        }}
                        className="px-4 py-2 bg-gray-100 hover:bg-teal-100 hover:text-teal-700 rounded-lg text-sm font-medium transition-colors cursor-pointer border border-transparent hover:border-teal-200"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="hidden md:flex items-center justify-between px-6 py-4 bg-gray-50 rounded-b-2xl">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span className="px-2 py-1 bg-white rounded border">
                  {typeof navigator !== "undefined" &&
                  navigator.platform.indexOf("Mac") > -1
                    ? "⌘"
                    : "Ctrl"}
                </span>
                <span>+</span>
                <span className="px-2 py-1 bg-white rounded border">K</span>
                <span>to search</span>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setSearchPopupOpen(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors cursor-pointer text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    const input = document.querySelector("#search-popup-input");
                    const searchTerm = input?.value.trim();
                    if (searchTerm) {
                      router.push(
                        `/businesses?search=${encodeURIComponent(searchTerm)}`
                      );
                      setSearchPopupOpen(false);
                    }
                  }}
                  className="px-6 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors cursor-pointer text-sm font-medium"
                >
                  Search
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

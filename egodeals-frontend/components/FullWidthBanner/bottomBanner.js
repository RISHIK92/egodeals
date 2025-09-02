"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { BannerSkeleton } from "./BannerSkeleton";

export default function BottomBanner({ staticImage }) {
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [banners, setBanners] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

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

  // Handle banner click
  const handleBannerClick = (banner) => {
    if (banner?.ListingUrl) {
      // Check if it's an external URL
      if (
        banner.ListingUrl.startsWith("http://") ||
        banner.ListingUrl.startsWith("https://")
      ) {
        window.open(banner.ListingUrl, "_blank");
      } else {
        // Internal route
        router.push(banner.ListingUrl);
      }
    }
  };

  useEffect(() => {
    const userLocation =
      typeof window !== "undefined"
        ? localStorage.getItem("userLocation")
        : null;

    // Fetch banners from API with pincode if available
    const fetchBanners = async () => {
      try {
        const url = userLocation
          ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/bottom-banners?location=${userLocation}`
          : `${process.env.NEXT_PUBLIC_BACKEND_URL}/hero-banners`;

        const response = await fetch(url);
        const data = await response.json();
        setBanners(data);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching banners:", error);
        setIsLoading(false);
      }
    };

    fetchBanners();
  }, []);

  useEffect(() => {
    if (banners.length > 1) {
      const interval = setInterval(() => {
        setCurrentBannerIndex((prevIndex) =>
          prevIndex === banners.length - 1 ? 0 : prevIndex + 1
        );
      }, 4000); // Change every 4 seconds

      return () => clearInterval(interval);
    }
  }, [banners]);

  if (staticImage) {
    return (
      <div className="w-full overflow-hidden">
        <div className="w-full h-full flex items-center justify-center">
          <img
            src={staticImage}
            alt="Promotional Banner"
            className="w-full h-auto max-h-[500px] object-contain"
          />
        </div>
      </div>
    );
  }

  // Show skeleton while loading
  if (isLoading) {
    return <BannerSkeleton />;
  }

  if (banners.length === 0) {
    return (
      <div className="w-full py-16 bg-neutral-50">
        <div className="max-w-6xl mx-auto px-6">
          <div
            className="bg-white rounded-2xl p-12 text-center shadow-lg border border-teal-100 cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02] group relative overflow-hidden"
            onClick={() => router.push("/create-listing")}
          >
            {/* Icon */}
            <div className="mb-6 flex justify-center">
              <img
                src="/spot.png"
                alt="Your spot"
                className="w-16 h-16 opacity-80 group-hover:opacity-100 transition-opacity duration-300"
              />
            </div>

            {/* Content */}
            <h2 className="text-3xl font-bold text-gray-800 mb-4 group-hover:text-teal-700 transition-colors">
              This could be your spot.
            </h2>
            <p className="text-lg text-gray-600 mb-6 group-hover:text-gray-700 transition-colors max-w-2xl mx-auto">
              Reach thousands of potential customers with your premium listing.
              Stand out from the competition and grow your business.
            </p>

            {/* CTA Button */}
            <div className="inline-flex items-center gap-2 bg-teal-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-teal-700 transition-colors">
              <span>Get Started Today</span>
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentBanner = banners[currentBannerIndex];
  const youtubeVideoId = getYouTubeVideoId(currentBanner?.youtubeUrl);

  return (
    <div className="w-full overflow-hidden relative">
      {/* Banner Content */}
      <div
        className={`w-full h-full flex items-center justify-center bg-gray-100 ${
          currentBanner?.ListingUrl ? "cursor-pointer" : ""
        }`}
        onClick={() => handleBannerClick(currentBanner)}
      >
        {youtubeVideoId ? (
          // YouTube Video Embed
          <div
            className="w-full relative"
            style={{ paddingBottom: "33.34%", height: 0 }}
          >
            <iframe
              className="absolute top-0 left-0 w-full h-[500px]"
              src={getYouTubeEmbedUrl(youtubeVideoId)}
              title={currentBanner?.title || "YouTube video"}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          // Regular Image
          <img
            src={currentBanner?.Image || currentBanner?.imageUrl || "abc.png"}
            alt={currentBanner?.title || "Promotional Banner"}
            className="w-full h-auto max-h-[500px] object-contain"
          />
        )}
      </div>

      {/* Click indicator for banners with ListingUrl */}
      {currentBanner?.ListingUrl && !youtubeVideoId && (
        <div className="absolute top-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm pointer-events-none">
          Click to view
        </div>
      )}

      {/* Navigation Dots */}
      {banners.length > 1 && (
        <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-2">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={(e) => {
                e.stopPropagation(); // Prevent banner click when clicking dots
                setCurrentBannerIndex(index);
              }}
              className={`w-3 h-3 rounded-full transition-colors ${
                index === currentBannerIndex
                  ? "bg-white"
                  : "bg-white/50 hover:bg-white/70"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

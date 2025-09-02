import Navbar from "@/components/Navbar/navbar";
import HeroSection from "@/components/HeroSection/heroSection";
import Image from "next/image";
import CategorySection from "@/components/CategorySection/categorySection";
import FullWidthBanner from "@/components/FullWidthBanner/fullWidthBanner";
import AdminFullWidthBanner from "@/components/AdminBanner/adminFullWidthBanner";
import PopupBannerModal from "@/components/AdminBanner/PopupBanner";
import MiddleBanner from "@/components/FullWidthBanner/middleBanner";
import OfferZoneSection from "@/components/CategorySection/offerZone";
import ConditionalBottomSection from "@/components/Layout/ConditionalBottomSection";

export default function Home() {
  return (
    <div>
      {/* Hero Section */}
      <HeroSection />

      {/* Category Section */}
      <CategorySection />

      {/* Middle Banner */}
      <MiddleBanner />

      {/* Offer Zone - will return null if no offers */}
      <OfferZoneSection />

      {/* Conditional Bottom Section - order changes based on offers */}
      <ConditionalBottomSection />

      {/* Popup Banner Modal */}
      <PopupBannerModal />
    </div>
  );
}

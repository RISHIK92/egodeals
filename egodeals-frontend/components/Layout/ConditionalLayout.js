"use client";

import { useState, useEffect } from "react";
import OfferZoneSection from "@/components/CategorySection/offerZone";
import BottomBanner from "@/components/FullWidthBanner/bottomBanner";
import RandomListingsSection from "@/components/CategorySection/randomSection";

export default function ConditionalLayout() {
  const [hasOffers, setHasOffers] = useState(null); // null = loading, true/false = loaded

  // Check if offers exist by making a quick API call
  useEffect(() => {
    const checkOffers = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/offers`
        );
        if (response.ok) {
          const data = await response.json();
          setHasOffers(data && data.length > 0);
        } else {
          setHasOffers(false);
        }
      } catch (error) {
        console.error("Error checking offers:", error);
        setHasOffers(false);
      }
    };

    checkOffers();
  }, []);

  if (hasOffers === null) {
    // Still loading, show the default layout
    return (
      <>
        <OfferZoneSection />
        <BottomBanner />
        <RandomListingsSection />
      </>
    );
  }

  if (hasOffers) {
    // Offers exist: OfferZone -> BottomBanner -> RandomSection
    return (
      <>
        <OfferZoneSection />
        <BottomBanner />
        <RandomListingsSection />
      </>
    );
  } else {
    // No offers: RandomSection -> BottomBanner (OfferZone is completely hidden)
    return (
      <>
        <RandomListingsSection />
        <BottomBanner />
      </>
    );
  }
}

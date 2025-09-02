"use client";

import { useState, useEffect } from "react";
import BottomBanner from "@/components/FullWidthBanner/bottomBanner";
import RandomListingsSection from "@/components/CategorySection/randomSection";

export default function ConditionalBottomSection() {
  const [hasOffers, setHasOffers] = useState(false); // Default to false, will be updated by context

  // Listen for offers state from OfferZone component
  useEffect(() => {
    const handleOffersUpdate = (event) => {
      setHasOffers(event.detail.hasOffers);
    };

    window.addEventListener("offers-updated", handleOffersUpdate);

    return () => {
      window.removeEventListener("offers-updated", handleOffersUpdate);
    };
  }, []);

  if (hasOffers) {
    // Offers exist: BottomBanner -> RandomSection
    return (
      <>
        <BottomBanner />
        <RandomListingsSection />
      </>
    );
  } else {
    // No offers: RandomSection -> BottomBanner
    return (
      <>
        <RandomListingsSection />
        <BottomBanner />
      </>
    );
  }
}

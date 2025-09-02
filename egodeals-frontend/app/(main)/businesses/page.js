"use client";
import { Suspense } from "react";
import ProffesionalListing from "./proffesionalListing_new";
import MiddleBanner from "@/components/FullWidthBanner/middleBanner";
import CategoryBanner from "@/components/FullWidthBanner/categoryBanner";
import LoadingSpinner from "@/components/ui/loading";

export default function BusinessesWrapper() {
  return (
    <>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <LoadingSpinner size="lg" />
              <p className="mt-4 text-gray-600">Loading businesses...</p>
            </div>
          </div>
        }
      >
        <CategoryBanner />
        <ProffesionalListing />
      </Suspense>
    </>
  );
}

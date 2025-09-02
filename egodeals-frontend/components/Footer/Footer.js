"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MapPin, ArrowUpRight, Sparkles } from "lucide-react";

export default function Footer() {
  const router = useRouter();
  const [pages, setPages] = useState([]);
  const [topCategories, setTopCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch pages
        const pagesResponse = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/pages`
        );
        const pagesData = await pagesResponse.json();
        setPages(pagesData);

        // Fetch categories with listing counts
        const categoriesResponse = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/home-categories`
        );
        const categoriesData = await categoriesResponse.json();

        // Sort by listing count and get top 5
        const sortedCategories = categoriesData
          .sort((a, b) => (b._count?.listings || 0) - (a._count?.listings || 0))
          .slice(0, 5);

        setTopCategories(sortedCategories);
      } catch (error) {
        console.error("Failed to fetch footer data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <footer className="w-full bg-gray-50">
      {/* Top border */}
      <div className="h-1 bg-teal-600"></div>

      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 py-12">
          {/* Brand Section */}
          <div className="flex flex-col space-y-6">
            <div
              className="h-16 w-auto cursor-pointer group"
              onClick={() => router.push("/")}
            >
              <img
                src="https://res.cloudinary.com/df622sxkk/image/upload/v1748618480/thumb-816x460-logo-657d3fb8b6ed1_aqovvn.jpg"
                alt="egodeals logo"
                className="h-16 object-contain group-hover:scale-105 transition-transform duration-200"
              />
            </div>
            <p className="text-gray-600 text-sm leading-relaxed">
              Discover verified businesses and quality services in your area.
              Connect with professionals and find exactly what you need.
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Sparkles className="h-4 w-4 text-teal-500" />
              <span>Trusted by thousands of users</span>
            </div>
          </div>

          {/* Top Categories Section */}
          <div>
            <h3 className="font-semibold text-lg mb-6 text-gray-800">
              Popular Categories
            </h3>
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-gradient-to-r from-teal-200 to-teal-300 rounded animate-pulse"></div>
                    <div
                      className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded flex-1 animate-pulse"
                      style={{ animationDelay: `${i * 100}ms` }}
                    ></div>
                  </div>
                ))}
              </div>
            ) : (
              <ul className="space-y-3">
                {topCategories.map((category) => (
                  <li key={category.id}>
                    <a
                      href={`/businesses?category=${encodeURIComponent(
                        category.name
                      )}`}
                      className="group flex items-center text-gray-600 hover:text-teal-700 transition-all duration-200 py-2 px-3 rounded-lg hover:bg-gray-100"
                    >
                      <span className="group-hover:translate-x-1 transition-transform duration-200">
                        {category.name}
                      </span>
                      <ArrowUpRight className="h-3 w-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Quick Links Section */}
          <div>
            <h3 className="font-semibold text-lg mb-6 text-gray-800">
              Quick Links
            </h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="/profile"
                  className="group flex items-center text-gray-600 hover:text-teal-700 transition-all duration-200 py-2 px-3 rounded-lg hover:bg-gray-100"
                >
                  <span className="group-hover:translate-x-1 transition-transform duration-200">
                    My Account
                  </span>
                </a>
              </li>
              <li>
                <a
                  href="/create-listing"
                  className="group flex items-center text-gray-600 hover:text-teal-700 transition-all duration-200 py-2 px-3 rounded-lg hover:bg-gray-100"
                >
                  <span className="group-hover:translate-x-1 transition-transform duration-200">
                    Post Free Ad
                  </span>
                </a>
              </li>
              <li>
                <a
                  href="/businesses"
                  className="group flex items-center text-gray-600 hover:text-teal-700 transition-all duration-200 py-2 px-3 rounded-lg hover:bg-gray-100"
                >
                  <span className="group-hover:translate-x-1 transition-transform duration-200">
                    Browse Businesses
                  </span>
                </a>
              </li>
              <li>
                <a
                  href="/pricing"
                  className="group flex items-center text-gray-600 hover:text-teal-700 transition-all duration-200 py-2 px-3 rounded-lg hover:bg-gray-100"
                >
                  <span className="group-hover:translate-x-1 transition-transform duration-200">
                    Pricing Plans
                  </span>
                </a>
              </li>
            </ul>
          </div>

          {/* Pages & Support Section */}
          <div>
            <h3 className="font-semibold text-lg mb-6 text-gray-800">
              Support & Info
            </h3>
            <ul className="space-y-3">
              {pages.slice(0, 4).map((page) => (
                <li key={page.id}>
                  <a
                    href={`/${page.slug}`}
                    className="group flex items-center text-gray-600 hover:text-teal-700 transition-all duration-200 py-2 px-3 rounded-lg hover:bg-gray-100"
                  >
                    <span className="group-hover:translate-x-1 transition-transform duration-200">
                      {page.title}
                    </span>
                  </a>
                </li>
              ))}
              {pages.length === 0 && !isLoading && (
                <li className="text-gray-500 text-sm">No pages available</li>
              )}
            </ul>

            {/* Contact Info */}
            <div className="mt-6 p-4 bg-white rounded-lg border border-gray-200">
              <h4 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-teal-500" />
                Find Us
              </h4>
              <p className="text-sm text-gray-600">
                Connecting businesses across all locations
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom copyright bar */}
      <div className="bg-teal-800 text-white py-6">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-4">
            <p className="text-sm text-center lg:text-left">
              ©2025 egodeals. All rights reserved. Website Developed by{" "}
              <span className="font-semibold text-teal-200">
                AJS Innovations
              </span>
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4 text-sm">
              <a
                href="/privacy-policy"
                className="hover:text-teal-200 transition-colors px-3 py-1 rounded hover:bg-teal-700"
              >
                Privacy Policy
              </a>
              <span className="text-teal-300 hidden sm:block">•</span>
              <a
                href="/terms-of-service"
                className="hover:text-teal-200 transition-colors px-3 py-1 rounded hover:bg-teal-700"
              >
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

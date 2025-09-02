"use client";

import { useState, useEffect } from "react";
import * as LucideIcons from "lucide-react";
import LoadingSpinner from "../ui/loading";

export default function CategorySection() {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Color mapping configuration
  const colorClasses = {
    blue: {
      bg: "bg-blue-50",
      text: "text-blue-500",
      border: "border-blue-200",
    },
    amber: {
      bg: "bg-amber-50",
      text: "text-amber-500",
      border: "border-amber-200",
    },
    green: {
      bg: "bg-green-50",
      text: "text-green-500",
      border: "border-green-200",
    },
    red: { bg: "bg-red-50", text: "text-red-500", border: "border-red-200" },
    purple: {
      bg: "bg-purple-50",
      text: "text-purple-500",
      border: "border-purple-200",
    },
    emerald: {
      bg: "bg-emerald-50",
      text: "text-emerald-500",
      border: "border-emerald-200",
    },
    sky: { bg: "bg-sky-50", text: "text-sky-500", border: "border-sky-200" },
    orange: {
      bg: "bg-orange-50",
      text: "text-orange-500",
      border: "border-orange-200",
    },
    indigo: {
      bg: "bg-indigo-50",
      text: "text-indigo-500",
      border: "border-indigo-200",
    },
    cyan: {
      bg: "bg-cyan-50",
      text: "text-cyan-500",
      border: "border-cyan-200",
    },
    rose: {
      bg: "bg-rose-50",
      text: "text-rose-500",
      border: "border-rose-200",
    },
    yellow: {
      bg: "bg-yellow-50",
      text: "text-yellow-500",
      border: "border-yellow-200",
    },
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/home-categories`
        );
        if (!response.ok) {
          throw new Error("Failed to fetch categories");
        }
        const data = await response.json();
        setCategories(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Function to get the appropriate icon component
  const getIconComponent = (iconName) => {
    if (!iconName) return LucideIcons.Briefcase;

    const formattedName = iconName
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join("");

    return LucideIcons[formattedName] || LucideIcons.BriefcaseBusiness;
  };

  if (loading) {
    return (
      <div className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Browse Categories
            </h2>
            <LoadingSpinner size="lg" className="mx-auto mb-4" />
            <p className="text-gray-600">Loading categories...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Popular <span className="text-teal-600">Categories</span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Explore various categories to find what you're looking for
            </p>
          </div>

          {/* Fallback categories when API fails */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[
              { name: "Restaurants", icon: "utensils", color: "teal" },
              { name: "Shopping", icon: "shopping-bag", color: "blue" },
              { name: "Services", icon: "briefcase", color: "purple" },
              { name: "Healthcare", icon: "heart", color: "red" },
              { name: "Education", icon: "graduation-cap", color: "amber" },
              { name: "Entertainment", icon: "film", color: "rose" },
            ].map((category, index) => {
              const IconComponent = getIconComponent(category.icon);
              const colorConfig =
                colorConfigs[category.color] || colorConfigs.teal;

              return (
                <div
                  key={index}
                  className={`group cursor-pointer transition-all duration-300 hover:scale-105 ${colorConfig.bg} ${colorConfig.border} border rounded-xl p-4 text-center hover:shadow-lg`}
                >
                  <div
                    className={`${colorConfig.text} mb-2 flex justify-center`}
                  >
                    <IconComponent size={32} />
                  </div>
                  <p className="text-gray-700 text-sm font-medium">
                    {category.name}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Categories Heading */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Browse Categories
          </h2>
          <p className="text-gray-600 text-lg">
            Find exactly what you're looking for
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {categories.map((category, index) => {
            const IconComponent = getIconComponent(category.iconName);
            const colorClass =
              colorClasses[category.color] || colorClasses.blue;

            return (
              <a
                key={category.id}
                href={`/businesses?category=${category.name}`}
                className="group"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <div
                  className={`bg-white rounded-xl border border-neutral-200 hover:shadow-md transition-all duration-200 p-4 flex flex-col items-center text-center ${
                    hoveredIndex === index ? "transform -translate-y-1" : ""
                  }`}
                >
                  <div
                    className={`${colorClass.bg} ${
                      colorClass.text
                    } rounded-full p-3 mb-3 transition-transform duration-200 ${
                      hoveredIndex === index ? "scale-105" : ""
                    }`}
                  >
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <h3 className="font-medium text-gray-900 text-sm mb-1">
                    {category.name}
                  </h3>
                  <span className="text-xs text-gray-500">
                    {category._count?.listings} listings
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}

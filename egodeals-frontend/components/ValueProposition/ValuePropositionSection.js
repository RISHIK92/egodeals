"use client";
import { Shield, Users, TrendingUp, Star, Clock, MapPin } from "lucide-react";

export default function ValuePropositionSection() {
  const stats = [
    { number: "10,000+", label: "Verified Businesses", icon: Shield },
    { number: "50,000+", label: "Happy Customers", icon: Users },
    { number: "3X", label: "More Leads Generated", icon: TrendingUp },
    { number: "4.8★", label: "Average Rating", icon: Star }
  ];

  const benefits = [
    {
      icon: Shield,
      title: "100% Verified Businesses",
      description: "Every business is verified for authenticity and quality"
    },
    {
      icon: Clock,
      title: "Instant Connect",
      description: "Get direct contact with businesses in minutes"
    },
    {
      icon: MapPin,
      title: "Local First",
      description: "Find the best businesses in your neighborhood"
    },
    {
      icon: Star,
      title: "Genuine Reviews",
      description: "Real reviews from verified customers only"
    }
  ];

  return (
    <div className="bg-white py-12 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Stats Section */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-teal-100 rounded-full mb-3">
                  <Icon className="h-6 w-6 text-teal-600" />
                </div>
                <div className="text-2xl lg:text-3xl font-bold text-gray-900 mb-1">
                  {stat.number}
                </div>
                <div className="text-sm text-gray-600 font-medium">
                  {stat.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* Benefits Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <div key={index} className="text-center lg:text-left">
                <div className="inline-flex items-center justify-center w-10 h-10 bg-teal-100 rounded-lg mb-4 lg:mb-3">
                  <Icon className="h-5 w-5 text-teal-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2 text-sm">
                  {benefit.title}
                </h3>
                <p className="text-gray-600 text-sm">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Trust Indicators */}
        <div className="mt-12 text-center">
          <p className="text-sm text-gray-500 mb-4">
            Trusted by businesses and customers across India
          </p>
          <div className="flex flex-wrap justify-center items-center gap-6 opacity-60">
            {/* Placeholder for company logos or certifications */}
            <div className="text-xs text-gray-400 px-4 py-2 border border-gray-200 rounded">
              ISO Certified
            </div>
            <div className="text-xs text-gray-400 px-4 py-2 border border-gray-200 rounded">
              MSME Verified
            </div>
            <div className="text-xs text-gray-400 px-4 py-2 border border-gray-200 rounded">
              Security Verified
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

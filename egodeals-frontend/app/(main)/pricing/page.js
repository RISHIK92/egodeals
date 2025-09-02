"use client";
import Navbar from "@/components/Navbar/navbar";
import LoadingSpinner from "@/components/ui/loading";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const PricingSection = () => {
  const [pricingPlans, setPricingPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const fetchPricingPlans = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/subscription-plans`
        );
        if (!response.ok) {
          throw new Error("Failed to fetch pricing plans");
        }
        const data = await response.json();
        setPricingPlans(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "An unknown error occurred"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPricingPlans();
  }, []);

  if (loading) {
    return (
      <div className="py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 text-center">
        <LoadingSpinner size="xl" className="mx-auto mb-4" />
        <p className="text-gray-600">Loading pricing plans...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 text-center text-red-500">
        Error: {error}
      </div>
    );
  }

  const transformedPlans = pricingPlans.map((plan) => ({
    name: plan.name,
    price: `₹ ${plan.price}`,
    duration: "/ listing",
    features: [
      plan.promotionDays > 0
        ? `${plan.promotionDays} days of promotion`
        : "Basic listing visibility",
      `Keep online for ${plan.durationDays} days`,
      plan.tierType === "FREE"
        ? "Up to 5 images allowed"
        : plan.tierType === "PREMIUM"
        ? "Up to 10 images allowed"
        : "Up to 15 images allowed",
      plan.tierType !== "FREE"
        ? "Featured on the homepage"
        : "Standard search results",
      plan.tierType !== "FREE" ? "Featured in the category" : "",
    ].filter(Boolean),
    featured: plan.tierType === "PREMIUM",
    cta:
      plan.tierType === "FREE"
        ? "Get Started"
        : plan.tierType === "PREMIUM"
        ? "Upgrade Now"
        : "Get Premium+",
  }));

  return (
    <>
      {/* <Navbar /> */}
      <div className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Simple, Transparent <span className="text-teal-600">Pricing</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Choose the perfect plan to boost your business visibility and
              connect with more customers. No hidden fees, no surprises.
            </p>
            <div className="inline-flex items-center gap-2 bg-teal-50 text-teal-700 px-4 py-2 rounded-full border border-teal-200">
              <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
              <span className="text-sm font-medium">
                30-day money-back guarantee
              </span>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {transformedPlans.map((plan, index) => (
              <div
                key={index}
                className={`bg-white rounded-2xl shadow-xl overflow-hidden border-2 transition-all duration-300 hover:scale-105 ${
                  plan.featured
                    ? "border-teal-500 ring-4 ring-teal-200 transform scale-105"
                    : "border-gray-200 hover:border-teal-300"
                }`}
              >
                {plan.featured && (
                  <div className="bg-gradient-to-r from-teal-500 to-teal-600 text-white text-center py-2">
                    <span className="font-semibold text-sm">Most Popular</span>
                  </div>
                )}

                <div className="p-8">
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {plan.name}
                    </h3>
                    <div className="flex items-baseline justify-center">
                      <span className="text-4xl font-bold text-gray-900">
                        {plan.price}
                      </span>
                      <span className="text-gray-500 ml-1">
                        {plan.duration}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-4 mb-8">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start">
                        <Check className="h-5 w-5 text-teal-500 mt-0.5 mr-3 flex-shrink-0" />
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                      plan.featured
                        ? "bg-teal-600 hover:bg-teal-700 text-white focus:ring-teal-500"
                        : "bg-gray-100 hover:bg-gray-200 text-gray-900 focus:ring-gray-500"
                    }`}
                    onClick={() => router.push("/create-listing")}
                  >
                    {plan.cta}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Features Comparison */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-16">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">
              What's Included in Each Plan
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-4 px-4 font-semibold text-gray-900">
                      Features
                    </th>
                    {transformedPlans.map((plan, index) => (
                      <th
                        key={index}
                        className="text-center py-4 px-4 font-semibold text-gray-900"
                      >
                        {plan.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {[
                    "Basic listing visibility",
                    "Homepage featuring",
                    "Category featuring",
                    "Priority support",
                  ].map((feature, featureIndex) => (
                    <tr key={featureIndex}>
                      <td className="py-4 px-4 font-medium text-gray-900">
                        {feature}
                      </td>
                      {transformedPlans.map((plan, planIndex) => (
                        <td key={planIndex} className="py-4 px-4 text-center">
                          <Check
                            className={`h-5 w-5 mx-auto ${
                              (planIndex === 0 && featureIndex === 0) ||
                              planIndex > 0
                                ? "text-teal-500"
                                : "text-gray-300"
                            }`}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">
              Frequently Asked Questions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                {
                  question: "How quickly will my listing go live?",
                  answer:
                    "Your listing goes live immediately after payment confirmation and approval process completion.",
                },
                {
                  question: "Can I upgrade my plan later?",
                  answer:
                    "Yes! You can upgrade your plan at any time. The price difference will be prorated.",
                },
                {
                  question: "What happens after my listing expires?",
                  answer:
                    "Your listing will be moved to inactive status. You can renew it anytime to make it live again.",
                },
                {
                  question: "Do you offer refunds?",
                  answer:
                    "Yes, we offer a 30-day money-back guarantee if you're not satisfied with our service.",
                },
              ].map((faq, index) => (
                <div
                  key={index}
                  className="bg-white rounded-lg p-6 text-left shadow-md"
                >
                  <h3 className="font-semibold text-gray-900 mb-3">
                    {faq.question}
                  </h3>
                  <p className="text-gray-600">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PricingSection;

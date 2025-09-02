import { Inter } from "next/font/google";
import "./globals.css";
import { generateMetadata as generateSEOMetadata } from "@/lib/seo";

const inter = Inter({ subsets: ["latin"] });

export const metadata = generateSEOMetadata({
  title: "egodeals.com - Your ultimate marketplace for local businesses",
  description:
    "Discover the best local services and products on EgoDeals. Connect with trusted professionals, find great deals, and grow your business in your local community.",
  keywords: [
    "local services",
    "marketplace",
    "business directory",
    "classified ads",
    "professional services",
    "local deals",
    "India",
  ],
  url: "/",
});

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/logo.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#0d9488" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=5"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "egodeals.com",
              url: "https://egodeals.com",
              logo: "https://egodeals.com/logo.png",
              description:
                "Discover the best local services and products on EgoDeals.",
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "customer service",
                availableLanguage: ["English"],
              },
            }),
          }}
        />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  );
}

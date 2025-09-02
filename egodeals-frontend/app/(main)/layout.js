"use client";

import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { useEffect, useState } from "react";

import Navbar from "@/components/Navbar/navbar";
import Footer from "@/components/Footer/Footer";
import "../globals.css";

const inter = Inter({ subsets: ["latin"] });

export default function MainLayout({ children }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 32); // 32px is the height of top nav
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return null;
  }

  return (
    <div className={inter.className}>
      <Navbar />
      <main className="transition-all duration-300 pt-16">{children}</main>
      <Footer />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#363636",
            color: "#fff",
          },
          success: {
            duration: 3000,
            theme: {
              primary: "green",
              secondary: "black",
            },
          },
        }}
      />
    </div>
  );
}

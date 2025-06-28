// app/layout.tsx

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Poppins, Signika } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import AosInit from "./components/AosInit";
import ClientLayoutWrapper from "./components/ClientLayoutWrapper";
import SessionWrapper from "./components/SessionWrapper";
import '@/app/globals.css';

import { Toaster } from "react-hot-toast"; // ✅ Tambahkan ini

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const poppins = Poppins({ weight: ["400", "600"], subsets: ["latin"], variable: "--font-poppins" });
const signika = Signika({ weight: ["400", "600", "700"], subsets: ["latin"], variable: "--font-signika" });

export const metadata: Metadata = {
  title: "Melah's Portfolio",
  description: "Modern pink-themed personal portfolio of Janumelah",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={signika.variable}>
      <body
        className={`
          ${geistSans.variable}
          ${geistMono.variable}
          ${poppins.variable}
          ${signika.variable}
          antialiased 
          bg-gradient-to-br from-pink-50 to-pink-100
          text-pink-900
          font-sans
          tracking-wide
        `}
      >
        <SessionWrapper>
          <AosInit />
          <Navbar />
          <main className="min-h-screen">
            <ClientLayoutWrapper>{children}</ClientLayoutWrapper>
          </main>
          <footer className="text-center bg-rose-200 text-rose-700 text-sm py-6 border-t border-rose-200">
            © {new Date().getFullYear()}{" "}
            <span className="font-semibold">Janumelah</span>. All rights reserved.
          </footer>
          <Toaster position="top-right" reverseOrder={false} />
        </SessionWrapper>
      </body>
    </html>
  );
}

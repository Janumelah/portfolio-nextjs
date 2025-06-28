"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/article", label: "Article" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 w-full z-50 backdrop-blur-lg transition-all duration-300
        ${isScrolled ? "bg-rose-500/40 py-2 shadow-md" : "bg-rose-200/90 py-4"}
      `}
    >
      <div className="max-w-6xl mx-auto px-6 flex justify-between items-center">
        <h1
          className={`font-bold transition-all duration-300 ${
            isScrolled ? "text-xl" : "text-2xl"
          } text-rose-800 drop-shadow`}
        >
          JM
        </h1>
        <ul className="flex space-x-6">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`px-3 py-2 rounded-md font-medium transition-all duration-200 ${
                  pathname === link.href
                    ? "bg-rose-300 text-white"
                    : "text-white hover:bg-white/10"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

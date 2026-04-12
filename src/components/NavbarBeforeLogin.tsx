"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, BookOpen } from "lucide-react";

export default function NavbarBeforeLogin() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const pathname = usePathname(); // current route

  const toggleMenu = () => setIsOpen(!isOpen);

  const checkAuth = () => {
    const user = localStorage.getItem("loggedInUser");
    setIsLoggedIn(!!user);
  };

  useEffect(() => {
    checkAuth();
    window.addEventListener("authChanged", checkAuth);
    return () => window.removeEventListener("authChanged", checkAuth);
  }, []);

  if (isLoggedIn) return null;

  // all nav links including auth
  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Contact", href: "/contact" },
    { name: "About", href: "/about" },
    { name: "Register", href: "/register" },
    { name: "Login", href: "/login" },
  ];

  return (
    <nav className="fixed w-full z-50">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center 2xl:mt-4">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 md:w-6 md:h-6 lg:w-6 lg:h-6 xl:w-8 xl:h-8 2xl:w-8 2xl:h-8 text-blue-600" />
            <Link
              href="/"
              className="text-base sm:text-lg md:text-xl lg:text-2xl xl:text-3xl 2xl:text-[2rem] font-bold text-white"
            >
              E-Library
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-6 items-center 2xl:text-[1.4rem]">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`${
                  pathname === link.href
                    ? "text-blue-400 border-b-4 border-blue-800 font-bold" // active link
                    : "text-white"
                } hover:text-blue-600 hover:border-b-4 hover:border-blue-800 duration-300 transition-colors`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Mobile Button */}
          <div className="md:hidden text-white">
            <button onClick={toggleMenu} className="cursor-pointer">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden shadow-md transition-all duration-300 ${
          isOpen ? "max-h-screen" : "max-h-0 overflow-hidden"
        }`}
      >
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`block px-4 py-2 text-white ${
              pathname === link.href ? "text-blue-600 font-bold bg-blue-600" : "text-black"
            } hover:bg-blue-600`}
            onClick={() => setIsOpen(false)}
          >
            {link.name}
          </Link>
        ))}
      </div>
    </nav>
  );
}
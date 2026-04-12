"use client";

import { useState, useEffect, KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu,
  X,
  BookOpen,
  Search,
  Grid,
  BookCheck,
  Library,
  User,
  BarChart3,
} from "lucide-react";
import Sidebar from "./Sidebar";

export default function NavbarAfterLogin() {
  const [isOpen, setIsOpen] = useState(false); // Mobile menu
  const [search, setSearch] = useState("");
  const [showMobileSearch, setShowMobileSearch] = useState(false); // Mobile search mode
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

   const navLinks = [
    { name: "Dashboard", href: "/admin/dashboard", icon: <Grid className="w-5 h-5" /> },
    { name: "Books", href: "/books", icon: <BookOpen className="w-5 h-5" /> },
    { name: "Borrow Books", href: "/borrowbooks", icon: <Library className="w-5 h-5" /> },
    { name: "Return Books", href: "/returnbooks", icon: <BookCheck className="w-5 h-5" /> },
    { name: "Report", href: "/report", icon: <BarChart3 className="w-5 h-5" /> },
    { name: "Students", href: "/students", icon: <User className="w-5 h-5" /> },
  ];

  // Load user
  const loadUser = () => {
    try {
      const stored = localStorage.getItem("loggedInUser");
      setUser(stored ? JSON.parse(stored) : null);
    } catch {
      setUser(null);
    }
  };

  useEffect(() => {
    loadUser();
    window.addEventListener("authChanged", loadUser);
    return () => window.removeEventListener("authChanged", loadUser);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("loggedInUser");
    window.dispatchEvent(new Event("authChanged"));
    setIsOpen(false);
    router.push("/login");
  };

  // SEARCH FUNCTION
  const handleSearch = () => {
    if (!search.trim()) return;
    localStorage.setItem("searchQuery", search.trim());
    router.push("/books");
    setShowMobileSearch(false);
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSearch();
  };

  if (!user) return null;

  return (
    <>
      <nav className="bg-gray-800 text-white fixed w-full z-50 top-0 left-0 shadow-md">
        <div className="mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Logo + Menu */}
            {!showMobileSearch && (
              <div className="flex items-center gap-4">
                <div className="lg:hidden">
                  <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="p-2 hover:bg-gray-700 rounded cursor-pointer"
                  >
                    {isOpen ? <X /> : <Menu />}
                  </button>
                </div>

                <Link href="/" className="flex items-center gap-2">
                  <BookOpen className="text-blue-400" />
                  <span className="font-bold">E-Library</span>
                </Link>
              </div>
            )}

            {/* DESKTOP SEARCH */}
            {!showMobileSearch && (
              <div className="hidden lg:flex items-center bg-gray-700 rounded px-2 py-1">
                <input
                  type="text"
                  placeholder="Search books..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={handleKeyPress} // Enter key support
                  className="bg-transparent outline-none px-2 text-sm"
                />
                <button onClick={handleSearch}>
                  <Search className="w-4 h-4 cursor-pointer" />
                </button>
              </div>
            )}

            {/* MOBILE SEARCH ICON */}
            {!showMobileSearch && (
              <div className="lg:hidden flex items-center">
                <button
                  onClick={() => setShowMobileSearch(true)}
                  className="p-2 hover:bg-gray-700 rounded"
                >
                  <Search />
                </button>
              </div>
            )}

            {/* MOBILE SEARCH INPUT */}
            {showMobileSearch && (
              <div className="flex w-full lg:hidden items-center bg-gray-700 rounded px-2 py-1">
                <input
                  type="text"
                  placeholder="Search books..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={handleKeyPress} // Enter key support
                  className="bg-transparent outline-none px-2 text-sm w-full"
                />
                <button onClick={handleSearch} className="p-2">
                  <Search />
                </button>
                <button
                  onClick={() => setShowMobileSearch(false)}
                  className="p-2 ml-1"
                >
                  <X />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* MOBILE MENU */}
        {!showMobileSearch && isOpen && (
          <div className="lg:hidden bg-gray-800 px-4 pb-4">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="block py-2"
              >
                {link.name}
              </Link>
            ))}

            <button
              onClick={handleLogout}
              className="bg-red-500 w-full py-2 rounded mt-2 cursor-pointer"
            >
              Logout
            </button>
          </div>
        )}
      </nav>

      <Sidebar />
    </>
  );
}
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, Home, Info, User, PlusCircle, Grid, LogOut, Library, BookCheck, BarChart3 } from "lucide-react";
import { useEffect, useState } from "react";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  // 🔥 Reactive auth check
  const checkAuth = () => {
    const stored = localStorage.getItem("loggedInUser");
    setUser(stored ? JSON.parse(stored) : null);
  };

  useEffect(() => {
    checkAuth();
    window.addEventListener("authChanged", checkAuth);
    return () => window.removeEventListener("authChanged", checkAuth);
  }, []);

  const navLinks = [
    { name: "Dashboard", href: "/admin/dashboard", icon: <Grid className="w-5 h-5" /> },
    { name: "Books", href: "/books", icon: <BookOpen className="w-5 h-5" /> },
    { name: "Borrow Books", href: "/borrowbooks", icon: <Library className="w-5 h-5" /> },
    { name: "Return Books", href: "/returnbooks", icon: <BookCheck className="w-5 h-5" /> },
    { name: "Report", href: "/report", icon: <BarChart3 className="w-5 h-5" /> },
    { name: "Students", href: "/students", icon: <User className="w-5 h-5" /> },
  ];

  const handleLogout = () => {
    localStorage.removeItem("loggedInUser");
    window.dispatchEvent(new Event("authChanged")); // 🔥 update navbar/reactive UI
    router.push("/login");
  };

  // ✅ If no user → hide sidebar
  if (!user) return null;

  return (
    <aside className="hidden lg:flex flex-col fixed top-16 left-0 h-[calc(100vh-4rem)]
      w-56 sm:w-60 md:w-64 lg:w-72 xl:w-80
      bg-gray-800 shadow p-3 sm:p-4 md:p-5
      justify-between" >
      {/* NAVIGATION LINKS */}
      <nav className="flex flex-col gap-2 flex-1">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`
                flex items-center gap-3
                p-2 sm:p-2.5 md:p-3
                rounded text-white
                hover:bg-gray-400 transition
                ${isActive ? "bg-gray-400 font-semibold text-gray-800" : ""}
              `}
            >
              {link.icon}
              <span className="text-sm sm:text-base">{link.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* FOOTER LOGOUT BUTTON */}
      <div className="mt-auto pt-4 border-t border-gray-600">
        <button
          onClick={handleLogout}
          className="
            flex items-center gap-3
            p-2 sm:p-2.5 md:p-3
            rounded
            bg-red-500 hover:bg-red-600
            text-white font-medium
            w-full transition cursor-pointer  "
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm sm:text-base">Logout</span>
        </button>
      </div>
    </aside>
  );
}
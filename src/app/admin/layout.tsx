"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isAllowed, setIsAllowed] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("loggedInUser");

    // ❌ Not logged in
    if (!storedUser) {
      router.push("/login");
      return;
    }

    const user = JSON.parse(storedUser);

    // 🚫 Not admin
    if (user.role !== "admin") {
      router.push("/unauthorized");
      return;
    }

    // ✅ Access granted
    setIsAllowed(true);
  }, [router]);

  // ⏳ Prevent UI flicker
  if (!isAllowed) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-lg font-semibold">Checking access...</p>
      </div>
    );
  }

  return <>{children}</>;
}
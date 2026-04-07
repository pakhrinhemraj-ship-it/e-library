"use client";

import { ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  children: ReactNode;
  roles?: string[]; // optional array of allowed roles
};

export default function ProtectedRoute({ children, roles }: Props) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null); // null = loading

  useEffect(() => {
    // check if we're running on client
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      const userRole = localStorage.getItem("role");

      if (!token) {
        router.replace("/login"); // redirect if not logged in
        setIsAuthorized(false);
      } else if (roles && !roles.includes(userRole || "")) {
        router.replace("/login"); // redirect if role not allowed
        setIsAuthorized(false);
      } else {
        setIsAuthorized(true); // allowed
      }
    }
  }, [roles, router]);

  // while checking auth, don't render anything
  if (isAuthorized === null || isAuthorized === false) return null;

  return <>{children}</>;
}
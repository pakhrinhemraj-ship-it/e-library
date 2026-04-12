"use client";

import React, { useEffect, useState } from "react";
import NavbarBeforeLogin from "./NavbarBeforeLogin";
import NavbarAfterLogin from "./NavbarAfterLogin";

type UserType = {
  name: string;
  role: "admin" | "editor" | "user";
};

export default function Headers() {
  const [user, setUser] = useState<UserType | null>(null);

  // ✅ Safe user loader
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

    // 🔥 listen for login/logout
    window.addEventListener("authChanged", loadUser);

    return () => {
      window.removeEventListener("authChanged", loadUser);
    };
  }, []);

  return (
    <>
      {user ? <NavbarAfterLogin /> : <NavbarBeforeLogin />}
    </>
  );
}
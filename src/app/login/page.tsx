"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { loginUser } from "../../utils/auth";

// ✅ Define User type with literal roles
type User = {
  name: string;
  email: string;
  role: "user" | "admin" | "editor" | "staff"; // include staff if you need it
};

type LoginForm = {
  email: string;
  password: string;
};

export default function LoginPage() {
  const router = useRouter();

  const [form, setForm] = useState<LoginForm>({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => setLoading(false);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      setError("⚠️ Please fill all fields");
      return;
    }

    setLoading(true);

    const user: User | null = loginUser(form.email, form.password);

    if (!user) {
      setError("❌ Invalid email or password");
      setSuccess("");
      setLoading(false);
      toast.error("Invalid email or password");
      return;
    }

    // ✅ Save user in localStorage
    localStorage.setItem("loggedInUser", JSON.stringify(user));

    // 🔔 Notify app
    window.dispatchEvent(new Event("authChanged"));

    // 🎭 Role message
    let roleMessage = "";
    switch (user.role) {
      case "admin":
        roleMessage = "👑 Welcome Admin!";
        break;
      case "staff":
        roleMessage = "🛠️ Welcome Staff!";
        break;
      default:
        roleMessage = "👋 Welcome User!";
    }

    setSuccess(`Login successful! ${roleMessage}`);
    setError("");
    toast.success(`Login successful! ${roleMessage}`);

    setTimeout(() => {
      router.push("/books");
    }, 1200);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4
      bg-[url('/e1.avif')] bg-center bg-cover bg-no-repeat relative">

      <div className="absolute inset-0 bg-black opacity-40"></div>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 sm:p-8 rounded-xl shadow-md w-full max-w-md z-50 relative"
      >
        <h2 className="text-2xl font-bold mb-6 text-center">Login</h2>

        {error && <p className="text-red-500 mb-3 text-center font-medium">{error}</p>}
        {success && <p className="text-green-600 mb-3 text-center font-medium">{success}</p>}

        <label className="font-semibold">Email</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full mb-3 p-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />

        <label className="font-semibold">Password</label>
        <input
          type="password"
          name="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full mb-4 p-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />

        <button
          disabled={loading}
          className={`w-full p-3 rounded text-white transition cursor-pointer ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="mt-4 text-center text-sm">
          Don't have an account?{" "}
          <span
            className="text-blue-600 cursor-pointer hover:underline"
            onClick={() => router.push("/register")}
          >
            Register
          </span>
        </p>
      </form>
    </div>
  );
}
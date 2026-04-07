"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { registerUser } from "../../utils/auth";

// ✅ Define User type with literal roles
type User = {
  name: string;
  email: string;
  password: string;
  role: "user" | "staff" | "admin"; // include staff
};

export default function RegisterPage() {
  const router = useRouter();

  // ✅ Explicitly type form
  const [form, setForm] = useState<User>({
    name: "",
    email: "",
    password: "",
    role: "user", // default role
  });

  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // ✅ Pass typed form to registerUser
    const err = registerUser(form);
    if (err) {
      setError(err);
      toast.error(err);
      return;
    }

    toast.success("Registered successfully!");
    router.push("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4
      bg-[url('/e1.avif')] bg-center bg-cover bg-no-repeat relative">

      <div className="absolute inset-0 bg-black opacity-40"></div>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow-md w-full max-w-md z-50 relative"
      >
        <h2 className="text-2xl font-bold mb-6 text-center">Create Account</h2>

        {error && <p className="text-red-500 mb-3">{error}</p>}

        {/* Name */}
        <label className="font-semibold">Full Name</label>
        <input
          type="text"
          value={form.name}
          className="w-full mb-3 p-3 border rounded"
          required
          onChange={e => setForm({ ...form, name: e.target.value })}
        />

        {/* Email */}
        <label className="font-semibold">Email</label>
        <input
          type="email"
          value={form.email}
          className="w-full mb-3 p-3 border rounded"
          required
          onChange={e => setForm({ ...form, email: e.target.value })}
        />

        {/* Password */}
        <label className="font-semibold">Password</label>
        <input
          type="password"
          value={form.password}
          className="w-full mb-3 p-3 border rounded"
          required
          onChange={e => setForm({ ...form, password: e.target.value })}
        />

        {/* Role Selection */}
        <label className="font-semibold">Select Role</label>
        <select
          value={form.role}
          onChange={e =>
            setForm({
              ...form,
              role: e.target.value as "user" | "staff" | "admin", // ✅ cast to literal
            })
          }
          className="w-full mb-4 p-3 border rounded cursor-pointer"
        >
          <option value="user" disabled>---Select Role---</option>
          <option value="user">User</option>
          <option value="staff">Staff</option>
          <option value="admin">Admin</option>
        </select>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white p-3 rounded hover:bg-blue-700 transition cursor-pointer"
        >
          Register
        </button>

        <p className="mt-4 text-center text-sm">
          Already have an account?{" "}
          <span
            className="text-blue-600 cursor-pointer hover:underline"
            onClick={() => router.push("/login")}
          >
            Login
          </span>
        </p>
      </form>
    </div>
  );
}
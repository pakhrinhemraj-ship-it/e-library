"use client";

import { useState, ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Phone } from "lucide-react";

type Student = {
  id: string;
  name: string;
  email: string;
  image: string;
  phone: string;
};

export default function AddStudentPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    image: "",
    phone: "",
  });

  const [loading, setLoading] = useState(false);

  // -----------------------
  // Handle input
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // -----------------------
  // Handle image upload
  const handleImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({
        ...prev,
        image: reader.result as string,
      }));
    };
    reader.readAsDataURL(file);
  };

  // -----------------------
  // Submit (Add Student)
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.image) {
      alert("All fields are required");
      return;
    }

    setLoading(true);

    const newStudent: Student = {
      id: Date.now().toString(),
      name: form.name,
      email: form.email,
      image: form.image,
      phone: form.phone,
    };

    // Get existing students
    const existing = localStorage.getItem("students");
    const students: Student[] = existing ? JSON.parse(existing) : [];

    // Add new student
    const updatedStudents = [...students, newStudent];

    // Save back
    localStorage.setItem("students", JSON.stringify(updatedStudents));

    // Reset form
    setForm({ name: "", email: "", image: "", phone: "" });

    // Redirect to students page
    router.push("/students");
  };

  return (
    <div className="min-h-screen bg-gray-100 pt-20 px-4 sm:px-6 md:px-8 lg:ml-72 xl:ml-80">
      
      <h1 className="text-2xl font-bold mb-6">Add Student</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow space-y-4 max-w-lg"
      >
       {/* Image Upload */}
        <div className="w-24 h-24 mx-auto mt-2 relative cursor-pointer">
        {/* Hidden file input */}
        <input
            type="file"
            accept="image/*"
            onChange={handleImage}
            className="hidden"
            id="imageUpload"
        />

        {/* Clickable Image */}
        <label htmlFor="imageUpload">
            <img
            src={form.image || "/u2.PNG"} // show uploaded image or default
            alt="Student Image"
            className="w-24 h-24 rounded-full object-cover cursor-pointer"
            />
        </label>
        
        </div>
        <div className="flex justify-center">
        <label htmlFor="imageUpload" className="cursor-pointer hover:text-gray-700" >Upload Image</label>
        </div>

        {/* Name */}
        <label htmlFor="">S.Name</label>
        <input
          type="text"
          name="name"
          placeholder="Student Name"
          value={form.name}
          onChange={handleChange}
          className="w-full p-3 border rounded-lg"
          required
        />

        {/* Email */}
        <label htmlFor="">Email</label>
        <input
          type="email"
          name="email"
          placeholder="Student Email"
          value={form.email}
          onChange={handleChange}
          className="w-full p-3 border rounded-lg"
          required
        />
      <label>Phone No.</label>
        <input
        type="tel"
        name="phone"
        placeholder="98********"
        value={form.phone}
        onChange={handleChange}
        className="w-full p-3 border rounded-lg"
        required
        />

        {/* Button */}
        <button
          type="submit"
          disabled={loading}
          className="bg-gray-600 text-white px-4 py-2 rounded-lg w-full cursor-pointer hover:bg-gray-700"
        >
          {loading ? "Adding..." : "Add Student"}
        </button>
      </form>
    </div>
  );
}
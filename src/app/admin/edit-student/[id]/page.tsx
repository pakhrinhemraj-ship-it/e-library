"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";

type Student = {
  id: string;
  name: string;
  email: string;
  phone: string;
  image: string;
};

export default function EditStudentPage() {
  const router = useRouter();
  const params = useParams(); // get URL params
  const studentId = params.id as string; // student id from URL

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    image: "",
  });

  // -----------------------
  // Load student data from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("students");
    if (stored) {
      const students: Student[] = JSON.parse(stored);
      const student = students.find((s) => s.id === studentId);
      if (student) {
        setForm({
          name: student.name,
          email: student.email,
          phone: student.phone,
          image: student.image,
        });
      }
    }
  }, [studentId]);

  // -----------------------
  // Handle form changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // -----------------------
  // Handle image upload
  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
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
  // Save changes
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const stored = localStorage.getItem("students");
    if (!stored) return;

    const students: Student[] = JSON.parse(stored);
    const updatedStudents = students.map((s) =>
      s.id === studentId
        ? { ...s, ...form } // update student data
        : s
    );

    localStorage.setItem("students", JSON.stringify(updatedStudents));

    router.push("/students"); // redirect to students list
  };

  return (
    <div className="min-h-screen bg-gray-100 pt-20 px-4 sm:px-6 md:px-8 lg:ml-72 xl:ml-80">
      <h1 className="text-3xl font-bold mb-6">Edit Student</h1>

      <form onSubmit={handleSubmit} 
       className="bg-white p-6 rounded-lg shadow space-y-4 max-w-lg">
        
        {/* Name */}
        <label className="block mb-2 font-medium">Name</label>
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          className="w-full p-3 border rounded-lg mb-4"
          required
        />

        {/* Email */}
        <label className="block mb-2 font-medium">Email</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          className="w-full p-3 border rounded-lg mb-4"
          required
        />

        {/* Phone */}
        <label className="block mb-2 font-medium">Phone No.</label>
        <input
          type="tel"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          className="w-full p-3 border rounded-lg mb-4"
          required
        />

        {/* Image Upload */}
        
        <div className="w-24 h-24 mx-auto mb-4 relative cursor-pointer">
          <input
            type="file"
            accept="image/*"
            onChange={handleImage}
            className="hidden"
            id="imageUpload"
          />
          <label htmlFor="imageUpload">
            <img
              src={form.image || "/e8.jpg"}
              alt="Student Image"
              className="w-24 h-24 rounded-full object-cover cursor-pointer"
            />
          </label>
        </div>
       <label  htmlFor="imageupload" className="block mb-2 font-medium flex justify-center">Upload Image(option)</label>
        {/* Submit */}
        <button
          type="submit"
          className="w-full bg-gray-600 hover:bg-gray-700 text-white p-3 rounded-lg"
        >
          Update Student
        </button>
      </form>
    </div>
  );
}
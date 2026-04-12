"use client";

import { PlusCircle, Edit3, X } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

// -------------------
// Types
type Student = {
  id: string;
  name: string;
  email: string;
  image: string;
  phone: string;
};

type User = {
  name: string;
  role: "admin" | "staff" | "user";
};

// -------------------
// Component
export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null); // For profile modal
  const router = useRouter();

  // Load logged-in user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("loggedInUser");
    if (!storedUser) {
      router.push("/login");
      return;
    }
    setUser(JSON.parse(storedUser));
  }, [router]);

  // Load students from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("students");
    if (stored) {
      setStudents(JSON.parse(stored));
    }
  }, []);

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-lg font-semibold">Checking user...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 pt-20 px-4 sm:px-6 md:px-8 lg:ml-72 xl:ml-80">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold">Students</h1>
        <h2 className="text-gray-600 text-lg sm:text-2xl">
          Total Stu: {students.length}
        </h2>
        {user.role === "admin" && (
          <button
            onClick={() => router.push("/admin/add-student")}
            className="cursor-pointer flex items-center gap-2 px-4 py-2 sm:h-12 bg-gray-600 hover:bg-gray-700 text-white rounded-xl border border-gray-500 text-sm sm:text-base justify-center"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Add Student</span>
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full text-sm text-left">
          <thead className="bg-gray-300 text-gray-700">
            <tr>
              <th className="px-4 py-3">Image</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phone No.</th>
              {user.role === "admin" && <th className="px-4 py-3">Actions</th>}
            </tr>
          </thead>

          <tbody>
            {students.length > 0 ? (
              students.map((student) => (
                <tr key={student.id} className="border-b border-gray-200 hover:bg-gray-100" 
                >
                  
                  {/* Clickable Image opens profile */}
                  <td className="px-4 py-3" onClick={() => setSelectedStudent(student)}>
                    <img
                      src={student.image}
                      alt={student.name}
                      className="w-10 h-10 rounded-full object-cover cursor-pointer"
                      
                    />
                  </td>

                  <td className="px-4 py-3 font-medium">{student.name}</td>
                  <td className="px-4 py-3 text-gray-600">{student.email}</td>
                  <td className="px-4 py-3 text-gray-600">{student.phone}</td>

                  {/* Edit button (Admin only) */}
                  {user.role === "admin" && (
                    <td className="px-4 py-3">
                      <button
                        onClick={() => router.push(`/admin/edit-student/${student.id}`)}
                        className="flex items-center gap-1 px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white rounded-lg cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                        Edit
                      </button>
                    </td>
                  )}

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={user.role === "admin" ? 5 : 4} className="text-center py-6 text-gray-500">
                  No students found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Profile Modal */}
{selectedStudent && (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative animate-fadeIn">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-gray-200 pb-3 mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Student Profile</h2>
        <button
          onClick={() => setSelectedStudent(null)}
          className="text-gray-500 hover:text-gray-800 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Profile Info */}
      <div className="flex flex-col items-center gap-4">
        <img
          src={selectedStudent.image}
          alt={selectedStudent.name}
          className="w-28 h-28 rounded-full object-cover border-4 border-gray-100 shadow-md"
        />
        <h3 className="text-2xl font-bold text-gray-800">{selectedStudent.name}</h3>
      </div>

      {/* Details Grid */}
      <div className="mt-6 grid grid-cols-1 gap-3 text-gray-700 text-sm sm:text-base">
        <div className="flex justify-between">
          <span className="font-medium text-gray-600">Email:</span>
          <span>{selectedStudent.email}</span>
        </div>
        <div className="flex justify-between">
          <span className="font-medium text-gray-600">Phone:</span>
          <span>{selectedStudent.phone}</span>
        </div>
      </div>

      {/* Optional Footer (Admin buttons) */}
      {user.role === "admin" && (
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={() => {
              router.push(`/admin/edit-student/${selectedStudent.id}`);
              setSelectedStudent(null);
            }}
            className="flex-1 bg-gray-600 text-white py-2 rounded-xl hover:bg-gray-700 transition cursor-pointer"
          >
            Edit Profile
          </button>
        </div>
      )}

    </div>
  </div>
)}

    </div>
  );
}
"use client";

import { PlusCircle } from "lucide-react";
import { useState, useEffect, FormEvent, ChangeEvent } from "react";

// -------------------
// Types
type Book = {
  id: string;
  title: string;
  author: string;
  description: string;
  coverBase64: string;
};

type User = {
  name: string;
  role: "admin" | "user";
};

// -------------------
// IndexedDB Setup
const DB_NAME = "E_Library_DB";
const STORE_NAME = "books";

async function openDB() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function addBookToDB(book: Book) {
  const db = await openDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.add(book);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getBooksFromDB(): Promise<Book[]> {
  const db = await openDB();
  return new Promise<Book[]>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// -------------------
// AddBookPage Component
export default function AddBookPage() {
  const [form, setForm] = useState({
    title: "",
    author: "",
    description: "",
    coverBase64: "",
  });
  const [preview, setPreview] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [showToast, setShowToast] = useState("");
  const [totalBooks, setTotalBooks] = useState(0);

  // Load user and total books
  useEffect(() => {
    const loggedUser: User = { name: "Admin", role: "admin" }; 
    setUser(loggedUser);

    (async () => {
      const books = await getBooksFromDB();
      setTotalBooks(books.length);
    })();
  }, []);

  // Permission check
  if (user && user.role !== "admin") {
    return (
      <div className="p-10 text-red-500 font-bold text-center">
        You do not have permission to add books
      </div>
    );
  }

  // Handle form
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setForm({ ...form, coverBase64: base64 });
      setPreview(base64);
    };
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!form.title || !form.author || !form.description) {
      setShowToast("⚠️ Please fill all fields!");
      setTimeout(() => setShowToast(""), 2500);
      return;
    }

    try {
      const newBook: Book = { id: Date.now().toString(), ...form };
      await addBookToDB(newBook);

      const books = await getBooksFromDB();
      setTotalBooks(books.length);

      setForm({ title: "", author: "", description: "", coverBase64: "" });
      setPreview("");

      window.dispatchEvent(new Event("booksUpdated"));

      setShowToast("✅ Book added successfully!");
      setTimeout(() => setShowToast(""), 2500);
    } catch (err) {
      console.error(err);
      setShowToast("⚠️ Could not save book. Try again!");
      setTimeout(() => setShowToast(""), 2500);
    }
  };

  return (
     <div className="min-h-screen bg-gray-100 pt-20 px-4 sm:px-6 md:px-8 lg:ml-72 xl:ml-80">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Add Book</h1>

        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-lg shadow space-y-4 mx-auto" >

      <div className="flex flex-col items-center">
        <label
          htmlFor="upload-cover"
          className="cursor-pointer flex flex-col items-center justify-center w-42 h-40 border-4
           border-dashed border-gray-300 rounded bg-gray-100 hover:bg-gray-200 transition"
        >
          {!preview ? (
            <div className="flex flex-col items-center justify-center text-gray-500">
              <PlusCircle className="w-10 h-10 mb-2" />
              <span className="text-sm">Upload Cover</span>
            </div>
          ) : (
            <img
              src={preview}
              alt="Book Cover"
              className="w-full h-full object-cover rounded"
            />
          )}
        </label>

        <input
          id="upload-cover"
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />

        <p className="text-sm text-gray-500 mt-2">
          Click button to upload cover
        </p>
      </div>
       <div className="flex gap-4 flex-col md:flex-row">
         <div className="w-full">
          <label>Title:</label>
          <input
            name="title"
            placeholder="Book Title"
            value={form.title}
            onChange={handleChange}
            className="w-full h-11 border border-gray-300 px-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        
          <div className="w-full">
          <label>Author Name:</label>
          <input
            name="author"
            placeholder="Author Name"
            value={form.author}
            onChange={handleChange}
            className="w-full h-11 border border-gray-300 px-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          </div>

       </div>


          <textarea
            name="description"
            placeholder="Book Description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            className="w-full border p-2.5 rounded-md border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />

          <button className="w-full bg-gray-600 text-white py-2.5 rounded-lg hover:bg-gray-700 transition font-medium cursor-pointer">
            Add Book
          </button>
        </form>

      {showToast && (
        <div className="fixed bottom-6 right-6 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg animate-bounce">
          {showToast}
        </div>
      )}
    </div>
  );
} 
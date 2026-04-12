"use client";

import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";

// -------------------
// Types
type Book = {
  id: string;
  title: string;
  author: string;
  description: string;
  coverBase64?: string;
};

type User = {
  name: string;
  role: "admin" | "user";
};

// -------------------
// IndexedDB helper functions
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

async function getBookFromDB(id: string): Promise<Book | undefined> {
  const db = await openDB();
  return new Promise<Book | undefined>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function updateBookInDB(book: Book) {
  const db = await openDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.put(book);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// -------------------
// EditBookPage Component
export default function EditBookPage() {
  const params = useParams();
  const router = useRouter();
  const bookId = params.id as string;

  const [book, setBook] = useState<Book | null>(null);
  const [preview, setPreview] = useState("");
  const [form, setForm] = useState({
    title: "",
    author: "",
    description: "",
    coverBase64: "",
  });
  const [user, setUser] = useState<User | null>(null);
  const [showToast, setShowToast] = useState("");

  // Load user and book
  useEffect(() => {
    const loggedUser: User = { name: "Admin", role: "admin" };
    setUser(loggedUser);

    (async () => {
      const dbBook = await getBookFromDB(bookId);
      if (!dbBook) {
        alert("Book not found!");
        router.push("/books");
        return;
      }
      setBook(dbBook);
      setForm({
        title: dbBook.title,
        author: dbBook.author,
        description: dbBook.description,
        coverBase64: dbBook.coverBase64 || "",
      });
      setPreview(dbBook.coverBase64 || "");
    })();
  }, [bookId, router]);

  // Permission check
  if (user && user.role !== "admin") {
    return (
      <div className="p-10 text-red-500 font-bold">
        🚫 You do not have permission to edit books.
      </div>
    );
  }

  // Handle form changes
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

  // Handle submit
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!form.title || !form.author || !form.description) {
      setShowToast("⚠️ Please fill all fields!");
      setTimeout(() => setShowToast(""), 2500);
      return;
    }

    try {
      const updatedBook: Book = {
        id: bookId,
        title: form.title,
        author: form.author,
        description: form.description,
        coverBase64: form.coverBase64,
      };
      await updateBookInDB(updatedBook);

      // Notify other pages
      window.dispatchEvent(new Event("booksUpdated"));

      setShowToast("✅ Book Updated Successfully!");
      setTimeout(() => setShowToast(""), 2500);

      // Redirect back to books page after short delay
      setTimeout(() => router.push("/books"), 1200);
    } catch (err) {
      setShowToast("⚠️ Failed to update book!");
      console.error(err);
      setTimeout(() => setShowToast(""), 2500);
    }
  };

  if (!book) return <p className="p-10 text-gray-500">Loading book...</p>;

  return (
    <div className="min-h-screen bg-gray-100 pt-20 px-4 sm:px-6 md:px-8 lg:ml-72 xl:ml-80">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Edit Book</h1>

        <form onSubmit={handleSubmit} 
        className="bg-white p-6 rounded-lg shadow space-y-4 mx-auto">
          <div className="flex flex-col items-center">
            <label htmlFor="upload-cover" className="cursor-pointer">
              <img
                src={preview || "/u.PNG"}
                alt="Book Cover"
                className="w-40 h-40 object-cover rounded border hover:opacity-80 transition"
              />
            </label>
            <input
              id="upload-cover"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <p className="text-sm text-gray-500 mt-2">Click image to upload new cover (optional)</p>
          </div>
          <div className="flex gap-4 flex-col md:flex-row">
         <div className="w-full">
          <label htmlFor="">Book Title</label>
          <input
            name="title"
            placeholder="Book Title"
            value={form.title}
            onChange={handleChange}
            className="w-full border p-2.5 rounded-md border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          </div>
          <div className="w-full">
         <label htmlFor="">Author Name</label>
          <input
            name="author"
            placeholder="Author Name"
            value={form.author}
            onChange={handleChange}
            className="w-full border p-2.5 rounded-md border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          </div>

          </div>
       <label htmlFor="">Description</label>
          <textarea
            name="description"
            placeholder="Book Description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            className="w-full border border-gray-300 p-2.5 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />

          <button className="w-full bg-gray-600 text-white py-2.5 rounded-lg hover:bg-gray-700 transition font-medium cursor-pointer">
            Update Book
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
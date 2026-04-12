"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PlusCircle, Search } from "lucide-react";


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
  role: "admin" | "staff" | "user";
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

async function getBooksFromDB(): Promise<Book[]> {
  const db = await openDB();
  return new Promise<Book[]>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function deleteBookFromDB(id: string) {
  const db = await openDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// -------------------
// BooksPage Component
export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  // Load logged-in user
  useEffect(() => {
    const storedUser = localStorage.getItem("loggedInUser");
    if (!storedUser) {
      router.push("/login");
      return;
    }
    setUser(JSON.parse(storedUser));
  }, [router]);

  // Load books from IndexedDB
  const loadBooks = async () => {
    const dbBooks = await getBooksFromDB();
    setBooks(dbBooks);
  };

  useEffect(() => {
    loadBooks();
    const handler = () => loadBooks();
    window.addEventListener("booksUpdated", handler);
    return () => window.removeEventListener("booksUpdated", handler);
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this book?")) return;
    await deleteBookFromDB(id);
    loadBooks();
  };

  // Filter books
  const filteredBooks = books.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase())
  );

  if (!user) {
    // Show loading while checking user
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-lg font-semibold">Checking user...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 pt-20 px-4 sm:px-6 md:px-8  lg:ml-72 xl:ml-80">
<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
  
  {/* Title */}
  <h1 className="text-2xl sm:text-3xl font-bold">All Books</h1>

  {/* Total Books */}
  <p className="text-gray-600 text-lg sm:text-2xl">
    Total Books: <span className="font-semibold">{books.length}</span>
  </p>

  {/* Add Book Button (Admin only) */}
  {user.role === "admin" && (
    <button
      onClick={() => router.push("/admin/add-book")}
      className="flex items-center gap-2 px-4 py-2 sm:h-12 bg-gray-600 hover:bg-gray-700 
      text-white rounded-xl border border-gray-500 text-sm sm:text-base justify-center cursor-pointer"
    >
      <PlusCircle className="w-5 h-5" />
      <span>Add Book</span>
    </button>
  )}

</div>
      
      {/* Search */}

<div className="mt-4 relative">
  <input
    type="text"
    placeholder="Search books..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    className="w-full mb-8 p-3 pr-10 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
  />

  {/* Search Icon on the right */}
  <Search
    className="w-6 h-6 text-gray-500 absolute right-4 top-1/3 -translate-y-1/2 cursor-pointer"
    onClick={() => {
      console.log("Searching for:", search);
      // You can trigger your search function here
    }}/>
</div>
  

      {/* Grid */}
      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredBooks.length > 0 ? (
          filteredBooks.map((book) => (
            <div
              key={book.id}
              className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition"
            >
              <img
                src={
                  book.coverBase64 ||
                  "https://via.placeholder.com/200x300?text=No+Cover"
                }
                alt={book.title}
                className="w-full h-56 object-cover"
              />
              <div className="p-4">
                <h2 className="font-semibold text-lg line-clamp-1">
                  {book.title}
                </h2>
                <p className="text-sm text-gray-500">{book.author}</p>
                <p className="text-sm mt-2 text-gray-600 line-clamp-2">
                  {book.description}
                </p>

                {/* Admin-only buttons */}
                {user.role === "admin" && (
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() =>
                        router.push(`/books/editbook/${book.id}`)
                      }
                      className="flex-1 bg-gray-600 text-white py-1 rounded hover:bg-gray-700 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(book.id)}
                      className="flex-1 bg-red-500 text-white py-1 rounded hover:bg-red-600 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No books found.</p>
        )}
      </div>
    </div>
  );
}
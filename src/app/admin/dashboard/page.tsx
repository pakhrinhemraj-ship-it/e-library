"use client";

import { useEffect, useState } from "react";

// -------------------
// Types
type Book = {
  id: string;
  title: string;
  author: string;
  description: string;
  coverBase64?: string;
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

// -------------------
// DashboardPage Component
export default function DashboardPage() {
  const [totalBooks, setTotalBooks] = useState(0);

  const loadBooks = async () => {
    const books = await getBooksFromDB();
    setTotalBooks(books.length);
  };

  useEffect(() => {
    loadBooks();

    // Listen for updates from AddBookPage
    window.addEventListener("booksUpdated", loadBooks);

    return () => {
      window.removeEventListener("booksUpdated", loadBooks);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 pt-20 px-4 sm:px-6 md:px-8 lg:ml-72 xl:ml-80">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-gray-500">Total Books</h2>
        <p className="text-3xl font-bold">{totalBooks}</p>
      </div>
    </div>
  );
}
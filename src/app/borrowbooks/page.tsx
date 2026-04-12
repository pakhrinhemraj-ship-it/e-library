"use client";

import { useEffect, useState, FormEvent } from "react";
import { Search } from "lucide-react";

// -------------------
type Book = {
  id: string;
  title: string;
  author: string;
  description: string;
  coverBase64?: string;
};

type BorrowRecord = {
  id: string;
  studentName: string;
  email: string;
  phone: string;
  bookId: string;
  bookName: string;
  dob: string;
  borrowDate: string;
  status: "pending";
};

// -------------------
const DB_NAME = "E_Library_DB";
const STORE_NAME = "books";

// -------------------
async function openDB() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getBooksFromDB(): Promise<Book[]> {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// -------------------
export default function BorrowBookPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [records, setRecords] = useState<BorrowRecord[]>([]);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    studentName: "",
    email: "",
    phone: "",
    bookId: "",
    bookName: "",
    dob: "",
    borrowDate: "",
  });

  // -------------------
  // LOAD BOOKS (CONNECTED TO YOUR BOOK PAGE DB)
  useEffect(() => {
    const loadBooks = async () => {
      const data = await getBooksFromDB();
      setBooks(data);
    };

    loadBooks();

    // live sync with BooksPage
    const interval = setInterval(loadBooks, 1000);

    return () => clearInterval(interval);
  }, []);

  // -------------------
  // FILTER SEARCH (LIKE YOUR BOOK PAGE STYLE)
  const filteredBooks =
    search.trim() === ""
      ? []
      : books.filter((b) =>
          b.title.toLowerCase().includes(search.toLowerCase())
        );

  // -------------------
  // SELECT BOOK
  const selectBook = (book: Book) => {
    setForm({
      ...form,
      bookId: book.id,
      bookName: book.title,
    });

    setSearch("");
  };

  // -------------------
  // SAVE BORROW RECORD
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!form.bookId) {
      alert("Please select a book first!");
      return;
    }

    const newRecord: BorrowRecord = {
      id: Date.now().toString(),
      ...form,
      status: "pending",
    };

    const updated = [...records, newRecord];
    setRecords(updated);

    localStorage.setItem("borrowRecords", JSON.stringify(updated));

    alert("Book Borrowed Successfully!");

    setForm({
      studentName: "",
      email: "",
      phone: "",
      bookId: "",
      bookName: "",
      dob: "",
      borrowDate: "",
    });
  };

  // -------------------
  return (
     <div className="min-h-screen bg-gray-100 pt-20 px-4 sm:px-6 md:px-8 lg:ml-72 xl:ml-80">
      
      {/* TITLE (MATCH YOUR BOOK PAGE STYLE) */}
      <h1 className="text-2xl sm:text-3xl font-bold mb-6">
        Borrow Book
      </h1>

      {/* FORM CARD */}
      <form onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow space-y-4 mx-auto " >  
        {/* STUDENT INFO */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <div className="flex flex-col">
                <label className="mb-1 text-sm font-medium">S. Name</label>
                <input
                  className="w-full h-11 border border-gray-300 px-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Student Name"
                  value={form.studentName}
                  onChange={(e) =>
                    setForm({ ...form, studentName: e.target.value })
                  }
                />
              </div>

              <div className="flex flex-col">
                <label className="mb-1 text-sm font-medium">Email</label>
                <input
                  className="w-full h-11 border border-gray-300 px-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                />
              </div>

            </div>

        <div className="flex gap-4 flex-col md:flex-row">
        <div className="w-full">
        <label className="">Phone</label>
        <input
          className="w-full h-11 border border-gray-300 px-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Phone"
          value={form.phone}
          onChange={(e) =>
            setForm({ ...form, phone: e.target.value })
          }
        />
        </div>
        <div className="w-full">
       <label className="">Date</label>
        <input
          type="date"
          className="w-full h-11 border border-gray-300 px-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={form.dob}
          onChange={(e) =>
            setForm({ ...form, dob: e.target.value })
          }
        />
        </div>
        </div>

        <div className="flex gap-4 flex-col md:flex-row">
        <div className="w-full">
        <label className="">Borrow Date</label>
        <input
          type="date"
          className="w-full h-11 border border-gray-300 px-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={form.borrowDate}
          onChange={(e) =>
            setForm({ ...form, borrowDate: e.target.value })
          }
        />
        </div>

        {/* SEARCH BOOK (MATCH YOUR UI STYLE) */}
        <div className="w-full">
        <label className="">Choose Book</label>
        <div className="relative">
          <input
            className="w-full h-11 border border-gray-300 px-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Search book by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <Search className="absolute right-3 top-3 text-gray-500 w-5 h-5" />
        </div>
        </div>
        </div>

        {/* DROPDOWN RESULTS */}
        {filteredBooks.length > 0 && (
          <div className="bg-white border mt-2 rounded shadow max-h-40 overflow-auto">
            {filteredBooks.map((book) => (
              <div
                key={book.id}
                onClick={() => selectBook(book)}
                className="p-3 hover:bg-gray-100 cursor-pointer"
              >
                📚 {book.title} —{" "}
                <span className="text-gray-500 text-sm">
                  {book.author}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* SELECTED BOOK */}
        {form.bookName && (
          <p className="mt-3 text-green-600 font-medium">
            Selected Book: {form.bookName}
          </p>
        )}

        {/* BUTTON */}
        <button
          type="submit"
          className="w-full mt-5 bg-gray-700 hover:bg-gray-800 text-white py-3 rounded-xl 2xl:h-[60px]"
        >
          Borrow Book
        </button>
      </form>
    </div>
  );
}
export type User = {
  name: string;
  email: string;
  password: string;
  role: "admin" | "staff" | "user"; // ✅ required (fixed)
};

// --------------------
// Get all users
export const getUsers = (): User[] => {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem("users") || "[]");
};

// --------------------
// Save users
export const saveUsers = (users: User[]) => {
  localStorage.setItem("users", JSON.stringify(users));
};

// --------------------
// Register user
export const registerUser = (user: User): string | null => {
  const users = getUsers();

  if (users.find((u) => u.email === user.email)) {
    return "User already exists";
  }

  users.push(user);
  saveUsers(users);

  return null;
};

// --------------------withAuth
// Login user (IMPORTANT FIX)
export const loginUser = (email: string, password: string): User | null => {
  const users = getUsers();

  const user =
    users.find((u) => u.email === email && u.password === password) || null;

  if (user) {
    // ✅ SAVE CURRENT USER SESSION
    localStorage.setItem("currentUser", JSON.stringify(user));
  }

  return user;
};

// --------------------
// Get current logged-in user
export const getCurrentUser = (): User | null => {
  if (typeof window === "undefined") return null;

  return JSON.parse(localStorage.getItem("currentUser") || "null");
};

// --------------------
// Logout
export const logoutUser = () => {
  localStorage.removeItem("currentUser");
};
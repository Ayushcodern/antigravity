import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { db, User, UserProgress } from "@/services/db";

interface UserContextType {
  user: User | null;
  login: (email: string) => Promise<void>;
  register: (name: string, email: string) => Promise<void>;
  logout: () => void;
  updateProgress: (progress: Partial<UserProgress>) => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const storedUserId = localStorage.getItem("current_user_id");
    if (storedUserId) {
      // In a real app, we'd fetch the user by ID from the DB here
      // For now, we'll just rely on the mock DB's persistence if we had a "getUserById"
      // But since our mock DB is just local storage, let's just re-fetch by email if we stored it
      // Or better, let's just clear the session if we can't easily re-hydrate without a token
      // For simplicity in this mock:
      const users = JSON.parse(localStorage.getItem("db_users") || "[]");
      const found = users.find((u: User) => u.id === storedUserId);
      if (found) setUser(found);
    }
  }, []);

  const login = async (email: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const foundUser = await db.getUserByEmail(email);
      if (!foundUser) {
        throw new Error("User not found");
      }
      setUser(foundUser);
      localStorage.setItem("current_user_id", foundUser.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const newUser = await db.createUser(name, email);
      setUser(newUser);
      localStorage.setItem("current_user_id", newUser.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateProgress = async (progress: Partial<UserProgress>) => {
    if (!user) return;
    try {
      const updatedUser = await db.updateProgress(user.id, progress);
      setUser(updatedUser);
    } catch (err) {
      console.error("Failed to update progress", err);
      // Optionally set error state here
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("current_user_id");
  };

  return (
    <UserContext.Provider value={{ user, login, register, logout, updateProgress, isAuthenticated: !!user, isLoading, error }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};

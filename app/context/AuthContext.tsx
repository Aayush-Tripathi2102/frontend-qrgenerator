"use client";
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import Cookies from "js-cookie";

interface User {
  clubname: string;
  email: string;
  // Add more fields as needed
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (clubname: string, password: string) => Promise<boolean>;
  signup: (data: Record<string, string>) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Try to fetch user info on mount (if JWT cookie exists)
    const token = Cookies.get("token");
    if (token) {
      // Also store token in localStorage for event context
      if (typeof window !== "undefined") localStorage.setItem("token", token);
      fetch("http://localhost:5000/api/users/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          setUser(data || null);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (clubName: string, password: string) => {
    setLoading(true);
    const res = await fetch("http://localhost:5000/api/users/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clubName, password }),
    });
    if (res.ok) {
      const data = await res.json();
      Cookies.set("token", data.token, { expires: 7 });
      if (typeof window !== "undefined")
        localStorage.setItem("token", data.token);
      setUser(data.user);
      setLoading(false);
      return true;
    }
    setLoading(false);
    return false;
  };

  const signup = async (data: Record<string, string>) => {
    setLoading(true);
    const res = await fetch("http://localhost:5000/api/users/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      setLoading(false);
      return true;
    }
    setLoading(false);
    return false;
  };

  const logout = () => {
    Cookies.remove("token");
    if (typeof window !== "undefined") localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

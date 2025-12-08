"use client";

import { jwtDecode } from "jwt-decode";
import { createContext, useContext, useEffect, useState } from "react";

type UserPayload = {
  id: number;
  username: string;
  role: string;
  exp: number;
};

type AuthContextType = {
  user: UserPayload | null;
  loggedIn: boolean;
  ready: boolean;
  login: (token: string) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserPayload | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = jwtDecode<UserPayload>(token);
        if (decoded.exp * 1000 > Date.now()) {
          setUser(decoded);
        } else {
          localStorage.removeItem("token");
        }
      } catch {
        localStorage.removeItem("token");
      }
    }
    setReady(true);
  }, []);

  async function login(token: string) {
    localStorage.setItem("token", token);
    const decoded = jwtDecode<UserPayload>(token);
    setUser(decoded);
  }

  function logout() {
    cookieStore.delete("token");
    localStorage.removeItem("token");
    setUser(null);
    window.location.reload();
  }

  return (
    <AuthContext.Provider
      value={{ user, loggedIn: !!user, ready, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

// AuthContext - manages authentication state across the entire app
// Any component can call useAuth() to get the current user and auth functions
import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

// Create the context
const AuthContext = createContext(null);

// AuthProvider wraps the whole app and provides auth state
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);   // current logged-in user
  const [loading, setLoading] = useState(true); // true while checking localStorage

  // On app load, check if there's a saved token in localStorage
  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (token && savedUser) {
      // Restore the user session
      setUser(JSON.parse(savedUser));
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }

    setLoading(false);
  }, []);

  // login - saves token and user to localStorage and state
  const login = (token, userData) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    setUser(userData);
  };

  // logout - clears everything
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    delete api.defaults.headers.common["Authorization"];
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook - makes it easy to use auth in any component
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}

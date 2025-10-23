import { createContext, useContext, useState } from "react";

const API = "https://fsa-jwt-practice.herokuapp.com";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState();
  const [location, setLocation] = useState("GATE");

  const signup = async (username) => {
    try {
      const response = await fetch(`${API}/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          password: "default-password", // Using a default password since only username is required
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        setToken(result.token);
        setLocation("TABLET");
      } else {
        throw new Error(result.message || "Signup failed");
      }
    } catch (error) {
      throw new Error("Failed to signup: " + error.message);
    }
  };

  const authenticate = async () => {
    if (!token) {
      throw new Error("No token available for authentication");
    }

    try {
      const response = await fetch(`${API}/authenticate`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();
      
      if (result.success) {
        setLocation("TUNNEL");
      } else {
        throw new Error(result.message || "Authentication failed");
      }
    } catch (error) {
      throw new Error("Failed to authenticate: " + error.message);
    }
  };

  const value = { location, signup, authenticate };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw Error("useAuth must be used within an AuthProvider");
  return context;
}

import { createContext, useState, useEffect } from "react";
import hostelService from "@/api/hostelService";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // Restore session from localStorage so back-navigation can't bypass auth
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const isAuthenticated = !!(user && localStorage.getItem("token"));

  const login = (userData, token) => {
    setUser(userData);
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const updateUser = (newData) => {
    const updatedUser = { ...user, ...newData };
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  };

  /**
   * Auto-Discovery: If OWNER is logged in but hostelId is missing,
   * try to fetch it from the config to restore session state.
   */
  useEffect(() => {
    const syncHostelId = async () => {
      if (user?.role === "OWNER" && user?.id && !user?.hostelId) {
        try {
          // getConfig returns { data: { hostelId, name, ... }, status, message }
          const response = await hostelService.getConfig(user.id);
          if (response?.data?.hostelId) {
            updateUser({ hostelId: response.data.hostelId });
          }
        } catch (error) {
          // If 404 or other error, it just means property isn't setup yet (which is fine)
          console.log("Config sync check:", error.message);
        }
      }
    };

    syncHostelId();
  }, [user?.id, user?.role, user?.hostelId]);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

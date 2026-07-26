import { createContext, useState, useEffect, useContext } from "react";
import api from "../lib/axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkLoggedIn = async () => {
      const userStr = localStorage.getItem("bookloop_user");
      if (userStr) {
        try {
          const storedUser = JSON.parse(userStr);
          // Set user details in local state temporarily
          setUser(storedUser);
          
          // Verify with backend that token is still valid and fetch latest user info
          const res = await api.get("/auth/me");
          
          // Update local state with latest user details, keeping token
          const updatedUser = { ...res.data, token: storedUser.token };
          localStorage.setItem("bookloop_user", JSON.stringify(updatedUser));
          setUser(updatedUser);
        } catch (error) {
          console.error("Token verification failed, logging out...", error);
          localStorage.removeItem("bookloop_user");
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkLoggedIn();
  }, []);

  const login = async (Email, MatKhau) => {
    try {
      const res = await api.post("/auth/login", { Email, MatKhau });
      localStorage.setItem("bookloop_user", JSON.stringify(res.data));
      setUser(res.data);
      return { success: true };
    } catch (error) {
      console.error("Login error", error);
      return {
        success: false,
        message: error.response?.data?.message || "Đăng nhập thất bại",
      };
    }
  };

  const register = async (HoTen, Email, MatKhau, SDT, Diachi) => {
    try {
      const res = await api.post("/auth/register", {
        HoTen,
        Email,
        MatKhau,
        SDT,
        Diachi,
      });
      localStorage.setItem("bookloop_user", JSON.stringify(res.data));
      setUser(res.data);
      return { success: true };
    } catch (error) {
      console.error("Registration error", error);
      return {
        success: false,
        message: error.response?.data?.message || "Đăng ký thất bại",
      };
    }
  };

  const logout = () => {
    localStorage.removeItem("bookloop_user");
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    try {
      const res = await api.put("/users/profile", profileData);
      const updatedUser = { ...res.data, token: user?.token };
      localStorage.setItem("bookloop_user", JSON.stringify(updatedUser));
      setUser(updatedUser);
      return { success: true };
    } catch (error) {
      console.error("Update profile error", error);
      return {
        success: false,
        message: error.response?.data?.message || "Cập nhật hồ sơ thất bại",
      };
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

import { create } from "zustand";
import { toast } from "react-hot-toast";
import { axiosInstance } from "../../lib/axios";

export const useAuthStore = create((set) => ({
  user: null,
  allUsers: [],
  isFetchingUsers: false,
  isSigningUp: false,
  isLoggingUp: false,

  signup: async ({ fullName, email, password, city}) => {
    set({ isSigningUp: true });
    try {
      const response = await axiosInstance.post("/auth/signup", {
        fullName,
        email,
        password,
        city
      });
      set({ user: response.data });
      toast.success("User signup successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      set({ isSigningUp: false });
    }
  },

  login: async (email, password) => {
    set({ isLoggingUp: true });
    try {
      const response = await axiosInstance.post("/auth/login", {
        email,
        password,
      });
      set({ user: response.data });
      toast.success("User logged in successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      set({ isLoggingUp: false });
    }
  },

  logout: async () => {
    try {
      await axiosInstance.post("/auth/logout");
      set({ user: null });
      toast.success("Logout successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  },

  checkAuth: async () => {
    set({ checkingAuth: true });
    try {
      const response = await axiosInstance.get("/auth/profile");
      set({ user: response.data });
    } catch (error) {
      set({ user: null });

    } finally {
      set({ checkingAuth: false });
    }
  },

  fetchAllUsers: async () => {
    set({ isFetchingUsers: true });
    try {
      const response = await axiosInstance.get("/auth/all-users"); 
      
      set({ allUsers: response.data.user });
      
    } catch (error) {
      if (error.response && error.response.status === 404) {
         set({ allUsers: [] });
      }
      toast.error(error.response?.data?.msg || "Failed to fetch users");
      console.error("Error fetching users:", error);
    } finally {
      set({ isFetchingUsers: false });
    }
  },

}));

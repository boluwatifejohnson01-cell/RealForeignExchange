import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { User } from "../types";
import api from "../services/api";
import toast from "react-hot-toast";
import { STORAGE_KEY } from "../constants";

// declaring what the context will look like cause its typescript

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (updatedData: Partial<User>) => void;
}

// creating the context

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  //Set User

  const [user, setUser] = useState<User | null>(null);

  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const userStr = localStorage.getItem(STORAGE_KEY);

    if (userStr) {
      try {
        const savedUser: User = JSON.parse(userStr);
        setUser(savedUser);
      } catch (error) {
        localStorage.removeItem(STORAGE_KEY);
      }
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    const handleExpired = () => {
      setUser(null);
      localStorage.removeItem(STORAGE_KEY);
      toast.error("Session expired. Please log in again.");
    };

    window.addEventListener("auth:expired", handleExpired);
    return () => window.removeEventListener("auth:expired", handleExpired);
  }, []);

  // Login
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const { data } = await api.post<User>("/auth/login", { email, password });

      setUser(data);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

      toast.success(`Welcome back, ${data.name}! 📉`);
      return true;
    } catch (error: any) {
      const message = error.response?.data?.message || "Login Failed";
      toast.error(message);
      return false;
    }
  };

  // Register
  const register = async (
    name: string,
    email: string,
    password: string,
  ): Promise<boolean> => {
    try {
      const { data } = await api.post<User>("/auth/register", {
        name,
        email,
        password,
      });
      setUser(data);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

      toast.success(`Welcome to FX checker ${data.name}!`);
      return true;
    } catch (error: any) {
      const message = error.response?.data?.message || "Registration Failed";
      toast.error(message);
      return false;
    }
  };

  // Log Out
  const logout = (): void => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
    toast.success("Logout Successful!");
  };

  //Update User
  const updateUser = (updatedData: Partial<User>): void => {
    if (user) {
      const updated = { ...user, ...updatedData };
      setUser(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
  };

  // Creating the context
  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ---- CREATING CUSTOM HOOK SO I CAN USE THE CONTEXT EVERYWHERE
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be within AuthProvider");
  }
  return context;
};

export default AuthContext;

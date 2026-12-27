import { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../services/auth.api";

const AuthContext = createContext(null);

export const getRoleHome = (user) => {
  if (!user) return "/";
  return user.role === "admin" ? "/admin" : "/dashboard";
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const saveSession = (session) => {
    localStorage.setItem("krikbuzz_token", session.token);
    setUser(session.user);
  };

  const login = async (formData) => {
    const session = await authApi.login(formData);
    saveSession(session);
    return session.user;
  };

  const signup = async (formData) => {
    const session = await authApi.signup(formData);
    saveSession(session);
    return session.user;
  };

  const googleLogin = async (credential) => {
    const session = await authApi.googleLogin(credential);
    saveSession(session);
    return session.user;
  };

  const logout = () => {
    localStorage.removeItem("krikbuzz_token");
    setUser(null);
  };

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem("krikbuzz_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await authApi.me();
        setUser(response.user);
      } catch {
        localStorage.removeItem("krikbuzz_token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        googleLogin,
        logout,
        getRoleHome,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}

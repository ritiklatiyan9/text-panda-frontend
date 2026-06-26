// Auth context: holds the current session (role + user), persists the JWT, and
// exposes login/register/logout. Bootstraps from a stored token on load.
import { createContext, useContext, useEffect, useState } from "react";
import { api, setToken, getToken } from "./api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null); // { role, user }
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!getToken()) return setLoading(false);
      try {
        const res = await api.me();
        setSession({ role: res.role, user: res.user });
      } catch {
        setToken(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function login(email, password) {
    const res = await api.login(email, password);
    setToken(res.token);
    setSession({ role: res.role, user: res.user });
    return res.role;
  }

  async function register(payload) {
    const res = await api.register(payload);
    setToken(res.token);
    setSession({ role: res.role, user: res.user });
    return res.role;
  }

  function logout() {
    setToken(null);
    setSession(null);
  }

  async function refresh() {
    try {
      const res = await api.me();
      setSession({ role: res.role, user: res.user });
    } catch {
      /* ignore */
    }
  }

  return (
    <AuthContext.Provider value={{ session, loading, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

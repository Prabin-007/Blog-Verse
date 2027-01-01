import { useEffect, useState } from "react";
import api from "../utils/api";
import { AuthContext } from "./useAuth";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      try {
        const response = await api.get("/auth/me");
        // Someone may have signed in while this slow answer was on its way, so keep that user
        setUser((currentUser) => currentUser ?? response.data.user);
      } catch {
        // Visitors can still read everything, so the page carries on as signed out
      } finally {
        setIsLoading(false);
      }
    }
    loadUser();
  }, []);

  async function signOut() {
    await api.post("/auth/logout");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, setUser, isLoading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

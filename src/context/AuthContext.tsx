"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi, extractAuth } from "@/lib/api/endpoints";
import { tokenStore } from "@/lib/auth-storage";
import type { User } from "@/lib/types";

type AuthState = {
  user: User | null;
  status: "loading" | "authenticated" | "guest";
  login: (email: string, password: string) => Promise<void>;
  /** Store tokens returned by verify-email (or any auth call) and load the user. */
  acceptAuthResponse: (data: unknown) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthState["status"]>("loading");

  const refreshUser = useCallback(async () => {
    if (!tokenStore.getAccess()) {
      setUser(null);
      setStatus("guest");
      return;
    }
    try {
      setUser(await authApi.me());
      setStatus("authenticated");
    } catch {
      setUser(null);
      setStatus(tokenStore.getAccess() ? "authenticated" : "guest");
    }
  }, []);

  const acceptAuthResponse = useCallback(
    async (data: unknown) => {
      const { tokens, user: u } = extractAuth(data);
      if (!tokens) throw new Error("The server did not return a session. Please try logging in.");
      tokenStore.set(tokens.access_token, tokens.refresh_token);
      if (u) {
        setUser(u);
        setStatus("authenticated");
      } else {
        await refreshUser();
      }
    },
    [refreshUser],
  );

  const login = useCallback(
    async (email: string, password: string) => acceptAuthResponse(await authApi.login(email, password)),
    [acceptAuthResponse],
  );

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    setStatus("guest");
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial session restore from localStorage
    refreshUser();
    const onLogout = () => logout();
    window.addEventListener("planit:logout", onLogout);
    return () => window.removeEventListener("planit:logout", onLogout);
  }, [refreshUser, logout]);

  const value = useMemo(
    () => ({ user, status, login, acceptAuthResponse, logout, refreshUser }),
    [user, status, login, acceptAuthResponse, logout, refreshUser],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

export function displayName(user: User | null) {
  if (!user) return "";
  const full = [user.first_name, user.last_name].filter(Boolean).join(" ");
  return full || user.email.split("@")[0];
}

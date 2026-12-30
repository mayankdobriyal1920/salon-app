/**
 * Auth state store for SalonApp (customer context).
 * Exposes customer profile, auth status, login/logout and session restore.
 */

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import * as session from "@/lib/session";
import { publicApi } from "@/lib/api";

export interface Customer {
  id: string;
  fullName: string;
  phone: string;
}

interface AuthState {
  customer: Customer | null;
  status: "loading" | "authenticated" | "unauthenticated";
  login: (fullName: string, phone: string, googleIdToken: string) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
  refreshSession: (refreshToken: string) => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [status, setStatus] = useState<AuthState["status"]>("loading");

  const login = useCallback(
    async (fullName: string, phone: string, googleIdToken: string) => {
      const res = await publicApi.post<{
        token: string;
        refreshToken: string;
        customer: Customer;
      }>("/auth/google", { fullName, phone, googleIdToken });
      await session.setSession(res.token, res.refreshToken);
      setCustomer(res.customer);
      setStatus("authenticated");
    },
    []
  );

  const refreshSession = useCallback(
    async (refreshToken: string) => {
      const res = await publicApi.post<{
        token: string;
        refreshToken: string;
        customer: Customer;
      }>("/auth/refresh", { refreshToken });
      await session.setSession(res.token, res.refreshToken);
      setCustomer(res.customer);
      setStatus("authenticated");
    },
    []
  );

  const logout = useCallback(async () => {
    const { refreshToken } = await session.getSession();
    try {
      if (refreshToken) {
        await publicApi.post("/auth/logout", { refreshToken });
      }
    } catch {
      // ignore logout errors; always clear local state
    } finally {
      await session.clearSession();
      setCustomer(null);
      setStatus("unauthenticated");
    }
  }, []);

  const restoreSession = useCallback(async () => {
    const { token, refreshToken } = await session.getSession();
    if (!token) {
      setStatus("unauthenticated");
      return;
    }
    try {
      const res = await publicApi.get<{ customer: Customer }>("/me");
      setCustomer(res.customer);
      setStatus("authenticated");
    } catch {
      // session invalid — clear and try refresh
      try {
        if (refreshToken) {
          await refreshSession(refreshToken);
          return;
        }
      } catch {
        // fall through to unauthenticated
      }
      await session.clearSession();
      setStatus("unauthenticated");
    }
  }, [refreshSession]);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const value: AuthState = { customer, status, login, logout, restoreSession, refreshSession };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

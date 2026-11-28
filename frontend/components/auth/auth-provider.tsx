"use client";

import { GoogleOAuthProvider } from "@react-oauth/google";
import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getMe } from "@/lib/auth";
import { isUnauthorized, refreshSession } from "@/lib/auth-refresh";
import { useAuthStore } from "@/stores/auth-store";
import { useAuthRefresh } from "@/hooks/use-auth-refresh";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { user, setUser, setHydrated } = useAuthStore();
  const queryClient = useQueryClient();
  const previousUser = useRef(user);
  useAuthRefresh(Boolean(user));

  useEffect(() => {
    if (previousUser.current && !user) {
      queryClient.clear();
    }
    previousUser.current = user;
  }, [user, queryClient]);

  useEffect(() => {
    if (process.env.NODE_ENV === "development" && !GOOGLE_CLIENT_ID) {
      console.warn(
        "[AuthProvider] NEXT_PUBLIC_GOOGLE_CLIENT_ID is not set. Google OAuth will not work.",
      );
    }
  }, []);

  useEffect(() => {
    const hasSessionHint = document.cookie
      .split(";")
      .some((cookie) => cookie.trim() === "session_hint=1");
    if (!hasSessionHint) {
      setUser(null);
      setHydrated(true);
      return;
    }
    getMe()
      .then((user) => user ?? refreshSession())
      .then((user) => setUser(user))
      .catch((error) => {
        if (isUnauthorized(error)) {
          setUser(null);
        }
      })
      .finally(() => setHydrated(true));
  }, [setUser, setHydrated]);

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID || "no-client-id"}>
      {children}
    </GoogleOAuthProvider>
  );
}

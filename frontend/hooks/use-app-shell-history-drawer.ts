"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { create } from "zustand";
import { CONVERSATIONS_KEY } from "@/components/app-shell/history/conversation-cache";
import { groupConversations } from "@/components/app-shell/history/history-groups";
import { useHistorySearch } from "@/components/app-shell/history/use-history-search";
import {
  listConversations,
  searchConversations,
} from "@/lib/app-api/conversations";
import { useAppShellFocusTrap } from "./use-app-shell-focus-trap";
import { useAuthStore } from "@/stores/auth-store";
import { logoutApi } from "@/lib/auth";

interface HistoryDrawerOpenState {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const useHistoryDrawerOpen = create<HistoryDrawerOpenState>()((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));

export function useAppShellHistoryDrawer(open: boolean, close: () => void) {
  const ref = useRef<HTMLElement>(null);
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const search = useHistorySearch();
  const list = useQuery({
    queryKey: CONVERSATIONS_KEY,
    queryFn: listConversations,
    enabled: open,
  });
  const found = useQuery({
    queryKey: [...CONVERSATIONS_KEY, "search", search.term],
    queryFn: () => searchConversations(search.term),
    enabled: open && Boolean(search.term),
    placeholderData: keepPreviousData,
  });
  useAppShellFocusTrap(open, ref, close);
  const source = search.term ? found : list;
  const groups = groupConversations(source.data ?? []);
  const logOut = async () => {
    try {
      await logoutApi();
    } finally {
      setUser(null);
      close();
      router.push("/");
    }
  };
  return {
    ref,
    user,
    search,
    groups,
    isLoading: source.isLoading,
    isError: source.isError,
    refetch: source.refetch,
    logOut,
  };
}

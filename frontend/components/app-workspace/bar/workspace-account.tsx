"use client";

import AccountMenu from "@/components/landing/navbar/account-menu";
import lightStyles from "@/components/app-shell/account-light.module.css";
import { useAuthStore } from "@/stores/auth-store";
import bar from "./workspace-bar.module.css";

export function WorkspaceAccount() {
  const user = useAuthStore((state) => state.user);
  if (!user) {
    return null;
  }
  return (
    <div className={`${bar.account} ${lightStyles.scope}`} data-tour="account">
      <AccountMenu user={user} app surface="light" />
    </div>
  );
}

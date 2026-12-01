import AppLogo from "@/components/app-shell/app-logo";
import { clearActiveConversation } from "@/lib/active-conversation";
import bar from "./workspace-bar.module.css";

export function WorkspaceLockup() {
  return (
    <span className={bar.lockup}>
      <AppLogo newChat={clearActiveConversation} whiteSurface />
    </span>
  );
}

"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { chatHref, readActiveConversation } from "@/lib/active-conversation";

export function useChatHref() {
  const pathname = usePathname();
  const [href, setHref] = useState("/app");
  useEffect(() => {
    setHref(chatHref(readActiveConversation()));
  }, [pathname]);
  return href;
}

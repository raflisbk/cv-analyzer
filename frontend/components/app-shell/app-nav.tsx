"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/components/i18n/i18n-provider";
import { useChatHref } from "@/hooks/use-chat-href";
import styles from "./app-header.module.css";

const SECTIONS = ["chat", "cvs", "reports"];

function activeIndex(pathname: string): number {
  const section = pathname.split("/")[2] ?? "";
  return section === "" ? 0 : SECTIONS.indexOf(section);
}

export default function AppNav() {
  const pathname = usePathname();
  const { t } = useT();
  const chatHref = useChatHref();
  const active = activeIndex(pathname);
  return (
    <nav
      className={styles.nav}
      aria-label={t("app.header.nav")}
      data-tour="main-nav"
      style={{ "--nav-index": active } as React.CSSProperties}
    >
      {active >= 0 && <span className={styles.indicator} aria-hidden="true" />}
      {[
        [t("app.header.chat"), chatHref],
        [t("app.header.cvs"), "/app/cvs"],
        [t("app.header.reports"), "/app/reports"],
      ].map(([name, href], index) => (
        <Link
          key={href}
          href={href}
          aria-current={active === index ? "page" : undefined}
        >
          {name}
        </Link>
      ))}
    </nav>
  );
}

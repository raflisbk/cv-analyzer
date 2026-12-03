"use client";

import { useRef } from "react";
import type { ReactNode } from "react";
import HelpButton from "@/components/pathy/help-button";
import { useAppWorkspaceScrollAssist } from "@/hooks/use-app-workspace-scroll-assist";
import { ScrollMore } from "../scroll-more";
import styles from "./sidebar.module.css";

export function PaneFrame({
  title,
  subtitle,
  help,
  footer,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  help?: string;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const body = useRef<HTMLDivElement>(null);
  const scroll = useAppWorkspaceScrollAssist(body, title);
  return (
    <div className={styles.frame}>
      <header className={styles.head}>
        <div className={styles.titleRow}>
          <h2 className={styles.title}>
            {title}
            <span className={styles.dot}>.</span>
          </h2>
          {help && <HelpButton helpKey={help} />}
        </div>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </header>
      <div className={styles.bodyWrap}>
        <div className={styles.body} ref={body} tabIndex={0}>
          {children}
        </div>
        <ScrollMore visible={scroll.hasMore} onClick={scroll.scrollMore} />
      </div>
      {footer && <div className={styles.foot}>{footer}</div>}
    </div>
  );
}

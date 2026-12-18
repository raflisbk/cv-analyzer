"use client";

import Image from "next/image";
import Link from "next/link";
import { useT } from "@/components/i18n/i18n-provider";
import { pathyPoseSrc } from "@/lib/pathy/pose";
import shell from "@/components/app-shell/app-shell.module.css";
import empty from "@/components/app-shell/empty-state.module.css";

export default function AppNotFound() {
  const { t } = useT();
  return (
    <section className={shell.sheet}>
      <div className={empty.empty}>
        <Image
          src={pathyPoseSrc("surprised")}
          alt=""
          width={120}
          height={120}
          unoptimized
        />
        <h1>{t("app.notFound.title")}</h1>
        <p>{t("app.notFound.body")}</p>
        <Link className={`${shell.pill} ${shell.punk}`} href="/app">
          {t("app.notFound.back")}
        </Link>
      </div>
    </section>
  );
}

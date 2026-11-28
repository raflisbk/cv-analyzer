"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { RestoreActions } from "@/components/auth/restore-actions";
import { useT } from "@/components/i18n/i18n-provider";
import { useAuthRestore } from "@/hooks/use-auth-restore";
import { pathyPoseSrc } from "@/lib/pathy/pose";

function RestoreControls() {
  const { t } = useT();
  const { slow, retry, loginAgain } = useAuthRestore();
  if (!slow) {
    return null;
  }
  return (
    <RestoreActions
      message={t("auth.restore.slow")}
      onRetry={retry}
      onLogin={loginAgain}
    />
  );
}

export default function RestorePage() {
  const { t } = useT();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#fff4ee] text-[#1a0b07]">
      <Image
        src={pathyPoseSrc("think")}
        alt=""
        width={180}
        height={180}
        priority
      />
      <h1 className="text-center text-2xl font-bold">
        {t("auth.restore.title")}
      </h1>
      <noscript>
        <p className="text-center text-sm">{t("auth.restore.noscript")}</p>
        <Link className="underline" href="/">
          {t("auth.restore.loginLink")}
        </Link>
      </noscript>
      <Suspense>
        <RestoreControls />
      </Suspense>
    </main>
  );
}

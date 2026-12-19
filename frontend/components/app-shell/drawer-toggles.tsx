"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { useLanguageSwitch } from "@/hooks/use-language-switch";
import { useTheme } from "@/hooks/use-theme";
import { LOCALES } from "@/lib/i18n/locales";
import { THEMES } from "@/components/theme/theme-cookie";
import DrawerSegmented from "./drawer-segmented";
import styles from "./drawer-toggles.module.css";

export default function DrawerToggles() {
  const { t } = useT();
  const { theme, setTheme } = useTheme();
  const { locale, choose } = useLanguageSwitch();
  return (
    <div className={styles.toggles}>
      <DrawerSegmented
        label={t("app.drawer.theme")}
        value={theme}
        onChange={setTheme}
        options={THEMES.map((item) => ({
          value: item,
          label: t(`app.drawer.themes.${item}`),
        }))}
      />
      <DrawerSegmented
        label={t("app.drawer.language")}
        value={locale}
        onChange={choose}
        options={LOCALES.map((item) => ({
          value: item,
          label: item.toUpperCase(),
        }))}
      />
    </div>
  );
}

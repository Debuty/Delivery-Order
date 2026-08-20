"use client";

import { useTranslation } from "react-i18next";
import i18n from "@/i18n";
import { GlobeIcon } from "@/shared/icons";

type LanguageToggleButtonProps = {
  className?: string;
};

export function LanguageToggleButton({
  className = "",
}: LanguageToggleButtonProps) {
  const { t } = useTranslation();
  const isArabic = i18n.language?.toLowerCase().startsWith("ar");

  function handleToggle() {
    void i18n.changeLanguage(isArabic ? "en" : "ar");
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={
        isArabic ? t("common.switchToEnglish") : t("common.switchToArabic")
      }
      className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 ${className}`}
    >
      <GlobeIcon className="h-4 w-4 shrink-0" />
      <span>{isArabic ? "EN" : "AR"}</span>
    </button>
  );
}

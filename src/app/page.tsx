"use client";

import i18n from "@/i18n";
import { useTranslation } from "react-i18next";

export default function Home() {
  const { t } = useTranslation();

  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-semibold">{t("home.title")}</h1>
        <p className="text-gray-600">{t("home.subtitle")}</p>
        <div className="flex items-center justify-center gap-3">
          <button
            className="rounded border px-4 py-2"
            onClick={() => i18n.changeLanguage("en")}
            type="button"
          >
            {t("common.switchToEnglish")}
          </button>
          <button
            className="rounded border px-4 py-2"
            onClick={() => i18n.changeLanguage("ar")}
            type="button"
          >
            {t("common.switchToArabic")}
          </button>
        </div>
      </div>
    </main>
  );
}

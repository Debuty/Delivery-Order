"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import i18n from "@/i18n";
import { ROUTES } from "@/shared/constants/routes";

export default function Home() {
  const { t } = useTranslation();

  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <div className="max-w-md space-y-6 text-center">
        <h1 className="text-3xl font-semibold text-slate-900">{t("home.title")}</h1>
        <p className="text-slate-600">{t("home.subtitle")}</p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Link
            href={ROUTES.login}
            className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {t("auth.actions.signIn")}
          </Link>
          <Link
            href={ROUTES.register}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {t("auth.actions.createAccount")}
          </Link>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 border-t border-slate-200 pt-4">
          <Link
            href={ROUTES.merchant}
            className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-200"
          >
            {t("marketplace.nav.merchant")}
          </Link>
          <Link
            href={ROUTES.courier}
            className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-200"
          >
            {t("marketplace.nav.courier")}
          </Link>
        </div>
        <div className="flex justify-center gap-2">
          <button
            type="button"
            className="rounded border border-slate-300 px-3 py-1 text-xs"
            onClick={() => i18n.changeLanguage("en")}
          >
            {t("common.switchToEnglish")}
          </button>
          <button
            type="button"
            className="rounded border border-slate-300 px-3 py-1 text-xs"
            onClick={() => i18n.changeLanguage("ar")}
          >
            {t("common.switchToArabic")}
          </button>
        </div>
      </div>
    </main>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useLogoutMutation } from "@/features/auth/api/authApi";
import { AuthHydrator } from "@/providers/AuthHydrator";
import { ROUTES } from "@/shared/constants/routes";
import i18n from "@/i18n";

type DashboardShellProps = {
  children: ReactNode;
};

export function DashboardShell({ children }: DashboardShellProps) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const router = useRouter();
  const [logout, { isLoading }] = useLogoutMutation();

  async function handleLogout() {
    await logout().unwrap().catch(() => undefined);
    router.push(ROUTES.login);
  }

  const nav = [
    { href: ROUTES.merchant, label: t("marketplace.nav.merchant") },
    { href: ROUTES.courier, label: t("marketplace.nav.courier") },
  ];

  return (
    <>
      <AuthHydrator />
      <div className="min-h-screen bg-slate-50">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <Link href={ROUTES.home} className="text-lg font-semibold text-slate-900">
              {t("home.title")}
            </Link>
            <nav className="flex flex-wrap items-center gap-2">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    pathname === item.href
                      ? "bg-indigo-600 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <button
                type="button"
                className="rounded-lg border border-slate-300 px-2 py-1 text-xs"
                onClick={() => i18n.changeLanguage(i18n.language === "ar" ? "en" : "ar")}
              >
                {i18n.language === "ar"
                  ? t("common.switchToEnglish")
                  : t("common.switchToArabic")}
              </button>
              <button
                type="button"
                disabled={isLoading}
                onClick={() => void handleLogout()}
                className="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 disabled:opacity-50"
              >
                {t("marketplace.actions.logout")}
              </button>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
      </div>
    </>
  );
}

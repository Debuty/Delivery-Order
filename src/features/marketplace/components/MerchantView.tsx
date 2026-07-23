"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { StatusBadge } from "@/features/marketplace/components/StatusBadge";
import { DEMO_MERCHANT_ORDERS } from "@/features/marketplace/data/demoMerchantOrders";
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@/shared/icons";
import { ROUTES } from "@/shared/constants/routes";

const PAGE_SIZE = 4;

export function MerchantView() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);

  // const { isLoading: statsLoading } = useMerchantStatsQuery();

  const demoStats = {
    total: 1284,
    inTransit: 42,
    pendingArrival: 18,
    deliverySuccess: 98.4,
  };

  const totalPages = Math.ceil(DEMO_MERCHANT_ORDERS.length / PAGE_SIZE);
  const pageStart = (page - 1) * PAGE_SIZE;
  const pageRows = DEMO_MERCHANT_ORDERS.slice(pageStart, pageStart + PAGE_SIZE);

  const statCards = [
    {
      label: t("marketplace.stats.total"),
      value: demoStats.total.toLocaleString(),
      valueClassName: "text-slate-900",
    },
    {
      label: t("marketplace.stats.inTransit"),
      value: demoStats.inTransit.toLocaleString(),
      valueClassName: "text-blue-600",
    },
    {
      label: t("marketplace.stats.pendingArrival"),
      value: demoStats.pendingArrival.toLocaleString(),
      valueClassName: "text-orange-500",
    },
    {
      label: t("marketplace.stats.deliverySuccess"),
      value: `${demoStats.deliverySuccess}%`,
      valueClassName: "text-emerald-600",
    },
  ];

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 gap-7 lg:grid-cols-4 lg:gap-15">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className={`mt-1 text-2xl font-semibold ${card.valueClassName}`}>
              {card.value}
            </p>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-5">
          <h2 className="text-lg font-semibold text-slate-900">
            {t("marketplace.merchant.recentShipments")}
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              {t("marketplace.merchant.table.filter")}
            </button>
            <button
              type="button"
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              {t("marketplace.merchant.table.export")}
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm rtl:text-right">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3">
                  {t("marketplace.merchant.table.orderId")}
                </th>
                <th className="px-5 py-3">
                  {t("marketplace.merchant.table.route")}
                </th>
                <th className="px-5 py-3">
                  {t("marketplace.merchant.table.status")}
                </th>
                <th className="px-5 py-3">
                  {t("marketplace.merchant.table.dateTime")}
                </th>
                <th className="px-5 py-3 text-right rtl:text-left">
                  {t("marketplace.merchant.table.action")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pageRows.map((shipment) => (
                <tr key={shipment.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-4 font-semibold text-slate-900">
                    #{shipment.id}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="font-medium text-slate-900">
                          {shipment.origin}
                        </p>
                        <p className="text-xs text-slate-400">
                          {t("marketplace.merchant.table.origin")}
                        </p>
                      </div>
                      <ArrowRightIcon className="h-4 w-4 shrink-0 text-slate-300 rtl:rotate-180" />
                      <div>
                        <p className="font-medium text-slate-900">
                          {shipment.destination}
                        </p>
                        <p className="text-xs text-slate-400">
                          {t("marketplace.merchant.table.destination")}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={shipment.status} />
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-900">
                      {shipment.date}
                    </p>
                    <p className="text-xs text-slate-400">{shipment.time}</p>
                  </td>
                  <td className="px-5 py-4 text-right rtl:text-left">
                    <Link
                      href={ROUTES.merchantOrder(shipment.id)}
                      className="cursor-pointer text-sm font-semibold text-violet-600 transition hover:text-violet-800"
                    >
                      {t("marketplace.merchant.table.viewDetails")}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
          <p className="text-sm text-slate-500">
            {t("marketplace.merchant.table.showing", {
              from: pageStart + 1,
              to: Math.min(pageStart + PAGE_SIZE, DEMO_MERCHANT_ORDERS.length),
              total: DEMO_MERCHANT_ORDERS.length,
            })}
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              aria-label={t("marketplace.merchant.table.previousPage")}
              className="rounded-lg px-2.5 py-1.5 text-sm text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeftIcon className="h-4 w-4 rtl:rotate-180" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  p === page
                    ? "bg-violet-600 text-white"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              aria-label={t("marketplace.merchant.table.nextPage")}
              className="rounded-lg px-2.5 py-1.5 text-sm text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRightIcon className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

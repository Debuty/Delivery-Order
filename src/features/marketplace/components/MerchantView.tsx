"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useMerchantOrdersQuery,
  useMerchantStatsQuery,
} from "@/features/marketplace/api/marketplaceApi";
import { StatusBadge } from "@/features/marketplace/components/StatusBadge";
import type { Order, OrderStatus } from "@/features/marketplace/types";
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@/shared/icons";
import { ROUTES } from "@/shared/constants/routes";

const PAGE_SIZE = 5;

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "assigned",
  "picked_up",
  "in_transit",
  "delivered",
  "early_canceled",
];

function formatOrderDateTime(iso: string, locale: string) {
  const date = new Date(iso);
  return {
    date: new Intl.DateTimeFormat(locale, {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date),
    time: new Intl.DateTimeFormat(locale, {
      hour: "numeric",
      minute: "2-digit",
    }).format(date),
  };
}

function formatAddress(address: string | null, fallback: string) {
  const trimmed = address?.trim();
  return trimmed ? trimmed : fallback;
}

export function MerchantView() {
  const { t, i18n } = useTranslation();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "">("");

  const { data: statsRes, isLoading: statsLoading } = useMerchantStatsQuery();
  const stats = statsRes?.data;

  const {
    data: ordersRes,
    isLoading: ordersLoading,
    isFetching: ordersFetching,
  } = useMerchantOrdersQuery({
    page,
    pageSize: PAGE_SIZE,
    ...(statusFilter ? { status: statusFilter } : {}),
  });

  const orders = ordersRes?.data ?? [];
  const meta = ordersRes?.meta;
  const total = meta?.total ?? 0;
  const totalPages = meta?.totalPages ?? 0;
  const pageStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE;
  const pageEnd = Math.min(pageStart + orders.length, total);

  const formatStat = (value: number | undefined) =>
    statsLoading || value === undefined ? "…" : value.toLocaleString();

  const statCards = [
    {
      label: t("marketplace.stats.total"),
      value: formatStat(stats?.total),
      valueClassName: "text-slate-900",
    },
    {
      label: t("marketplace.stats.inTransit"),
      value: formatStat(stats?.inTransit),
      valueClassName: "text-blue-600",
    },
    {
      label: t("marketplace.stats.pendingArrival"),
      value: formatStat(stats?.pendingArrival),
      valueClassName: "text-orange-500",
    },
    {
      label: t("marketplace.stats.deliverySuccess"),
      value:
        statsLoading || stats?.deliverySuccess === undefined
          ? "…"
          : `${stats.deliverySuccess}%`,
      valueClassName: "text-emerald-600",
    },
  ];

  function handleStatusFilterChange(value: string) {
    setStatusFilter(value as OrderStatus | "");
    setPage(1);
  }

  function renderOrderRow(order: Order) {
    const { date, time } = formatOrderDateTime(order.createdAt, i18n.language);
    const origin = formatAddress(order.pickupAddress, "—");
    const destination = formatAddress(order.deliveryAddress, "—");

    return (
      <tr key={order.orderId} className="hover:bg-slate-50/60">
        <td className="px-5 py-4 font-semibold text-slate-900">
          #{order.orderId}
        </td>
        <td className="px-5 py-4">
          <div className="flex items-center gap-3">
            <div>
              <p className="font-medium text-slate-900">{origin}</p>
              <p className="text-xs text-slate-400">
                {t("marketplace.merchant.table.origin")}
              </p>
            </div>
            <ArrowRightIcon className="h-4 w-4 shrink-0 text-slate-300 rtl:rotate-180" />
            <div>
              <p className="font-medium text-slate-900">{destination}</p>
              <p className="text-xs text-slate-400">
                {t("marketplace.merchant.table.destination")}
              </p>
            </div>
          </div>
        </td>
        <td className="px-5 py-4">
          <StatusBadge
            status={order.status}
            label={t(`marketplace.orderStatuses.${order.status}`)}
          />
        </td>
        <td className="px-5 py-4">
          <p className="font-medium text-slate-900">{date}</p>
          <p className="text-xs text-slate-400">{time}</p>
        </td>
        <td className="px-5 py-4 text-right rtl:text-left">
          <Link
            href={ROUTES.merchantOrder(String(order.orderId))}
            className="cursor-pointer text-sm font-semibold text-violet-600 transition hover:text-violet-800"
          >
            {t("marketplace.merchant.table.viewDetails")}
          </Link>
        </td>
      </tr>
    );
  }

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
          <label className="flex items-center gap-2">
            <span className="sr-only">
              {t("marketplace.merchant.table.filterByStatus")}
            </span>
            <select
              value={statusFilter}
              onChange={(e) => handleStatusFilterChange(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 outline-none transition hover:bg-slate-50 focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            >
              <option value="">{t("marketplace.filters.all")}</option>
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {t(`marketplace.orderStatuses.${status}`)}
                </option>
              ))}
            </select>
          </label>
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
              {ordersLoading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-sm text-slate-500"
                  >
                    {t("marketplace.loading")}
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-sm text-slate-500"
                  >
                    {t("marketplace.empty")}
                  </td>
                </tr>
              ) : (
                orders.map(renderOrderRow)
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
          <p className="text-sm text-slate-500">
            {t("marketplace.merchant.table.showing", {
              from: total === 0 ? 0 : pageStart + 1,
              to: pageEnd,
              total,
            })}
            {ordersFetching && !ordersLoading ? " …" : null}
          </p>
          {totalPages > 1 ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={page <= 1 || ordersLoading}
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
                  disabled={ordersLoading}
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
                disabled={page >= totalPages || ordersLoading}
                onClick={() => setPage((p) => p + 1)}
                aria-label={t("marketplace.merchant.table.nextPage")}
                className="rounded-lg px-2.5 py-1.5 text-sm text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRightIcon className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

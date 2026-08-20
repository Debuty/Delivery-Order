"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useDriverBidDetailQuery,
  useDriverBidsQuery,
} from "@/features/marketplace/api/marketplaceApi";
import { MyBidCard } from "@/features/marketplace/components/CourierMyBids/MyBidCard";
import { PlaceBidModal } from "@/features/marketplace/components/CourierMarketplace/PlaceBidModal";
import type { Offer, OfferStatus } from "@/features/marketplace/types";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
} from "@/shared/icons";
import { ROUTES } from "@/shared/constants/routes";

const PAGE_SIZE = 3;

const OFFER_STATUSES: OfferStatus[] = [
  "pending",
  "countered",
  "accepted",
  "blocked",
  "withdrawn",
  "closed",
];

export function MyBidsView() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<OfferStatus | "">("");
  const [negotiateBid, setNegotiateBid] = useState<Offer | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { data, isLoading, isFetching } = useDriverBidsQuery({
    page,
    pageSize: PAGE_SIZE,
    ...(statusFilter ? { status: statusFilter } : {}),
  });

  const bids = data?.data ?? [];
  const meta = data?.meta;
  const total = meta?.total ?? 0;
  const totalPages = meta?.totalPages ?? 0;
  const pageStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE;
  const pageEnd = Math.min(pageStart + bids.length, total);

  const { data: negotiateDetailRes } = useDriverBidDetailQuery(
    negotiateBid?.offerId ?? 0,
    { skip: !negotiateBid },
  );
  const negotiateOrder = negotiateBid
    ? {
        orderId: negotiateBid.orderId,
        merchantOfferedPrice: negotiateBid.merchantOfferedPrice ?? 0,
        pickupAddress: negotiateDetailRes?.data.order.pickupAddress ?? null,
        deliveryAddress: negotiateDetailRes?.data.order.deliveryAddress ?? null,
        orderDescription:
          negotiateDetailRes?.data.order.orderDescription ?? null,
        offerStatus: negotiateBid.status,
      }
    : null;

  function handleStatusFilterChange(value: string) {
    setStatusFilter(value as OfferStatus | "");
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {t("marketplace.courier.myBidsPage.title")}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {t("marketplace.courier.myBidsPage.subtitle")}
          </p>
        </div>

        <label className="flex items-center gap-2">
          <span className="sr-only">
            {t("marketplace.courier.myBidsPage.filterByStatus")}
          </span>
          <select
            value={statusFilter}
            onChange={(e) => handleStatusFilterChange(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 outline-none transition hover:bg-slate-50 focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
          >
            <option value="">{t("marketplace.filters.all")}</option>
            {OFFER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {t(`marketplace.courier.myBidsPage.statuses.${status}`)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {successMessage ? (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {successMessage}
        </p>
      ) : null}

      {isLoading ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-12 text-center text-sm text-slate-500">
          {t("marketplace.loading")}
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3 lg:gap-6">
          {bids.map((bid) => (
            <MyBidCard
              key={bid.offerId}
              bid={bid}
              onNegotiate={() => setNegotiateBid(bid)}
            />
          ))}

          {!isLoading && bids.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-12 text-center text-sm text-slate-500">
              {t("marketplace.empty")}
            </div>
          ) : null}

          <Link
            href={ROUTES.courier}
            className="flex min-h-[16rem] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center transition hover:border-violet-300 hover:bg-violet-50/40"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-50 text-violet-600">
              <PlusIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {t("marketplace.courier.myBidsPage.exploreTitle")}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {t("marketplace.courier.myBidsPage.exploreSubtitle")}
              </p>
            </div>
          </Link>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {t("marketplace.merchant.table.showing", {
            from: total === 0 ? 0 : pageStart + 1,
            to: pageEnd,
            total,
          })}
          {isFetching && !isLoading ? " …" : null}
        </p>
        {totalPages > 1 ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page <= 1 || isLoading}
              onClick={() => setPage((current) => current - 1)}
              aria-label={t("marketplace.merchant.table.previousPage")}
              className="rounded-lg px-2.5 py-1.5 text-sm text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeftIcon className="h-4 w-4 rtl:rotate-180" />
            </button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  disabled={isLoading}
                  onClick={() => setPage(pageNumber)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    pageNumber === page
                      ? "bg-violet-600 text-white"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {pageNumber}
                </button>
              ),
            )}
            <button
              type="button"
              disabled={page >= totalPages || isLoading}
              onClick={() => setPage((current) => current + 1)}
              aria-label={t("marketplace.merchant.table.nextPage")}
              className="rounded-lg px-2.5 py-1.5 text-sm text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRightIcon className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>
        ) : null}
      </div>

      <PlaceBidModal
        open={negotiateBid !== null}
        order={negotiateOrder}
        onClose={() => setNegotiateBid(null)}
        onSuccess={() => setSuccessMessage(t("marketplace.courier.bidPlaced"))}
      />
    </div>
  );
}

"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useDriverOrdersQuery,
  usePlaceBidMutation,
} from "@/features/marketplace/api/marketplaceApi";
import { AvailableOrderCard } from "@/features/marketplace/components/CourierMarketplace/AvailableOrderCard";
import { PlaceBidModal } from "@/features/marketplace/components/CourierMarketplace/PlaceBidModal";
import { AuthAlert } from "@/features/auth/components/AuthAlert";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@/shared/icons";
import { parseApiError } from "@/shared/utils/parseApiError";

const PAGE_SIZE = 9;

export function AvailableOrdersView() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [acceptingOrderId, setAcceptingOrderId] = useState<number | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data, isLoading, isFetching } = useDriverOrdersQuery({
    page,
    pageSize: PAGE_SIZE,
  });
  const [placeBid] = usePlaceBidMutation();

  const orders = data?.data ?? [];
  const meta = data?.meta;
  const total = meta?.total ?? 0;
  const totalPages = meta?.totalPages ?? 0;
  const pageStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE;
  const pageEnd = Math.min(pageStart + orders.length, total);

  const selectedOrder =
    orders.find((order) => order.orderId === selectedOrderId) ?? null;

  async function handleAcceptMerchantPrice(
    orderId: number,
    merchantOfferedPrice: number,
  ) {
    setErrorMessage(null);
    setSuccessMessage(null);
    setAcceptingOrderId(orderId);
    try {
      await placeBid({ orderId, proposedPrice: merchantOfferedPrice }).unwrap();
      setSuccessMessage(t("marketplace.courier.bidPlaced"));
    } catch (error) {
      setErrorMessage(parseApiError(error));
    } finally {
      setAcceptingOrderId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          {t("marketplace.courier.marketplace.title")}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {t("marketplace.courier.marketplace.subtitle")}
        </p>
      </div>

      {successMessage ? (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {successMessage}
        </p>
      ) : null}
      {errorMessage ? <AuthAlert message={errorMessage} /> : null}

      {isLoading ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-12 text-center text-sm text-slate-500">
          {t("marketplace.loading")}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-12 text-center text-sm text-slate-500">
          {t("marketplace.empty")}
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3 lg:gap-6">
          {orders.map((order) => (
            <AvailableOrderCard
              key={order.orderId}
              order={order}
              onPlaceBid={setSelectedOrderId}
              onAcceptMerchantPrice={(orderId, price) =>
                void handleAcceptMerchantPrice(orderId, price)
              }
              isAcceptingPrice={acceptingOrderId === order.orderId}
            />
          ))}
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
          {totalPages > 0
            ? Array.from({ length: totalPages }, (_, index) => index + 1).map(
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
              )
            : null}
          <button
            type="button"
            disabled={page >= totalPages || totalPages === 0 || isLoading}
            onClick={() => setPage((current) => current + 1)}
            aria-label={t("marketplace.merchant.table.nextPage")}
            className="rounded-lg px-2.5 py-1.5 text-sm text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRightIcon className="h-4 w-4 rtl:rotate-180" />
          </button>
        </div>
      </div>

      <PlaceBidModal
        open={selectedOrder !== null}
        order={selectedOrder}
        onClose={() => setSelectedOrderId(null)}
        onSuccess={() => {
          setErrorMessage(null);
          setSuccessMessage(t("marketplace.courier.bidPlaced"));
        }}
      />
    </div>
  );
}

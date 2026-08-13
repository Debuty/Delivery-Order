"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useAcceptBidMutation,
  useMerchantBidsQuery,
} from "@/features/marketplace/api/marketplaceApi";
import { AssignedOrderPanel } from "@/features/marketplace/components/MerchantOrderDetails/AssignedOrderPanel";
import { CarrierBidsList } from "@/features/marketplace/components/MerchantOrderDetails/CarrierBidsList";
import { MarketInsightCard } from "@/features/marketplace/components/MerchantOrderDetails/MarketInsightCard";
import { OrderDetailsCard } from "@/features/marketplace/components/MerchantOrderDetails/OrderDetailsCard";
import type { Order } from "@/features/marketplace/types";
import {
  readMerchantOrder,
  stashMerchantOrder,
} from "@/features/marketplace/utils/merchantOrderCache";
import { ChevronLeftIcon } from "@/shared/icons";
import { parseApiError } from "@/shared/utils/parseApiError";
import { ROUTES } from "@/shared/constants/routes";

type MerchantOrderDetailsViewProps = {
  orderId: string;
};

export function MerchantOrderDetailsView({
  orderId,
}: MerchantOrderDetailsViewProps) {
  const { t } = useTranslation();
  const numericOrderId = Number(orderId);
  const [order, setOrder] = useState<Order | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [acceptedOfferId, setAcceptedOfferId] = useState<number | null>(null);
  const [acceptingOfferId, setAcceptingOfferId] = useState<number | null>(null);
  const [acceptError, setAcceptError] = useState<string | null>(null);
  const [acceptBid] = useAcceptBidMutation();

  useEffect(() => {
    setOrder(readMerchantOrder(orderId));
    setHydrated(true);
  }, [orderId]);

  const { data: bidsRes, isLoading: bidsLoading } = useMerchantBidsQuery(
    {
      orderId: numericOrderId,
      page: 1,
      pageSize: 50,
    },
    {
      skip: !Number.isInteger(numericOrderId) || numericOrderId <= 0 || !order,
    },
  );

  const bids = bidsRes?.data ?? [];
  const acceptedBid = useMemo(
    () =>
      bids.find((bid) => bid.status === "accepted") ??
      bids.find((bid) => bid.offerId === acceptedOfferId) ??
      null,
    [bids, acceptedOfferId],
  );

  const isAssigned =
    Boolean(acceptedBid) ||
    (order != null &&
      (order.status === "accepted" ||
        order.status === "in_progress" ||
        order.status === "completed"));

  if (!hydrated) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
        {t("marketplace.loading")}
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">
          {t("marketplace.merchant.orderDetails.notFoundTitle")}
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          {t("marketplace.merchant.orderDetails.notFoundBody", { orderId })}
        </p>
        <Link
          href={ROUTES.merchant}
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-violet-600 hover:text-violet-800"
        >
          <ChevronLeftIcon className="h-4 w-4 rtl:rotate-180" />
          {t("marketplace.merchant.orderDetails.backToOrders")}
        </Link>
      </div>
    );
  }

  const canAccept =
    order.status === "pending" && acceptedOfferId === null && !acceptedBid;

  async function handleAccept(offerId: number) {
    if (!canAccept || !order) return;
    setAcceptError(null);
    setAcceptingOfferId(offerId);
    try {
      const result = await acceptBid({
        orderId: order.orderId,
        offerId,
      }).unwrap();
      setAcceptedOfferId(offerId);
      setOrder(result.data.order);
      stashMerchantOrder(result.data.order);
    } catch (error) {
      setAcceptError(parseApiError(error));
    } finally {
      setAcceptingOfferId(null);
    }
  }

  return (
    <div className="space-y-5">
      <nav className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link
          href={ROUTES.merchant}
          className="font-medium text-slate-600 transition hover:text-violet-700"
        >
          {t("marketplace.merchant.orderDetails.breadcrumbOrders")}
        </Link>
        <span aria-hidden>/</span>
        <span className="font-semibold text-slate-900">#{order.orderId}</span>
      </nav>

      {acceptError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {acceptError}
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <div className="space-y-4">
          <OrderDetailsCard order={order} />
          {!isAssigned ? <MarketInsightCard order={order} /> : null}
        </div>

        {isAssigned && acceptedBid ? (
          <AssignedOrderPanel order={order} acceptedBid={acceptedBid} />
        ) : isAssigned && !acceptedBid && !bidsLoading ? (
          <section className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
            {t("marketplace.merchant.orderDetails.assigned.missingCarrier")}
          </section>
        ) : (
          <CarrierBidsList
            bids={bids}
            isLoading={bidsLoading}
            acceptedOfferId={acceptedOfferId}
            canAccept={canAccept}
            acceptingOfferId={acceptingOfferId}
            onAccept={(offerId) => void handleAccept(offerId)}
          />
        )}
      </div>
    </div>
  );
}

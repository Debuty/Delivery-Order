"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CarrierBidsList } from "@/features/marketplace/components/MerchantOrderDetails/CarrierBidsList";
import { MarketInsightCard } from "@/features/marketplace/components/MerchantOrderDetails/MarketInsightCard";
import { OrderDetailsCard } from "@/features/marketplace/components/MerchantOrderDetails/OrderDetailsCard";
import { getDemoMerchantOrder } from "@/features/marketplace/data/demoMerchantOrders";
import { ChevronLeftIcon } from "@/shared/icons";
import { ROUTES } from "@/shared/constants/routes";

type MerchantOrderDetailsViewProps = {
  orderId: string;
};

export function MerchantOrderDetailsView({
  orderId,
}: MerchantOrderDetailsViewProps) {
  const { t } = useTranslation();
  const order = getDemoMerchantOrder(orderId);
  const [acceptedBidId, setAcceptedBidId] = useState<string | null>(null);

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

  const canAccept = order.status === "pending" && acceptedBidId === null;

  function handleAccept(bidId: string) {
    if (!canAccept) return;
    console.log("Accept Bid:", { orderId: order!.id, bidId });
    setAcceptedBidId(bidId);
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
        <span className="font-semibold text-slate-900">#{order.id}</span>
      </nav>

      {acceptedBidId ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {t("marketplace.merchant.bidAccepted")}
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <div className="space-y-4">
          <OrderDetailsCard order={order} />
          <MarketInsightCard order={order} />
        </div>

        <CarrierBidsList
          bids={order.bids}
          acceptedBidId={acceptedBidId}
          canAccept={canAccept}
          onAccept={handleAccept}
        />
      </div>
    </div>
  );
}

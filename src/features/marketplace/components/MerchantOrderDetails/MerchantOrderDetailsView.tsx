"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useAcceptBidMutation,
  useBlockBidMutation,
  useCancelAssignmentAsMerchantMutation,
  useCounterBidMutation,
  useEarlyCancelOrderMutation,
  useMerchantBidsQuery,
  useMerchantOrderDetailQuery,
} from "@/features/marketplace/api/marketplaceApi";
import { AssignedOrderPanel } from "@/features/marketplace/components/MerchantOrderDetails/AssignedOrderPanel";
import { CarrierBidsList } from "@/features/marketplace/components/MerchantOrderDetails/CarrierBidsList";
import { MarketInsightCard } from "@/features/marketplace/components/MerchantOrderDetails/MarketInsightCard";
import { OrderDetailsCard } from "@/features/marketplace/components/MerchantOrderDetails/OrderDetailsCard";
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
  const isValidOrderId =
    Number.isInteger(numericOrderId) && numericOrderId > 0;

  const [acceptingOfferId, setAcceptingOfferId] = useState<number | null>(null);
  const [busyOfferId, setBusyOfferId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const {
    data: detailRes,
    isLoading: orderLoading,
    isError: orderError,
  } = useMerchantOrderDetailQuery(numericOrderId, {
    skip: !isValidOrderId,
  });

  const order = detailRes?.data.order ?? null;
  const assignmentId = detailRes?.data.assignmentId ?? null;
  const isAssigned = assignmentId != null;

  const [acceptBid] = useAcceptBidMutation();
  const [counterBid] = useCounterBidMutation();
  const [blockBid] = useBlockBidMutation();
  const [earlyCancelOrder, { isLoading: earlyCanceling }] =
    useEarlyCancelOrderMutation();
  const [cancelAssignment, { isLoading: cancelingAssignment }] =
    useCancelAssignmentAsMerchantMutation();

  const { data: bidsRes, isLoading: bidsLoading } = useMerchantBidsQuery(
    {
      orderId: numericOrderId,
      page: 1,
      pageSize: 50,
    },
    { skip: !isValidOrderId || !order },
  );

  const bids = bidsRes?.data ?? [];
  const acceptedBid = useMemo(
    () => bids.find((bid) => bid.status === "accepted") ?? null,
    [bids],
  );

  if (!isValidOrderId || orderLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
        {t("marketplace.loading")}
      </div>
    );
  }

  if (orderError || !order) {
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

  const canNegotiate = order.status === "pending" && !isAssigned;

  async function handleAccept(offerId: number) {
    if (!canNegotiate || !order) return;
    setActionError(null);
    setActionMessage(null);
    setAcceptingOfferId(offerId);
    try {
      await acceptBid({
        orderId: order.orderId,
        offerId,
      }).unwrap();
      setActionMessage(t("marketplace.merchant.bidAccepted"));
    } catch (error) {
      setActionError(parseApiError(error));
    } finally {
      setAcceptingOfferId(null);
    }
  }

  async function handleCounter(offerId: number, merchantCounterPrice: number) {
    if (!canNegotiate || !order) return;
    setActionError(null);
    setActionMessage(null);
    setBusyOfferId(offerId);
    try {
      await counterBid({
        orderId: order.orderId,
        offerId,
        merchantCounterPrice,
      }).unwrap();
      setActionMessage(t("marketplace.merchant.orderDetails.counterSent"));
    } catch (error) {
      setActionError(parseApiError(error));
    } finally {
      setBusyOfferId(null);
    }
  }

  async function handleBlock(offerId: number) {
    if (!canNegotiate || !order) return;
    setActionError(null);
    setActionMessage(null);
    setBusyOfferId(offerId);
    try {
      await blockBid({ orderId: order.orderId, offerId }).unwrap();
      setActionMessage(t("marketplace.merchant.orderDetails.bidBlocked"));
    } catch (error) {
      setActionError(parseApiError(error));
    } finally {
      setBusyOfferId(null);
    }
  }

  async function handleEarlyCancel() {
    if (!order || order.status !== "pending") return;
    setActionError(null);
    setActionMessage(null);
    try {
      await earlyCancelOrder({ orderId: order.orderId }).unwrap();
      setActionMessage(t("marketplace.merchant.orderDetails.earlyCanceled"));
    } catch (error) {
      setActionError(parseApiError(error));
    }
  }

  async function handleCancelAssignment() {
    if (!assignmentId) return;
    setActionError(null);
    setActionMessage(null);
    try {
      await cancelAssignment({ assignmentId }).unwrap();
      setActionMessage(t("marketplace.merchant.orderDetails.assignmentCanceled"));
    } catch (error) {
      setActionError(parseApiError(error));
    }
  }

  return (
    <div className="space-y-5">
      <nav className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={ROUTES.merchant}
            className="font-medium text-slate-600 transition hover:text-violet-700"
          >
            {t("marketplace.merchant.orderDetails.breadcrumbOrders")}
          </Link>
          <span aria-hidden>/</span>
          <span className="font-semibold text-slate-900">#{order.orderId}</span>
        </div>
        {canNegotiate ? (
          <button
            type="button"
            disabled={earlyCanceling}
            onClick={() => void handleEarlyCancel()}
            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
          >
            {t("marketplace.merchant.orderDetails.earlyCancel")}
          </button>
        ) : null}
      </nav>

      {actionError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {actionError}
        </div>
      ) : null}
      {actionMessage ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {actionMessage}
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <div className="space-y-4">
          <OrderDetailsCard order={order} />
          {!isAssigned ? <MarketInsightCard order={order} /> : null}
        </div>

        {isAssigned && acceptedBid ? (
          <AssignedOrderPanel
            order={order}
            acceptedBid={acceptedBid}
            assignmentId={assignmentId}
            canceling={cancelingAssignment}
            onCancelAssignment={() => void handleCancelAssignment()}
          />
        ) : isAssigned && !acceptedBid && !bidsLoading ? (
          <section className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
            {t("marketplace.merchant.orderDetails.assigned.missingCarrier")}
          </section>
        ) : (
          <CarrierBidsList
            bids={bids}
            isLoading={bidsLoading}
            acceptedOfferId={acceptedBid?.offerId ?? null}
            canNegotiate={canNegotiate}
            acceptingOfferId={acceptingOfferId}
            busyOfferId={busyOfferId}
            onAccept={(offerId) => void handleAccept(offerId)}
            onCounter={(offerId, price) => void handleCounter(offerId, price)}
            onBlock={(offerId) => void handleBlock(offerId)}
          />
        )}
      </div>
    </div>
  );
}

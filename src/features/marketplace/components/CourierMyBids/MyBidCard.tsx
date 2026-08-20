"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useCancelAssignmentAsDriverMutation,
  useDriverBidDetailQuery,
  usePlaceBidMutation,
  useUpdateAssignmentStatusMutation,
  useWithdrawBidMutation,
} from "@/features/marketplace/api/marketplaceApi";
import { StatusBadge } from "@/features/marketplace/components/StatusBadge";
import type {
  AssignmentStatus,
  Offer,
  OfferStatus,
} from "@/features/marketplace/types";
import { PackageIcon } from "@/shared/icons";
import { formatEgp } from "@/shared/utils/helpers";
import { parseApiError } from "@/shared/utils/parseApiError";

type MyBidCardProps = {
  bid: Offer;
  onNegotiate?: () => void;
};

const NEXT_STATUS: Partial<
  Record<AssignmentStatus, "picked_up" | "in_transit" | "delivered">
> = {
  assigned: "picked_up",
  picked_up: "in_transit",
  in_transit: "delivered",
};

const statusStyles: Record<OfferStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  countered: "bg-orange-100 text-orange-800",
  accepted: "bg-emerald-100 text-emerald-700",
  blocked: "bg-red-100 text-red-700",
  withdrawn: "bg-slate-100 text-slate-600",
  closed: "bg-slate-100 text-slate-600",
};

function formatDate(iso: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
}

function PriceCell({
  label,
  amount,
  emphasized = false,
  language,
}: {
  label: string;
  amount: number;
  emphasized?: boolean;
  language: string;
}) {
  return (
    <div className="rounded-xl bg-slate-50 px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p
        className={`mt-0.5 text-sm font-bold ${
          emphasized ? "text-emerald-600" : "text-slate-900"
        }`}
      >
        {formatEgp(amount, language)}
      </p>
    </div>
  );
}

export function MyBidCard({ bid, onNegotiate }: MyBidCardProps) {
  const { t, i18n } = useTranslation();
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const isClosed =
    bid.status === "closed" ||
    bid.status === "blocked" ||
    bid.status === "withdrawn";
  const isAccepted = bid.status === "accepted";
  const isOpen = bid.status === "pending" || bid.status === "countered";
  const hasMerchantCounter = bid.merchantCounterPrice != null;
  const merchantLatestPrice = hasMerchantCounter
    ? bid.merchantCounterPrice
    : bid.merchantOfferedPrice;
  const showOriginalPrice =
    !hasMerchantCounter && bid.merchantOfferedPrice != null;

  const { data: detailRes, isLoading: detailLoading } = useDriverBidDetailQuery(
    bid.offerId,
    {
      skip: !isAccepted,
    },
  );
  const [withdrawBid, { isLoading: withdrawing }] = useWithdrawBidMutation();
  const [placeBid, { isLoading: acceptingCounter }] = usePlaceBidMutation();
  const [updateStatus, { isLoading: updating }] =
    useUpdateAssignmentStatusMutation();
  const [cancelAssignment, { isLoading: cancelingAssignment }] =
    useCancelAssignmentAsDriverMutation();

  const assignment = detailRes?.data.assignment ?? null;
  const nextStatus = assignment ? NEXT_STATUS[assignment.status] : undefined;
  const canCancelAssignment =
    assignment != null &&
    (assignment.status === "assigned" ||
      assignment.status === "picked_up" ||
      assignment.status === "in_transit");

  async function handleWithdraw() {
    setError(null);
    setMessage(null);
    try {
      await withdrawBid({ offerId: bid.offerId }).unwrap();
      setMessage(t("marketplace.courier.bidWithdrawn"));
    } catch (err) {
      setError(parseApiError(err));
    }
  }

  async function handleAcceptMerchantPrice() {
    if (bid.merchantCounterPrice == null) return;
    setError(null);
    setMessage(null);
    try {
      await placeBid({
        orderId: bid.orderId,
        proposedPrice: bid.merchantCounterPrice,
      }).unwrap();
      setMessage(t("marketplace.courier.bidPlaced"));
    } catch (err) {
      setError(parseApiError(err));
    }
  }

  async function handleStatus(
    assignmentId: number,
    status: "picked_up" | "in_transit" | "delivered",
  ) {
    setError(null);
    setMessage(null);
    try {
      await updateStatus({ assignmentId, status }).unwrap();
      setMessage(t("marketplace.courier.statusUpdated"));
    } catch (err) {
      setError(parseApiError(err));
    }
  }

  async function handleCancelAssignment(assignmentId: number) {
    setError(null);
    setMessage(null);
    try {
      await cancelAssignment({ assignmentId }).unwrap();
      setMessage(t("marketplace.courier.assignmentCanceled"));
    } catch (err) {
      setError(parseApiError(err));
    }
  }

  return (
    <article
      className={`flex min-h-0 min-w-0 flex-col rounded-2xl border bg-white p-4 shadow-sm ${
        isClosed ? "border-slate-200 opacity-75" : "border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${statusStyles[bid.status]}`}
        >
          {t(`marketplace.courier.myBidsPage.statuses.${bid.status}`)}
        </span>
        <p className="text-xs font-medium text-slate-400">
          {t("marketplace.courier.myBidsPage.orderId", { id: bid.orderId })}
        </p>
      </div>

      <div className="mt-5 min-w-0 space-y-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {t("marketplace.courier.myBidsPage.notes")}
          </p>
          <div className="scrollbar-modern mt-1 flex max-h-24 min-w-0 items-start gap-1.5 overflow-y-auto overflow-x-hidden rounded-xl bg-slate-50 px-2.5 py-2">
            <PackageIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
            <p className="min-w-0 flex-1 break-words text-sm font-medium leading-relaxed text-slate-800">
              {bid.deliveryNotes?.trim() ||
                t("marketplace.courier.myBidsPage.noNotes")}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-2">
            {showOriginalPrice ? (
              <PriceCell
                label={t("marketplace.courier.myBidsPage.originalListedPrice")}
                amount={bid.merchantOfferedPrice!}
                language={i18n.language}
              />
            ) : merchantLatestPrice != null ? (
              <PriceCell
                label={t("marketplace.courier.myBidsPage.merchantLatestPrice")}
                amount={merchantLatestPrice}
                language={i18n.language}
              />
            ) : null}
            <PriceCell
              label={t("marketplace.courier.myBidsPage.courierLatestPrice")}
              amount={bid.proposedPrice}
              emphasized={isAccepted}
              language={i18n.language}
            />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {t("marketplace.courier.myBidsPage.date")}
            </p>
            <p className="mt-1 text-sm font-medium text-slate-800">
              {formatDate(bid.createdAt, i18n.language)}
            </p>
          </div>
        </div>

        {isAccepted ? (
          <div className="rounded-xl bg-slate-50 px-3 py-2">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {t("marketplace.courier.assignment")}
            </p>
            {detailLoading ? (
              <p className="mt-1 text-xs text-slate-500">
                {t("marketplace.loading")}
              </p>
            ) : assignment ? (
              <div className="mt-1">
                <StatusBadge status={assignment.status} />
              </div>
            ) : (
              <p className="mt-1 text-xs text-slate-500">
                {t("marketplace.courier.waitingAssignment")}
              </p>
            )}
          </div>
        ) : null}
      </div>

      {error ? <p className="mt-3 text-xs text-red-600">{error}</p> : null}
      {message ? (
        <p className="mt-3 text-xs text-emerald-700">{message}</p>
      ) : null}

      <div className="mt-auto flex items-end justify-end gap-3 border-t border-slate-100 pt-4">
        {isClosed ? null : isOpen ? (
          <div className="flex flex-wrap items-end justify-end gap-2">
            {bid.status === "countered" && bid.merchantCounterPrice != null ? (
              <button
                type="button"
                disabled={acceptingCounter || withdrawing}
                onClick={() => void handleAcceptMerchantPrice()}
                className="rounded-xl border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-60"
              >
                {acceptingCounter
                  ? t("marketplace.loading")
                  : t("marketplace.courier.placeBid.acceptMerchantPrice")}
              </button>
            ) : null}
            {onNegotiate ? (
              <button
                type="button"
                onClick={onNegotiate}
                disabled={acceptingCounter}
                className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
              >
                {bid.status === "countered"
                  ? t("marketplace.courier.placeBid.rebid")
                  : t("marketplace.courier.placeBid.update")}
              </button>
            ) : null}
            <button
              type="button"
              disabled={withdrawing || acceptingCounter}
              onClick={() => void handleWithdraw()}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              {t("marketplace.courier.withdrawBid")}
            </button>
          </div>
        ) : isAccepted ? (
          <div className="flex flex-col items-end gap-2">
            {nextStatus && assignment ? (
              <button
                type="button"
                disabled={updating}
                onClick={() =>
                  void handleStatus(assignment.assignmentId, nextStatus)
                }
                className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
              >
                {t(`marketplace.courier.actions.${nextStatus}`)}
              </button>
            ) : assignment?.status === "delivered" ? (
              <p className="text-xs font-semibold text-emerald-700">
                {t("marketplace.courier.delivered")}
              </p>
            ) : null}
            {canCancelAssignment ? (
              <button
                type="button"
                disabled={cancelingAssignment}
                onClick={() =>
                  void handleCancelAssignment(assignment.assignmentId)
                }
                className="rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
              >
                {t("marketplace.courier.cancelAssignment")}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}

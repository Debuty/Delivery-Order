"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useDriverBidsQuery,
  useDriverBidDetailQuery,
  useDriverOrdersQuery,
  usePlaceBidMutation,
  useUpdateAssignmentStatusMutation,
} from "@/features/marketplace/api/marketplaceApi";
import { StatusBadge } from "@/features/marketplace/components/StatusBadge";
import type { AssignmentStatus } from "@/features/marketplace/types";
import { AuthAlert } from "@/features/auth/components/AuthAlert";
import { ArrowRightIcon } from "@/shared/icons";
import { parseApiError } from "@/shared/utils/parseApiError";

const NEXT_STATUS: Partial<
  Record<AssignmentStatus, "picked_up" | "in_transit" | "delivered">
> = {
  assigned: "picked_up",
  picked_up: "in_transit",
  in_transit: "delivered",
};

export function CourierView() {
  const { t } = useTranslation();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedOfferId, setSelectedOfferId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");

  const { data: ordersRes, isLoading: ordersLoading } = useDriverOrdersQuery({});
  const { data: bidsRes, isLoading: bidsLoading } = useDriverBidsQuery({});
  const { data: detailRes } = useDriverBidDetailQuery(selectedOfferId ?? 0, {
    skip: !selectedOfferId,
  });
  const [placeBid, { isLoading: placing }] = usePlaceBidMutation();
  const [updateStatus, { isLoading: updating }] =
    useUpdateAssignmentStatusMutation();

  const orders = ordersRes?.data ?? [];
  const bids = bidsRes?.data ?? [];
  const detail = detailRes?.data;

  async function handlePlaceBid(orderId: number, proposedPrice: number) {
    setError(null);
    setMessage(null);
    try {
      await placeBid({
        orderId,
        proposedPrice,
        deliveryNotes: notes.trim() || undefined,
      }).unwrap();
      setMessage(t("marketplace.courier.bidPlaced"));
      setNotes("");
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

  const assignment = detail?.assignment;
  const nextStatus = assignment ? NEXT_STATUS[assignment.status] : undefined;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          {t("marketplace.courier.title")}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{t("marketplace.courier.subtitle")}</p>
      </div>

      {message ? (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{message}</p>
      ) : null}
      {error ? <AuthAlert message={error} /> : null}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-medium text-slate-900">
          {t("marketplace.courier.availableOrders")}
        </h2>
        <div className="mt-3">
          <label className="text-sm font-medium text-slate-700">
            {t("marketplace.fields.bidNotes")}
          </label>
          <textarea
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t("marketplace.courier.notesPlaceholder")}
          />
        </div>
        {ordersLoading ? (
          <p className="mt-4 text-sm text-slate-500">{t("marketplace.loading")}</p>
        ) : orders.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">{t("marketplace.empty")}</p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {orders.map((order) => (
              <li
                key={order.orderId}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <div>
                  <p className="font-medium text-slate-900">
                    #{order.orderId} · {order.merchantOfferedPrice}
                  </p>
                  <p className="flex items-center gap-1.5 text-sm text-slate-600">
                    <span>{order.pickupAddress ?? "—"}</span>
                    <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-slate-400 rtl:rotate-180" />
                    <span>{order.deliveryAddress ?? "—"}</span>
                  </p>
                </div>
                {order.hasMyBid ? (
                  <span className="text-xs font-medium text-emerald-700">
                    {t("marketplace.courier.alreadyBid")}
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={placing}
                    onClick={() =>
                      void handlePlaceBid(order.orderId, order.merchantOfferedPrice)
                    }
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {t("marketplace.courier.placeBid.action")}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-medium text-slate-900">
          {t("marketplace.courier.myBids")}
        </h2>
        {bidsLoading ? (
          <p className="mt-4 text-sm text-slate-500">{t("marketplace.loading")}</p>
        ) : bids.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">{t("marketplace.empty")}</p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {bids.map((bid) => (
              <li key={bid.offerId} className="py-3">
                <button
                  type="button"
                  className="flex w-full flex-wrap items-center justify-between gap-2 text-left"
                  onClick={() =>
                    setSelectedOfferId(
                      selectedOfferId === bid.offerId ? null : bid.offerId,
                    )
                  }
                >
                  <span className="font-medium text-slate-900">
                    {t("marketplace.courier.bidLine", {
                      orderId: bid.orderId,
                      price: bid.proposedPrice,
                    })}
                  </span>
                  <StatusBadge status={bid.status} />
                </button>
              </li>
            ))}
          </ul>
        )}

        {selectedOfferId && detail ? (
          <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-900">
              {t("marketplace.courier.orderDetail", { id: detail.order.orderId })}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              <StatusBadge status={detail.order.status} />
            </p>
            {assignment ? (
              <div className="mt-3 space-y-2">
                <p className="text-sm text-slate-600">
                  {t("marketplace.courier.assignment")}{" "}
                  <StatusBadge status={assignment.status} />
                </p>
                {nextStatus ? (
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() =>
                      void handleStatus(assignment.assignmentId, nextStatus)
                    }
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {t(`marketplace.courier.actions.${nextStatus}`)}
                  </button>
                ) : (
                  <p className="text-sm text-emerald-700">
                    {t("marketplace.courier.delivered")}
                  </p>
                )}
              </div>
            ) : detail.status === "accepted" ? (
              <p className="mt-2 text-sm text-slate-500">
                {t("marketplace.courier.waitingAssignment")}
              </p>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}

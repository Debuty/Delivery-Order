"use client";

import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { useTranslation } from "react-i18next";
import {
  PlaceBidForm,
  type PlaceBidTarget,
} from "@/features/marketplace/components/CourierMarketplace/PlaceBidForm";
import { CloseIcon } from "@/shared/icons";

type PlaceBidModalProps = {
  open: boolean;
  order: PlaceBidTarget | null;
  onClose: () => void;
  onSuccess?: () => void;
};

export function PlaceBidModal({
  open,
  order,
  onClose,
  onSuccess,
}: PlaceBidModalProps) {
  const { t } = useTranslation();
  const titleKey =
    order?.offerStatus === "countered"
      ? "marketplace.courier.placeBid.rebid"
      : order?.offerStatus === "pending"
        ? "marketplace.courier.placeBid.update"
        : "marketplace.courier.placeBid.title";

  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-slate-900/40" aria-hidden="true" />

      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4">
        <DialogPanel className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <DialogTitle className="text-xl font-bold tracking-tight text-slate-900">
              {t(titleKey)}
            </DialogTitle>
            <button
              type="button"
              onClick={onClose}
              aria-label={t("marketplace.courier.placeBid.close")}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-50 hover:text-slate-600"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          {order ? (
            <PlaceBidForm
              order={order}
              onClose={onClose}
              onSuccess={onSuccess}
            />
          ) : null}
        </DialogPanel>
      </div>
    </Dialog>
  );
}

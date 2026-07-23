"use client";

import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { useTranslation } from "react-i18next";
import { PostLoadForm } from "@/features/marketplace/components/PostLoadModal/PostLoadForm";
import { CloseIcon } from "@/shared/icons";

type PostLoadModalProps = {
  open: boolean;
  onClose: () => void;
};

export function PostLoadModal({ open, onClose }: PostLoadModalProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-slate-900/40" aria-hidden="true" />

      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4">
        <DialogPanel className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <DialogTitle className="text-2xl font-bold tracking-tight text-slate-900">
                {t("marketplace.postLoad.title")}
              </DialogTitle>
              <p className="mt-1 text-sm text-slate-500">
                {t("marketplace.postLoad.subtitle")}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t("marketplace.postLoad.close")}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-50 hover:text-slate-600"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          <PostLoadForm onClose={onClose} />
        </DialogPanel>
      </div>
    </Dialog>
  );
}

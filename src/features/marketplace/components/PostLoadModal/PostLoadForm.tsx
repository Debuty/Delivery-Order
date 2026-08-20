"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type {
  InputHTMLAttributes,
  ReactNode,
  Ref,
  TextareaHTMLAttributes,
} from "react";
import { forwardRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useCreateMerchantOrderMutation } from "@/features/marketplace/api/marketplaceApi";
import {
  postLoadFormSchema,
  toCreateOrderPayload,
  type PostLoadFormValues,
} from "@/features/marketplace/schemas";
import {
  ClockIcon,
  DistanceIcon,
  InfoIcon,
  LocationIcon,
  MapIcon,
  PriceIcon,
} from "@/shared/icons";
import { parseApiError } from "@/shared/utils/parseApiError";

type PostLoadFormProps = {
  onClose: () => void;
};

type FormFieldBaseProps = {
  label: string;
  error?: string;
  icon?: ReactNode;
};

type FormFieldProps = FormFieldBaseProps &
  (
    | ({ multiline?: false } & InputHTMLAttributes<HTMLInputElement>)
    | ({ multiline: true } & TextareaHTMLAttributes<HTMLTextAreaElement>)
  );

const FormField = forwardRef<
  HTMLInputElement | HTMLTextAreaElement,
  FormFieldProps
>(function FormField(
  { label, error, icon, id, className = "", multiline, ...rest },
  ref,
) {
  const fieldId = id ?? rest.name;

  const controlClassName = `w-full rounded-xl border bg-white py-2.5 ${
    icon ? "pl-10" : "pl-3"
  } pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 ${
    error
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-slate-200"
  } ${className}`;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={fieldId}
        className="text-xs font-semibold uppercase tracking-wide text-slate-500"
      >
        {label}
      </label>
      <div className="relative">
        {icon ? (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </span>
        ) : null}
        {multiline ? (
          <textarea
            ref={ref as Ref<HTMLTextAreaElement>}
            id={fieldId}
            className={`resize-none ${controlClassName}`}
            aria-invalid={error ? true : undefined}
            {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input
            ref={ref as Ref<HTMLInputElement>}
            id={fieldId}
            className={controlClassName}
            aria-invalid={error ? true : undefined}
            {...(rest as InputHTMLAttributes<HTMLInputElement>)}
          />
        )}
      </div>
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
});

export function PostLoadForm({ onClose }: PostLoadFormProps) {
  const { t } = useTranslation();
  const [apiError, setApiError] = useState<string | null>(null);
  const [createOrder, { isLoading }] = useCreateMerchantOrderMutation();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PostLoadFormValues>({
    resolver: zodResolver(postLoadFormSchema),
    defaultValues: {
      pickupLocation: "",
      dropoffLocation: "",
      description: "",
      specialInstructions: "",
    },
  });

  const submitting = isSubmitting || isLoading;

  const onSubmit = handleSubmit(async (values) => {
    setApiError(null);
    try {
      await createOrder(toCreateOrderPayload(values)).unwrap();
      onClose();
    } catch (error) {
      setApiError(parseApiError(error));
    }
  });

  function handleSaveDraft() {
    // Draft persistence not implemented yet.
  }

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit} noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label={t("marketplace.postLoad.fields.pickupLocation")}
          type="text"
          placeholder={t("marketplace.postLoad.placeholders.pickupLocation")}
          icon={<LocationIcon className="h-4 w-4" />}
          error={errors.pickupLocation?.message}
          {...register("pickupLocation")}
        />
        <FormField
          label={t("marketplace.postLoad.fields.dropoffLocation")}
          type="text"
          placeholder={t("marketplace.postLoad.placeholders.dropoffLocation")}
          icon={<MapIcon className="h-4 w-4" />}
          error={errors.dropoffLocation?.message}
          {...register("dropoffLocation")}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FormField
          label={t("marketplace.postLoad.fields.merchantOfferedPrice")}
          type="number"
          step="0.01"
          min="0"
          inputMode="decimal"
          placeholder="100.00"
          icon={<PriceIcon className="h-4 w-4" />}
          error={errors.merchantOfferedPrice?.message}
          {...register("merchantOfferedPrice", { valueAsNumber: true })}
        />
        <FormField
          label={t("marketplace.postLoad.fields.estimatedDistance")}
          type="number"
          step="any"
          min="0"
          inputMode="decimal"
          placeholder="25"
          icon={<DistanceIcon className="h-4 w-4" />}
          error={errors.estimatedDistance?.message}
          {...register("estimatedDistance", { valueAsNumber: true })}
        />
        <FormField
          label={t("marketplace.postLoad.fields.estimatedDuration")}
          type="number"
          step="any"
          min="0"
          inputMode="decimal"
          placeholder="2"
          icon={<ClockIcon className="h-4 w-4" />}
          error={errors.estimatedDuration?.message}
          {...register("estimatedDuration", { valueAsNumber: true })}
        />
      </div>

      <FormField
        label={t("marketplace.postLoad.fields.requestedPickupTime")}
        type="datetime-local"
        icon={<ClockIcon className="h-4 w-4" />}
        error={errors.requestedPickupTime?.message}
        {...register("requestedPickupTime")}
      />

      <FormField
        multiline
        label={t("marketplace.postLoad.fields.description")}
        rows={3}
        placeholder={t("marketplace.postLoad.placeholders.description")}
        error={errors.description?.message}
        {...register("description")}
      />

      <FormField
        multiline
        label={t("marketplace.postLoad.fields.specialInstructions")}
        rows={2}
        placeholder={t("marketplace.postLoad.placeholders.specialInstructions")}
        error={errors.specialInstructions?.message}
        {...register("specialInstructions")}
      />

      <div className="flex gap-3 rounded-xl bg-violet-50 px-4 py-3 text-sm text-violet-800">
        <InfoIcon className="h-5 w-5 shrink-0" />
        <p>{t("marketplace.postLoad.infoBanner")}</p>
      </div>

      {apiError ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {apiError}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={handleSaveDraft}
          disabled={submitting}
          className="cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60"
        >
          {t("marketplace.postLoad.saveDraft")}
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="cursor-pointer rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {t("marketplace.postLoad.postOrder")}
        </button>
      </div>
    </form>
  );
}

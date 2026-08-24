"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useRegisterMutation } from "@/features/auth/api/authApi";
import { AuthAlert } from "@/features/auth/components/AuthAlert";
import { LanguageToggleButton } from "@/features/auth/components/LanguageToggleButton";
import type { UserType } from "@/features/auth/types";
import { getPostAuthRoute } from "@/features/auth/utils/getPostAuthRoute";
import { parseAuthError } from "@/features/auth/utils/parseAuthError";
import { ROUTES } from "@/shared/constants/routes";
import {
  CarrierIcon,
  CheckIcon,
  EmailIcon,
  LockIcon,
  MerchantIcon,
  PhoneIcon,
  UserIcon,
} from "@/shared/icons";
import {
  registerFormSchema,
  type RegisterFormOutput,
  type RegisterFormValues,
} from "@/shared/validation/authSchemas";

const PROFILE_OPTIONS: {
  value: UserType;
  icon: "merchant" | "carrier";
}[] = [
  { value: "merchant", icon: "merchant" },
  { value: "driver", icon: "carrier" },
];

function CheckBadge() {
  return (
    <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-violet-600 text-white">
      <CheckIcon className="h-3 w-3" />
    </span>
  );
}

type IconFieldProps = {
  label: string;
  error?: string;
  icon: ReactNode;
} & InputHTMLAttributes<HTMLInputElement>;

function IconField({ label, error, icon, id, className = "", ...inputProps }: IconFieldProps) {
  const fieldId = id ?? inputProps.name;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          {icon}
        </span>
        <input
          id={fieldId}
          className={`w-full rounded-xl border bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-50 ${
            error ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-slate-200"
          } ${className}`}
          aria-invalid={error ? true : undefined}
          {...inputProps}
        />
      </div>
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}

export function RegisterForm() {
  const { t } = useTranslation();
  const router = useRouter();
  const [registerUser, { isLoading }] = useRegisterMutation();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues, unknown, RegisterFormOutput>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      fullName: "",
      phoneNumber: "",
      email: "",
      password: "",
      userType: "merchant",
      acceptTerms: false as unknown as true,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setApiError(null);

    try {
      const { acceptTerms: _acceptTerms, ...payload } = values;
      const result = await registerUser(payload).unwrap();
      router.push(getPostAuthRoute(result.user.userType));
    } catch (err) {
      setApiError(parseAuthError(err));
    }
  });

  const submitting = isLoading || isSubmitting;

  return (
    <section className="mx-auto flex w-full max-w-lg max-h-[calc(100dvh-3rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8">
      <div className="mb-3 flex shrink-0 justify-end sm:mb-4">
        <LanguageToggleButton />
      </div>
      <header className="mb-6 shrink-0 text-center sm:mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {t("auth.register.title")}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {t("auth.register.subtitle")}
        </p>
      </header>

      <form
        className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto"
        onSubmit={onSubmit}
        noValidate
      >
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t("auth.register.selectProfile")}
          </p>
          <Controller
            name="userType"
            control={control}
            render={({ field }) => (
              <div className="grid grid-cols-2 gap-3">
                {PROFILE_OPTIONS.map((option) => {
                  const selected = field.value === option.value;
                  const Icon = option.icon === "merchant" ? MerchantIcon : CarrierIcon;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => field.onChange(option.value)}
                      className={`relative rounded-xl border-2 p-4 text-left transition ${
                        selected
                          ? "border-violet-600 bg-violet-50/40"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      {selected ? <CheckBadge /> : null}
                      <span
                        className={`mb-3 inline-flex rounded-lg p-2 ${
                          selected ? "bg-violet-100 text-violet-700" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <Icon className="h-6 w-6" />
                      </span>
                      <span className="block text-sm font-semibold text-slate-900">
                        {t(`auth.userType.${option.value}`)}
                      </span>
                      <span className="mt-1 block text-xs leading-snug text-slate-500">
                        {t(`auth.register.profileDescription.${option.value}`)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          />
          {errors.userType?.message ? (
            <p className="mt-1 text-xs text-red-600">{errors.userType.message}</p>
          ) : null}
        </div>

        <IconField
          label={t("auth.fields.fullName")}
          autoComplete="name"
          placeholder="John Doe"
          icon={<UserIcon className="h-4 w-4" />}
          error={errors.fullName?.message}
          {...register("fullName")}
        />

        <IconField
          label={t("auth.fields.workEmail")}
          type="email"
          autoComplete="email"
          placeholder="john@logistics.com"
          icon={<EmailIcon className="h-4 w-4" />}
          error={errors.email?.message}
          {...register("email")}
        />

        <IconField
          label={t("auth.fields.phoneNumber")}
          type="tel"
          autoComplete="tel"
          placeholder="01000000000"
          icon={<PhoneIcon className="h-4 w-4" />}
          error={errors.phoneNumber?.message}
          {...register("phoneNumber")}
        />

        <div>
          <IconField
            label={t("auth.fields.password")}
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            icon={<LockIcon className="h-4 w-4" />}
            error={errors.password?.message}
            {...register("password")}
          />
          <p className="mt-1.5 text-xs text-slate-400">{t("auth.register.passwordHint")}</p>
        </div>

        <label className="flex items-start gap-2.5 text-sm text-slate-600">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
            {...register("acceptTerms")}
          />
          <span>
            {t("auth.register.termsPrefix")}{" "}
            <span className="font-medium text-violet-600">{t("auth.register.termsOfService")}</span>{" "}
            {t("auth.register.termsAnd")}{" "}
            <span className="font-medium text-violet-600">{t("auth.register.privacyPolicy")}</span>.
          </span>
        </label>
        {errors.acceptTerms?.message ? (
          <p className="-mt-3 text-xs text-red-600">{errors.acceptTerms.message}</p>
        ) : null}

        {apiError ? <AuthAlert message={apiError} /> : null}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? t("auth.actions.creatingAccount") : t("auth.register.submit")}
        </button>

        <p className="text-center text-sm text-slate-600">
          {t("auth.register.hasAccount")}{" "}
          <Link href={ROUTES.login} className="font-semibold text-violet-600 hover:underline">
            {t("auth.register.loginHere")}
          </Link>
        </p>
      </form>
    </section>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useRegisterMutation } from "@/features/auth/api/authApi";
import { AuthAlert } from "@/features/auth/components/AuthAlert";
import type { UserType } from "@/features/auth/types";
import { getPostAuthRoute } from "@/features/auth/utils/getPostAuthRoute";
import { parseAuthError } from "@/features/auth/utils/parseAuthError";
import { ROUTES } from "@/shared/constants/routes";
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

function UserIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 20.25a8.25 8.25 0 0115 0"
      />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
      />
    </svg>
  );
}

function EmailIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25H4.5a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0l-7.5-4.615a2.25 2.25 0 01-1.07-1.916V6.75"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M16.5 10.5V7.875a4.5 4.5 0 10-9 0V10.5m-.75 0h10.125A1.125 1.125 0 0121 11.625v7.125A1.125 1.125 0 0119.875 19.875H4.125A1.125 1.125 0 013 18.75V11.625a1.125 1.125 0 011.125-1.125z"
      />
    </svg>
  );
}

function MerchantIcon() {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M3.75 21h16.5M4.5 9.75V21m15-11.25V21M9 21V9.75a3 3 0 016 0V21M4.5 9.75l7.5-4.875 7.5 4.875"
      />
    </svg>
  );
}

function CarrierIcon() {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375A1.125 1.125 0 012.25 17.625V9.75m0 0h19.5M2.25 9.75V6.375A1.125 1.125 0 013.375 5.25h2.25m13.5 4.5V6.375A1.125 1.125 0 0119.5 5.25h2.25M6 5.25h3.75"
      />
    </svg>
  );
}

function CheckBadge() {
  return (
    <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-violet-600 text-white">
      <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4.5 12.75l6 6 9-13.5" />
      </svg>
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
    <section className="mx-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          {t("auth.register.title")}
        </h1>
        <p className="mt-2 text-sm text-slate-500">{t("auth.register.subtitle")}</p>
      </header>

      <form className="flex flex-col gap-5" onSubmit={onSubmit} noValidate>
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
                        <Icon />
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
          icon={<UserIcon />}
          error={errors.fullName?.message}
          {...register("fullName")}
        />

        <IconField
          label={t("auth.fields.workEmail")}
          type="email"
          autoComplete="email"
          placeholder="john@logistics.com"
          icon={<EmailIcon />}
          error={errors.email?.message}
          {...register("email")}
        />

        <IconField
          label={t("auth.fields.phoneNumber")}
          type="tel"
          autoComplete="tel"
          placeholder="01000000000"
          icon={<PhoneIcon />}
          error={errors.phoneNumber?.message}
          {...register("phoneNumber")}
        />

        <div>
          <IconField
            label={t("auth.fields.password")}
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            icon={<LockIcon />}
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

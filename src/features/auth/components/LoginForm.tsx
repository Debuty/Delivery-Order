"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLoginMutation } from "@/features/auth/api/authApi";
import { AuthAlert } from "@/features/auth/components/AuthAlert";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { AuthField } from "@/features/auth/components/AuthField";
import { getPostAuthRoute } from "@/features/auth/utils/getPostAuthRoute";
import { parseAuthError } from "@/features/auth/utils/parseAuthError";
import { ROUTES } from "@/shared/constants/routes";
import {
  loginFormSchema,
  type LoginFormValues,
} from "@/shared/validation/authSchemas";

export function LoginForm() {
  const { t } = useTranslation();
  const router = useRouter();
  const [login, { isLoading }] = useLoginMutation();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      mode: "phone",
      phoneNumber: "",
      email: "",
      password: "",
    },
  });

  const mode = watch("mode");

  function switchMode(nextMode: LoginFormValues["mode"]) {
    setValue("mode", nextMode);
    clearErrors();
  }

  const onSubmit = handleSubmit(async (values) => {
    setApiError(null);

    try {
      const result = await login({
        password: values.password,
        ...(values.mode === "phone"
          ? { phoneNumber: values.phoneNumber }
          : { email: values.email }),
      }).unwrap();

      router.push(getPostAuthRoute(result.user.userType));
    } catch (err) {
      setApiError(parseAuthError(err));
    }
  });

  const submitting = isLoading || isSubmitting;

  return (
    <AuthCard title={t("auth.login.title")} subtitle={t("auth.login.subtitle")}>
      <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
        <input type="hidden" {...register("mode")} />

        <div className="flex gap-2 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition ${
              mode === "phone" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
            onClick={() => switchMode("phone")}
          >
            {t("auth.login.phoneTab")}
          </button>
          <button
            type="button"
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition ${
              mode === "email" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
            onClick={() => switchMode("email")}
          >
            {t("auth.login.emailTab")}
          </button>
        </div>

        {mode === "phone" ? (
          <AuthField
            label={t("auth.fields.phoneNumber")}
            type="tel"
            autoComplete="tel"
            placeholder="01000000000"
            error={errors.phoneNumber?.message}
            {...register("phoneNumber")}
          />
        ) : (
          <AuthField
            label={t("auth.fields.email")}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register("email")}
          />
        )}

        <AuthField
          label={t("auth.fields.password")}
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />

        {apiError ? <AuthAlert message={apiError} /> : null}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? t("auth.actions.signingIn") : t("auth.actions.signIn")}
        </button>

        <p className="text-center text-sm text-slate-600">
          {t("auth.login.noAccount")}{" "}
          <Link href={ROUTES.register} className="font-medium text-indigo-600 hover:underline">
            {t("auth.actions.createAccount")}
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}

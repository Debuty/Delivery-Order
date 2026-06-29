"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useRegisterMutation } from "@/features/auth/api/authApi";
import { AuthAlert } from "@/features/auth/components/AuthAlert";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { AuthField } from "@/features/auth/components/AuthField";
import { AuthSelectField } from "@/features/auth/components/AuthSelectField";
import type { UserType } from "@/features/auth/types";
import { getPostAuthRoute } from "@/features/auth/utils/getPostAuthRoute";
import { parseAuthError } from "@/features/auth/utils/parseAuthError";
import { ROUTES } from "@/shared/constants/routes";
import {
  registerSchema,
  type RegisterFormOutput,
  type RegisterFormValues,
} from "@/shared/validation/authSchemas";

const USER_TYPES: UserType[] = ["merchant", "driver"];

export function RegisterForm() {
  const { t } = useTranslation();
  const router = useRouter();
  const [registerUser, { isLoading }] = useRegisterMutation();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues, unknown, RegisterFormOutput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      phoneNumber: "",
      email: "",
      password: "",
      userType: "merchant",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setApiError(null);

    try {
      const result = await registerUser(values).unwrap();

      router.push(getPostAuthRoute(result.user.userType));
    } catch (err) {
      setApiError(parseAuthError(err));
    }
  });

  const submitting = isLoading || isSubmitting;

  return (
    <AuthCard title={t("auth.register.title")} subtitle={t("auth.register.subtitle")}>
      <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
        <AuthField
          label={t("auth.fields.fullName")}
          autoComplete="name"
          error={errors.fullName?.message}
          {...register("fullName")}
        />

        <AuthField
          label={t("auth.fields.phoneNumber")}
          type="tel"
          autoComplete="tel"
          placeholder="01000000000"
          error={errors.phoneNumber?.message}
          {...register("phoneNumber")}
        />

        <AuthField
          label={t("auth.fields.emailOptional")}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <AuthSelectField
          label={t("auth.fields.accountType")}
          error={errors.userType?.message}
          {...register("userType")}
        >
          {USER_TYPES.map((type) => (
            <option key={type} value={type}>
              {t(`auth.userType.${type}`)}
            </option>
          ))}
        </AuthSelectField>

        <AuthField
          label={t("auth.fields.password")}
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />

        {apiError ? <AuthAlert message={apiError} /> : null}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? t("auth.actions.creatingAccount") : t("auth.actions.createAccount")}
        </button>

        <p className="text-center text-sm text-slate-600">
          {t("auth.register.hasAccount")}{" "}
          <Link href={ROUTES.login} className="font-medium text-indigo-600 hover:underline">
            {t("auth.actions.signIn")}
          </Link>
        </p>
        
      </form>
    </AuthCard>
  );
}

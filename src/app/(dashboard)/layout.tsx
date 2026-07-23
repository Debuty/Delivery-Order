import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { mapUserTypeToDashboardRole } from "@/features/auth/utils/mapUserTypeToDashboardRole";
import { DashboardShell } from "@/features/dashboard/components/DashboardShell";
import { getSession } from "@/server/auth/requireAuth";
import { ROUTES } from "@/shared/constants/routes";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect(ROUTES.login);
  }

  return (
    <DashboardShell role={mapUserTypeToDashboardRole(session.userType)}>
      {children}
    </DashboardShell>
  );
}

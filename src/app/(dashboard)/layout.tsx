import type { ReactNode } from "react";
import { DashboardShell } from "@/features/marketplace/components/DashboardShell";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}

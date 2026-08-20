import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex h-dvh flex-col items-center justify-center overflow-hidden bg-slate-50 px-4 py-6">
      {children}
    </main>
  );
}

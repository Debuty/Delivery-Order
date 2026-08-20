import { RegisterForm } from "@/features/auth/components/RegisterForm";

export default function HomePage() {
  return (
    <main className="flex h-dvh flex-col items-center justify-center overflow-hidden bg-slate-50 px-4 py-6">
      <RegisterForm />
    </main>
  );
}

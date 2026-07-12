import { RegisterForm } from "@/features/auth/components/RegisterForm";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
      <RegisterForm />
    </main>
  );
}

import { Suspense } from "react";
import AppShell from "@/components/AppShell";

export default function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0a0d14]" />}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
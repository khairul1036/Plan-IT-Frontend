import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthDialogProvider } from "@/components/auth/AuthDialog";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { DashboardLoading } from "@/components/loading/Dashboard";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <AuthDialogProvider>
      <Header />
      <main className="flex-1 bg-[#f7f9fb]">
        <Suspense fallback={<DashboardLoading />}>
          {children}
        </Suspense>
      </main>
      <Footer />
    </AuthDialogProvider>
  );
}

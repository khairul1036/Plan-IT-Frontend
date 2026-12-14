import { AuthDialogProvider } from "@/components/auth/AuthDialog";
import { Suspense } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileTabBar from "@/components/layout/MobileTabBar";
import ChatButton from "@/components/ui/ChatButton";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthDialogProvider>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <ChatButton />
      <Suspense fallback={null}>
        <MobileTabBar />
      </Suspense>
    </AuthDialogProvider>
  );
}

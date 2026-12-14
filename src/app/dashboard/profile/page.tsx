"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import { useRouter } from "next/navigation";
import { CheckCircle2, LogOut, Mail, User } from "lucide-react";
import PageTitle from "@/components/dashboard/PageTitle";
import { Button } from "@/components/ui/Button";
import { displayName, useAuth } from "@/context/AuthContext";
import { formatDate, initials } from "@/lib/format";

export default function Page() {
  return <DashboardShell><ProfilePage /></DashboardShell>;
}

function ProfilePage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const name = displayName(user) || "Traveler";

  const rows = [
    { icon: User, label: "Name", value: [user?.first_name, user?.last_name].filter(Boolean).join(" ") || "—" },
    { icon: Mail, label: "Email", value: user?.email },
    { icon: CheckCircle2, label: "Email verified", value: user?.email_verified == null ? "—" : user.email_verified ? "Yes" : "No" },
  ];
  if (user?.created_at) rows.push({ icon: CheckCircle2, label: "Member since", value: formatDate(user.created_at) });

  return (
    <>
      <PageTitle title="My profile" subtitle="Your personal details and email verification status." />
      <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
        <div className="flex items-center gap-4 bg-gradient-to-r from-ink to-[#244970] p-5 text-white sm:p-8">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-coral text-lg sm:size-14 font-extrabold">{initials(name)}</span>
          <div>
            <p className="text-xl font-extrabold sm:text-2xl">{name}</p>
            <p className="mt-1 text-sm text-white/90">{user?.email}</p>
          </div>
        </div>
        <dl className="divide-y divide-ink/[0.07]">
          {rows.map(({ icon: Icon, label, value }) => (
            <div key={label} className="grid grid-cols-[20px_1fr] items-center gap-x-3 gap-y-1 px-5 py-5 sm:grid-cols-[20px_160px_1fr] sm:px-8">
              <dt className="col-span-2 flex items-center gap-3 text-sm font-semibold text-ink/70">
                <Icon aria-hidden className="h-5 w-5 text-coral" />{label}
              </dt>
              <dd className="col-start-2 text-[15px] font-bold text-ink sm:col-start-3">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="border-t border-ink/[0.07] p-5 sm:px-8">
          <Button variant="outline" onClick={() => { logout(); router.push("/"); }}>
            <LogOut className="h-4 w-4" /> Log out
          </Button>
        </div>
      </div>
    </>
  );
}

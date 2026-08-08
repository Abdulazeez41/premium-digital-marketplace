"use client";

import { usePathname } from "next/navigation";

import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { BackButton } from "@/components/layout/back-button";

export function DashboardLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const showBackButton = pathname !== "/dashboard";

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <DashboardSidebar pathname={pathname} />
      <div>
        {showBackButton ? <BackButton /> : null}
        {children}
      </div>
    </div>
  );
}
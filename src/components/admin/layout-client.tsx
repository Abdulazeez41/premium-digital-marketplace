"use client";

import { usePathname } from "next/navigation";

import { AdminSidebar } from "@/components/admin/sidebar";
import { BackButton } from "@/components/layout/back-button";

export function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const showBackButton = pathname !== "/admin";

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <AdminSidebar pathname={pathname} />
      <div>
        {showBackButton ? <BackButton /> : null}
        {children}
      </div>
    </div>
  );
}
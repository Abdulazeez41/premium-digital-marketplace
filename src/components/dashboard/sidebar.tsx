import Link from "next/link";

import { DASHBOARD_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function DashboardSidebar({ pathname }: { pathname: string }) {
  return (
    <aside className="sidebar-panel rounded-[28px] border p-4 shadow-sm">
      <nav className="grid gap-2">
        {DASHBOARD_LINKS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "sidebar-link rounded-2xl px-4 py-3 text-sm font-medium transition-colors",
              pathname === item.href ? "sidebar-link-active" : "sidebar-link-muted",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
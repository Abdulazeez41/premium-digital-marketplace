import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Premium Digital Marketplace home"
      className={cn("inline-flex items-center", className)}
    >
      <span className="brand-logo-frame liquid-glass flex h-14 w-[180px] items-center justify-center rounded-[22px] px-3 py-2 transition-transform hover:scale-[1.02] sm:w-[210px]">
        <Image
          src="/logo.png"
          alt="Premium Digital Marketplace"
          width={220}
          height={120}
          priority
          className="h-full w-full object-contain"
        />
      </span>
    </Link>
  );
}

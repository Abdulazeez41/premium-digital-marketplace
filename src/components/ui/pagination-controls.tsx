"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemLabel?: string;
}

export function PaginationControls({
  currentPage,
  totalPages,
  totalItems,
  itemLabel = "items",
}: PaginationControlsProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalPages <= 1) {
    return totalItems > 0 ? (
      <p className="text-xs text-[#666666]">
        Showing {totalItems} {itemLabel}
      </p>
    ) : null;
  }

  const createPageHref = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (page <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(page));
    }
    const queryString = params.toString();
    return queryString ? `${pathname}?${queryString}` : pathname;
  };

  // Compute visible page numbers
  const pages: (number | "ellipsis")[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "ellipsis") {
      pages.push("ellipsis");
    }
  }

  return (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-[#ECECEC] pt-6 sm:flex-row">
      <p className="text-xs text-[#666666]">
        Page <span className="font-semibold text-[#1F1F1F]">{currentPage}</span>{" "}
        of <span className="font-semibold text-[#1F1F1F]">{totalPages}</span>{" "}
        ({totalItems} {itemLabel})
      </p>

      <div className="flex items-center gap-1.5">
        {currentPage > 1 ? (
          <Button asChild variant="outline" size="sm">
            <Link href={createPageHref(currentPage - 1)}>
              <ChevronLeft className="mr-1 h-4 w-4" />
              Previous
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            <ChevronLeft className="mr-1 h-4 w-4" />
            Previous
          </Button>
        )}

        <div className="flex items-center gap-1">
          {pages.map((entry, idx) =>
            entry === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-2 text-xs text-[#666666]"
              >
                &hellip;
              </span>
            ) : entry === currentPage ? (
              <span
                key={entry}
                className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-[#7A1F2B] px-2.5 text-xs font-semibold text-white"
              >
                {entry}
              </span>
            ) : (
              <Link
                key={entry}
                href={createPageHref(entry)}
                className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-[#ECECEC] bg-white px-2.5 text-xs font-medium text-[#1F1F1F] hover:bg-[#F4F4F5] transition-colors"
              >
                {entry}
              </Link>
            ),
          )}
        </div>

        {currentPage < totalPages ? (
          <Button asChild variant="outline" size="sm">
            <Link href={createPageHref(currentPage + 1)}>
              Next
              <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            Next
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

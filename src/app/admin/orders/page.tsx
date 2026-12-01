import { Suspense } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { getOrdersForAdmin } from "@/lib/services/catalog";
import { formatDate, formatPrice } from "@/lib/utils";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const page =
    typeof params.page === "string" ? Math.max(1, Number(params.page) || 1) : 1;
  const result = await getOrdersForAdmin(page, 15);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Orders</h1>
      <div className="grid gap-6">
        {result.items.map((order) => (
          <Card key={order.id}>
            <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="font-semibold text-[#1F1F1F]">{order.id}</p>
                <p className="text-sm text-[#666666]">
                  {order.user.name} &middot; {formatDate(order.createdAt)}{" "}
                  &middot; {order.status}
                </p>
              </div>
              <p className="font-semibold">
                {formatPrice(order.totalCents, order.currency)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Suspense fallback={null}>
        <PaginationControls
          currentPage={result.page}
          totalPages={result.totalPages}
          totalItems={result.total}
          itemLabel="orders"
        />
      </Suspense>
    </div>
  );
}

"use client";

import Link from "next/link";
import { ShieldCheck, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";
import { useCartStore, useCartTotals } from "@/store/cart-store";

export function CartView() {
  const { items, subtotalCents } = useCartTotals();
  const removeItem = useCartStore((state) => state.removeItem);

  if (!items.length) {
    return (
      <Card>
        <CardContent className="p-10 text-center">
          <p className="text-lg font-medium cart-readable-title">
            Your cart is empty.
          </p>
          <p className="mt-2 text-sm cart-readable-muted">
            Explore the marketplace to add premium digital products.
          </p>
          <Button asChild className="mt-6">
            <Link href="/shop">Browse products</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.5fr_0.7fr]">
      <div className="space-y-4">
        {items.map((item) => (
          <Card key={item.productId}>
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.coverImage}
                  alt={item.title}
                  className="h-24 w-20 rounded-2xl object-cover"
                />
                <div className="space-y-1">
                  <p className="text-lg font-semibold cart-readable-title">
                    {item.title}
                  </p>
                  <p className="text-sm uppercase tracking-[0.2em] text-[#7A1F2B]">
                    {item.type}
                  </p>
                  <p className="text-sm cart-readable-muted">
                    {formatPrice(item.priceCents)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 self-start sm:self-center">
                <div className="inline-flex items-center gap-2 rounded-full cart-readable-card border px-4 py-2 text-sm font-medium cart-readable-title">
                  <ShieldCheck className="h-4 w-4 text-[#7A1F2B]" />
                  <span>Single license</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.productId)}
                  className="rounded-full p-3 cart-readable-muted hover:bg-[#F4F4F5]"
                  aria-label={`Remove ${item.title} from cart`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="h-fit">
        <CardContent className="space-y-5 p-6">
          <h2 className="text-xl font-semibold cart-readable-title">
            Order summary
          </h2>
          <div className="flex items-center justify-between text-sm cart-readable-muted">
            <span>Subtotal</span>
            <span className="font-semibold cart-readable-title">
              {formatPrice(subtotalCents)}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm cart-readable-muted">
            <span>Delivery</span>
            <span className="font-semibold text-[#16A34A]">Instant access</span>
          </div>
          <p className="cart-license-note rounded-2xl px-4 py-3 text-sm">
            Each digital product is limited to one license per checkout to
            prevent duplicate fulfillment.
          </p>
          <Button asChild className="w-full">
            <Link href="/checkout">Proceed to checkout</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import { ShoppingBag, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart-store";
import type { CartItemInput } from "@/types";

export function AddToCartButton({
  item,
  iconOnly = false,
}: {
  item: CartItemInput;
  iconOnly?: boolean;
}) {
  const addItem = useCartStore((state) => state.addItem);
  const existingItem = useCartStore((state) =>
    state.items.find((entry) => entry.productId === item.productId),
  );

  return (
    <Button
      type="button"
      size={iconOnly ? "icon" : "default"}
      onClick={() => {
        addItem({ ...item, quantity: 1 });
        toast.success(
          existingItem
            ? `${item.title} is already in your cart.`
            : `${item.title} added to cart.`,
        );
      }}
      aria-label={`Add ${item.title} to cart`}
    >
      <ShoppingCart className="h-4 w-4" />
      {!iconOnly ? <span className="ml-2">Add to cart</span> : null}
    </Button>
  );
}

export function BuyNowButton({ item }: { item: CartItemInput }) {
  const router = useRouter();
  const clearCart = useCartStore((state) => state.clearCart);
  const addItem = useCartStore((state) => state.addItem);

  return (
    <Button
      type="button"
      className="gap-2 px-5"
      onClick={() => {
        clearCart();
        addItem({ ...item, quantity: 1 });
        toast.success(`${item.title} is ready for checkout.`);
        router.push("/checkout");
      }}
      aria-label={`Buy ${item.title} now`}
    >
      <ShoppingBag className="h-4 w-4" />
      Buy now
    </Button>
  );
}
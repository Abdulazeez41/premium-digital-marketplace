"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
  BookOpen,
  CheckCircle2,
  Download,
  Loader2,
  Receipt,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatPrice } from "@/lib/utils";
import { checkoutSchema } from "@/lib/validators/checkout";
import { useCartStore, useCartTotals } from "@/store/cart-store";

export interface InitialBillingDetails {
  billingName: string;
  billingEmail: string;
  billingPhone: string;
  billingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    country: string;
  };
  hasSavedOrder: boolean;
}

async function readApiResult(response: Response) {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  const body = await response.text();
  throw new Error(
    response.status === 404
      ? "Checkout endpoint was not found. Please restart the dev server and try again."
      : body || "Unexpected checkout response.",
  );
}

export function CheckoutForm({
  reference,
  initialBilling,
}: {
  reference?: string;
  initialBilling?: InitialBillingDetails;
}) {
  const router = useRouter();
  const clearCart = useCartStore((state) => state.clearCart);
  const { items, subtotalCents } = useCartTotals();
  const form = useForm<z.input<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      items,
      billingName: initialBilling?.billingName || "",
      billingEmail: initialBilling?.billingEmail || "",
      billingPhone: initialBilling?.billingPhone || "",
      billingAddress: {
        line1: initialBilling?.billingAddress.line1 || "",
        line2: initialBilling?.billingAddress.line2 || "",
        city: initialBilling?.billingAddress.city || "",
        state: initialBilling?.billingAddress.state || "",
        country: initialBilling?.billingAddress.country || "Nigeria",
      },
      couponCode: "",
    },
  });

  useEffect(() => {
    form.setValue("items", items as any);
  }, [form, items]);

  const initializeMutation = useMutation({
    mutationFn: async (values: z.input<typeof checkoutSchema>) => {
      const response = await fetch("/api/checkout/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await readApiResult(response);
      if (!response.ok)
        throw new Error(result.message || "Unable to initialize checkout.");
      return result.data as {
        authorizationUrl?: string;
        isFree?: boolean;
        redirectTo?: string;
      };
    },
    onSuccess: (data) => {
      if (data.isFree) {
        clearCart();
        toast.success("Order confirmed! Your products are now ready.");
        router.push(data.redirectTo || "/dashboard/orders");
        return;
      }
      if (data.authorizationUrl) {
        window.location.href = data.authorizationUrl;
      }
    },
    onError: (error) => toast.error(error.message),
  });

  const hasVerified = useRef(false);

  const verifyMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/checkout/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference }),
      });
      const result = await readApiResult(response);
      if (!response.ok)
        throw new Error(result.message || "Payment verification failed.");
      return result.data;
    },
    onSuccess: () => {
      clearCart();
      router.refresh();
      toast.success(
        "Payment verified. Your purchases are now available in your dashboard.",
      );
    },
    onError: (error) => toast.error(error.message),
  });

  useEffect(() => {
    if (reference && !hasVerified.current) {
      hasVerified.current = true;
      verifyMutation.mutate();
    }
  }, [reference]);

  // Dedicated Post-Payment Verification & Instant Access Screen
  if (reference) {
    return (
      <Card>
        <CardContent className="mx-auto max-w-xl space-y-6 p-8 text-center">
          {verifyMutation.isPending ? (
            <>
              <Loader2 className="mx-auto h-12 w-12 animate-spin text-[#7A1F2B]" />
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold text-[#1F1F1F]">
                  Confirming your payment...
                </h2>
                <p className="text-sm text-[#666666]">
                  Reference: <span className="font-mono">{reference}</span>
                </p>
              </div>
            </>
          ) : verifyMutation.isError ? (
            <>
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold text-[#DC2626]">
                  Payment Verification Issue
                </h2>
                <p className="text-sm text-[#666666]">
                  {verifyMutation.error.message}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <Button onClick={() => verifyMutation.mutate()}>
                  Retry Verification
                </Button>
                <Button asChild variant="outline">
                  <Link href="/dashboard/orders">Check My Orders</Link>
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold text-[#1F1F1F]">
                  Payment Confirmed!
                </h2>
                <p className="text-sm text-[#666666]">
                  Your access has been unlocked and a receipt has been sent to
                  your email. Reference:{" "}
                  <span className="font-mono text-[#1F1F1F]">{reference}</span>
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Button asChild>
                  <Link href="/dashboard/courses">
                    <BookOpen className="mr-2 h-4 w-4" />
                    Go to My Courses
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/dashboard/downloads">
                    <Download className="mr-2 h-4 w-4" />
                    Go to Downloads
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/dashboard/orders">
                    <Receipt className="mr-2 h-4 w-4" />
                    Order Receipt
                  </Link>
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    );
  }

  if (!items.length) {
    return (
      <Card>
        <CardContent className="space-y-4 p-8 text-center">
          <p className="text-lg font-semibold text-[#1F1F1F]">
            Your cart is empty.
          </p>
          <Button asChild>
            <Link href="/shop">Go to marketplace</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <Card>
        <CardContent className="p-6 sm:p-8">
          {initialBilling?.hasSavedOrder ? (
            <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-800">
              <Sparkles className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Your billing details have been pre-filled from your previous
                order. You can update them anytime or proceed directly to
                payment.
              </span>
            </div>
          ) : null}

          <form
            className="space-y-6"
            onSubmit={form.handleSubmit((values) =>
              initializeMutation.mutate(values),
            )}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="billingName">Full name</Label>
                <Input id="billingName" {...form.register("billingName")} />
                <p className="text-xs text-[#DC2626]">
                  {form.formState.errors.billingName?.message}
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="billingEmail">Email</Label>
                <Input
                  id="billingEmail"
                  type="email"
                  {...form.register("billingEmail")}
                />
                <p className="text-xs text-[#DC2626]">
                  {form.formState.errors.billingEmail?.message}
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="billingPhone">Phone</Label>
                <Input id="billingPhone" {...form.register("billingPhone")} />
                <p className="text-xs text-[#DC2626]">
                  {form.formState.errors.billingPhone?.message}
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="couponCode">Coupon code</Label>
                <Input
                  id="couponCode"
                  placeholder="Optional"
                  className="checkout-coupon-field"
                  {...form.register("couponCode")}
                />
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="line1">Address line 1</Label>
                <Input id="line1" {...form.register("billingAddress.line1")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" {...form.register("billingAddress.city")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input id="state" {...form.register("billingAddress.state")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  {...form.register("billingAddress.country")}
                />
              </div>
            </div>
            <p className="rounded-2xl border border-[#ECECEC] bg-white/60 px-4 py-3 text-sm leading-6 text-[#666666]">
              Card, bank transfer, USSD, and supported wallet options are shown
              on Paystack when they are enabled for your Paystack account.
            </p>
            <Button
              className="w-full"
              disabled={
                initializeMutation.isPending || verifyMutation.isPending
              }
            >
              {initializeMutation.isPending
                ? "Redirecting to Paystack..."
                : "Continue to secure Paystack payment"}
            </Button>
          </form>
        </CardContent>
      </Card>
      <Card className="h-fit">
        <CardContent className="space-y-5 p-6">
          <h2 className="text-xl font-semibold text-[#1F1F1F]">
            Order summary
          </h2>
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="text-[#666666]">{item.title}</span>
              <span className="font-medium text-[#1F1F1F]">
                {formatPrice(item.priceCents)}
              </span>
            </div>
          ))}
          <div className="border-t border-[#ECECEC] pt-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#666666]">Subtotal</span>
              <span className="font-semibold text-[#1F1F1F]">
                {formatPrice(subtotalCents)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

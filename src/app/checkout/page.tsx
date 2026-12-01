import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/layout/page-hero";
import { CheckoutForm, InitialBillingDetails } from "@/components/forms/checkout-form";
import { ProductGrid } from "@/components/shop/product-grid";
import { requireUserPageSession } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { getPostPurchaseRecommendationsByReference } from "@/lib/services/catalog";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireUserPageSession();
  const params = await searchParams;
  const rawRef = params.reference ?? params.trxref;
  const reference = Array.isArray(rawRef)
    ? rawRef[0]
    : typeof rawRef === "string"
      ? rawRef
      : undefined;

  const [recommendations, user, lastOrder] = await Promise.all([
    reference
      ? getPostPurchaseRecommendationsByReference(session!.id, reference)
      : Promise.resolve([]),
    db.user.findUnique({
      where: { id: session!.id },
      select: { name: true, email: true },
    }),
    db.order.findFirst({
      where: { userId: session!.id },
      orderBy: { createdAt: "desc" },
      select: {
        billingName: true,
        billingEmail: true,
        billingPhone: true,
        billingAddressJson: true,
      },
    }),
  ]);

  const savedAddr = (lastOrder?.billingAddressJson || {}) as {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    country?: string;
  };

  const initialBilling: InitialBillingDetails = {
    billingName: lastOrder?.billingName || user?.name || "",
    billingEmail: lastOrder?.billingEmail || user?.email || "",
    billingPhone: lastOrder?.billingPhone || "",
    billingAddress: {
      line1: savedAddr.line1 || "",
      line2: savedAddr.line2 || "",
      city: savedAddr.city || "",
      state: savedAddr.state || "",
      country: savedAddr.country || "Nigeria",
    },
    hasSavedOrder: Boolean(lastOrder),
  };

  return (
    <>
      <PageHero
        eyebrow="Checkout"
        title={reference ? "Confirming your access" : "Complete your purchase"}
        description={
          reference
            ? "We are verifying your payment and preparing your dashboard access."
            : "Pay securely with Paystack using the available card, bank transfer, USSD, or supported wallet options on the payment page."
        }
      />
      <Container className="space-y-14 py-12">
        <CheckoutForm reference={reference} initialBilling={initialBilling} />

        {reference && recommendations.length ? (
          <section className="space-y-8">
            <div className="max-w-3xl space-y-3">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#7A1F2B]">
                Recommended next
              </p>
              <h2 className="text-3xl font-semibold tracking-tight">
                Buyers also explored these products
              </h2>
              <p className="text-sm leading-7 text-[#666666]">
                These recommendations appear after payment so they support the
                buyer journey without distracting from checkout.
              </p>
            </div>
            <ProductGrid products={recommendations} ctaMode="buy-now" />
          </section>
        ) : null}
      </Container>
    </>
  );
}

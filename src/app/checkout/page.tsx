import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/layout/page-hero";
import { CheckoutForm } from "@/components/forms/checkout-form";
import { ProductGrid } from "@/components/shop/product-grid";
import { requireUserPageSession } from "@/lib/auth/guards";
import { getPostPurchaseRecommendationsByReference } from "@/lib/services/catalog";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireUserPageSession();
  const params = await searchParams;
  const reference =
    typeof params.reference === "string" ? params.reference : undefined;
  const recommendations = reference
    ? await getPostPurchaseRecommendationsByReference(session!.id, reference)
    : [];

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
        <CheckoutForm reference={reference} />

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
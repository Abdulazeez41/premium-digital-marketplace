import { Suspense } from "react";

import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/layout/page-hero";
import { CatalogFilters } from "@/components/shop/catalog-filters";
import { ProductGrid } from "@/components/shop/product-grid";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { getCatalogProducts, getCategories } from "@/lib/services/catalog";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const page =
    typeof params.page === "string" ? Math.max(1, Number(params.page) || 1) : 1;

  const [categories, catalog] = await Promise.all([
    getCategories(),
    getCatalogProducts({
      query: typeof params.query === "string" ? params.query : undefined,
      category:
        typeof params.category === "string" ? params.category : undefined,
      sort: typeof params.sort === "string" ? (params.sort as any) : "newest",
      page,
    }),
  ]);

  return (
    <>
      <PageHero
        eyebrow="Marketplace"
        title="Marketplace of premium digital products"
        description="Filter by category, search by topic, and discover products designed for immediate practical value."
      />
      <Container className="space-y-8 py-12">
        <CatalogFilters categories={categories} />
        <ProductGrid products={catalog.products} />
        <Suspense fallback={null}>
          <PaginationControls
            currentPage={catalog.page}
            totalPages={catalog.totalPages}
            totalItems={catalog.total}
            itemLabel="products"
          />
        </Suspense>
      </Container>
    </>
  );
}

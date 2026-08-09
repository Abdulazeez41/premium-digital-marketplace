import { AnimatedLanding } from "@/components/marketing/animated-landing";
import { getHomepageCollection } from "@/lib/services/catalog";

export default async function LandingPage() {
  const data = await getHomepageCollection();
  const product = data.featuredCourse || data.featuredProducts[0];

  if (!product) {
    return null;
  }

  return <AnimatedLanding product={product} />;
}
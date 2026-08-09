"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookOpen,
  Brain,
  CreditCard,
  Eye,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  WalletCards,
} from "lucide-react";
import { Category, Media, Product, ProductMedia } from "@prisma/client";

import { BuyNowButton } from "@/components/shop/product-cta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

type ProductWithMedia = Product & {
  category: Category;
  productMedia: (ProductMedia & { media: Media })[];
};

const journeySteps = [
  { label: "View marketplace", icon: Eye },
  { label: "Review product", icon: BookOpen },
  { label: "Pay securely", icon: CreditCard },
  { label: "Instant access", icon: ShieldCheck },
  { label: "Idea lights up", icon: Lightbulb },
];

const movingCopy = [
  "Discover premium digital products without noise.",
  "Review the right course, ebook, audiobook, or workbook.",
  "Pay securely by card, transfer, USSD, or supported wallet.",
  "Access appears quickly in your personal dashboard.",
  "Turn clarity into action while the momentum is still fresh.",
];

export function AnimatedLanding({ product }: { product: ProductWithMedia }) {
  const cover =
    product.productMedia.find((entry) => entry.role === "COVER")?.media.url ||
    "/logo.png";
  const item = {
    productId: product.id,
    title: product.title,
    slug: product.slug,
    coverImage: cover,
    priceCents: product.priceCents,
    type: product.type,
    quantity: 1 as const,
  };

  return (
    <section className="landing-stage relative min-h-[calc(100vh-5rem)] overflow-hidden py-10 sm:py-14 lg:py-16">
      <div className="landing-orb landing-orb-one" />
      <div className="landing-orb landing-orb-two" />
      <div className="landing-grid" />

      <div className="relative mx-auto grid w-full max-w-[1600px] gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(520px,1.08fr)] lg:items-center lg:px-10 2xl:px-14">
        <div className="landing-copy-panel liquid-glass liquid-glass-strong rounded-[42px] p-6 sm:p-8 lg:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#661724]/15 bg-white/40 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#661724]">
            <Sparkles className="h-3.5 w-3.5" />
            Premium Digital Marketplace
          </div>

          <div className="mt-8 space-y-5">
            <h1 className="font-serif text-5xl font-medium leading-[0.95] tracking-tight text-[#1F1F1F] sm:text-6xl xl:text-7xl">
              From curiosity to checkout to instant knowledge.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-[#666666]">
              A refined buying journey for ambitious learners: find the right
              product, pay securely, and unlock practical resources without
              friction.
            </p>
          </div>

          <div className="mt-8 overflow-hidden rounded-3xl border border-[#ECECEC] bg-white/45 py-3">
            <motion.div
              className="flex w-max gap-10 whitespace-nowrap px-5 text-sm font-medium text-[#3F3A40]"
              animate={{ x: [0, -620] }}
              transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
            >
              {[...movingCopy, ...movingCopy].map((copy, index) => (
                <span key={`${copy}-${index}`} className="inline-flex items-center gap-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#7A1F2B]" />
                  {copy}
                </span>
              ))}
            </motion.div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              ["01", "Browse with clarity"],
              ["02", "Pay with confidence"],
              ["03", "Start immediately"],
            ].map(([count, label]) => (
              <div key={label} className="rounded-3xl border border-[#ECECEC] bg-white/45 p-4">
                <p className="font-mono text-xs text-[#7A1F2B]">{count}</p>
                <p className="mt-2 text-sm font-semibold text-[#1F1F1F]">{label}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <BuyNowButton item={item} />
            <Button asChild variant="outline" className="px-6">
              <Link href="/home">Enter marketplace</Link>
            </Button>
          </div>
        </div>

        <div className="landing-visual-wrap">
          <div className="landing-flow-card liquid-glass liquid-glass-strong">
            <div className="landing-flow-perspective">
              <div className="landing-flow-orbit">
                {journeySteps.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <div
                      key={step.label}
                      className={`landing-flow-node landing-flow-node-${index + 1}`}
                    >
                      <span className="landing-flow-icon">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span>{step.label}</span>
                    </div>
                  );
                })}
                <div className="landing-flow-core">
                  <div className="landing-face">
                    <span className="landing-face-eye" />
                    <span className="landing-face-eye" />
                    <span className="landing-face-smile" />
                  </div>
                  <Brain className="landing-brain h-12 w-12" />
                  <div className="landing-light-rays" />
                </div>
              </div>
            </div>

            <div className="landing-product-showcase">
              <div className="landing-product-cover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover} alt={product.title} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{product.type.replace("_", " ")}</Badge>
                  <span className="rounded-full bg-[#661724]/10 px-3 py-1 text-xs font-semibold text-[#661724]">
                    Featured pick
                  </span>
                </div>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#1F1F1F]">
                  {product.title}
                </h2>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#666666]">
                  {product.excerpt}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <p className="text-xl font-semibold text-[#1F1F1F]">
                    {formatPrice(product.priceCents, product.currency)}
                  </p>
                  <BuyNowButton item={item} />
                </div>
              </div>
            </div>

            <div className="landing-payment-strip">
              <span>
                <CreditCard className="h-4 w-4" /> Card
              </span>
              <span>
                <WalletCards className="h-4 w-4" /> Transfer
              </span>
              <span>
                <ShieldCheck className="h-4 w-4" /> Verified access
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
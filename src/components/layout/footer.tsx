import Link from "next/link";

import { Container } from "@/components/layout/container";
import { Logo } from "@/components/layout/logo";
import { APP_NAME, SUPPORT_EMAIL } from "@/lib/constants";
import { db } from "@/lib/db";

const defaultSocialLinks = [
  { label: "X", href: "https://x.com/premiumdigitalmarketplace" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/premium-digital-marketplace" },
];

export async function Footer() {
  const footerContent = await db.homepageContent.findUnique({
    where: { key: "footer" },
  });
  const content = (footerContent?.content || {}) as {
    company?: string;
    socialLinks?: { label: string; href: string }[];
  };
  const socialLinks = content.socialLinks?.length
    ? content.socialLinks
    : defaultSocialLinks;

  return (
    <footer className="relative overflow-hidden border-t border-[#661724]/20 bg-[#2B1017] py-16 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.16),_transparent_34%),radial-gradient(circle_at_bottom_right,_rgba(166,43,58,0.24),_transparent_38%)]" />
      <Container className="relative space-y-10">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="space-y-4">
            <Logo />
            <p className="max-w-md text-sm leading-7 text-white/72">
              {content.company ||
                "Premium digital products for ambitious builders and operators."}
            </p>
            <div className="flex items-center gap-3 pt-2">
              {socialLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={item.label}
                  className="liquid-glass inline-flex h-11 w-11 items-center justify-center rounded-full border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 hover:text-[#FFE4E9]"
                >
                  <span className="text-xs font-bold uppercase tracking-[0.08em]">
                    {item.label.toLowerCase().includes("linkedin") ? "in" : "X"}
                  </span>
                </a>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.22em] text-[#F1B8C1]">
              Company
            </h3>
            <div className="grid gap-3 text-sm text-white/70">
              <Link className="transition-colors hover:text-white" href="/about">
                About
              </Link>
              <Link className="transition-colors hover:text-white" href="/contact">
                Contact
              </Link>
              <Link className="transition-colors hover:text-white" href="/categories">
                Categories
              </Link>
              <Link className="transition-colors hover:text-white" href="/shop">
                Shop
              </Link>
            </div>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.22em] text-[#F1B8C1]">
              Support
            </h3>
            <div className="grid gap-3 text-sm text-white/70">
              <a
                className="break-all transition-colors hover:text-white"
                href={`mailto:${SUPPORT_EMAIL}`}
              >
                {SUPPORT_EMAIL}
              </a>
              <Link className="transition-colors hover:text-white" href="/privacy">
                Privacy policy
              </Link>
              <Link className="transition-colors hover:text-white" href="/terms">
                Terms
              </Link>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4 border-t border-white/12 pt-6 text-sm text-white/62 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {APP_NAME}. All rights reserved.
          </p>
          <p className="text-white/55">Built for premium digital learning.</p>
        </div>
      </Container>
    </footer>
  );
}

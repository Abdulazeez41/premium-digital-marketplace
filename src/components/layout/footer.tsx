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
                  {item.label.toLowerCase().includes("linkedin") ? (
                    <LinkedInLogo className="h-4 w-4" />
                  ) : (
                    <XLogo className="h-4 w-4" />
                  )}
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

function XLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d="M13.9 10.47 21.35 2h-1.77l-6.47 7.35L7.95 2H2l7.81 11.13L2 22h1.77l6.82-7.75L16.05 22H22l-8.1-11.53Zm-2.41 2.74-.79-1.1L4.4 3.31h2.7l5.08 7.1.79 1.1 6.61 9.25h-2.7l-5.39-7.55Z" />
    </svg>
  );
}
function LinkedInLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.95v5.66H9.35V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12Zm1.78 13.02H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}
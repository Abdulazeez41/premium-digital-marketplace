import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur-md",
  {
    variants: {
      variant: {
        default: "border-[#661724]/10 bg-[#F7EAD6]/65 text-[#661724]",
        dark: "border-white/10 bg-[#181719]/90 text-white",
        success: "bg-[#DCFCE7] text-[#166534]",
        warning: "bg-[#FEF3C7] text-[#92400E]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof badgeVariants>) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

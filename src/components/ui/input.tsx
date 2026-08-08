import * as React from "react";

import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "liquid-field flex h-11 w-full rounded-2xl border border-white/60 px-4 py-2 text-sm text-[#181719] placeholder:text-[#7A747B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#661724]/25",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";

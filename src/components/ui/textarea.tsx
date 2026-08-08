import * as React from "react";

import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "liquid-field min-h-[120px] w-full rounded-2xl border border-white/60 px-4 py-3 text-sm text-[#181719] placeholder:text-[#7A747B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#661724]/25",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

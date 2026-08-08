import { cn } from "@/lib/utils";

export function Container({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("mx-auto w-full px-4 sm:px-6 lg:px-10 2xl:px-14", className)}
      {...props}
    />
  );
}
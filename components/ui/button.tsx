import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { twMerge } from "tailwind-merge";
import type { ComponentProps } from "react";
const styles = cva(
  "inline-flex items-center justify-center gap-2.5 rounded-xl px-5 min-h-12 font-semibold text-sm transition hover:-translate-y-0.5",
  {
    variants: {
      variant: {
        default: "primary text-white",
        outline:
          "border border-[var(--line)] bg-[var(--panel)] hover:border-indigo-400",
      },
    },
    defaultVariants: { variant: "default" },
  },
);
export function Button({
  asChild,
  variant,
  className,
  ...props
}: ComponentProps<"button"> &
  VariantProps<typeof styles> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp className={twMerge(styles({ variant }), className)} {...props} />
  );
}

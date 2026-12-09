import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui/slot";

const typographyVariants = cva("", {
  variants: {
    variant: {
      // fluid sizes: min at a 320px viewport, max at 1120px and wider
      h1: "font-display scroll-m-20 text-[clamp(1.875rem,1.425rem+2.25vw,3rem)] leading-tight font-bold tracking-tight",
      h2: "font-display scroll-m-20 text-[clamp(1.25rem,1rem+1.25vw,1.875rem)] leading-tight font-semibold first:mt-0",
      h3: "font-display scroll-m-20 text-[clamp(1.125rem,0.975rem+0.75vw,1.5rem)] leading-snug font-semibold tracking-tight",
      h4: "font-display scroll-m-20 text-[clamp(1rem,0.9rem+0.5vw,1.25rem)] leading-snug font-semibold tracking-tight",
      p: "leading-7",
      blockquote: "mt-6 border-l-2 pl-6 italic",
      list: "my-6 ml-6 list-disc [&>li]:mt-2",
      inlineCode:
        "relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold",
      lead: "text-[clamp(1.125rem,1.075rem+0.25vw,1.25rem)] text-muted-foreground",
      large: "text-lg font-semibold",
      small: "text-sm font-medium leading-none",
      muted: "text-sm text-muted-foreground",
    },
  },
  defaultVariants: {
    variant: "p",
  },
});

type TypographyVariant = NonNullable<
  VariantProps<typeof typographyVariants>["variant"]
>;

const defaultTagMap: Record<TypographyVariant, React.ElementType> = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  p: "p",
  blockquote: "blockquote",
  list: "ul",
  inlineCode: "code",
  lead: "p",
  large: "div",
  small: "small",
  muted: "p",
};

export interface TypographyProps
  extends
    React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof typographyVariants> {
  as?: React.ElementType;
  asChild?: boolean;
}

function Typography({
  className,
  variant = "p",
  as,
  asChild = false,
  ...props
}: TypographyProps) {
  const Comp = asChild ? Slot : (as ?? defaultTagMap[variant ?? "p"]);

  return (
    <Comp
      className={cn(typographyVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Typography, typographyVariants };

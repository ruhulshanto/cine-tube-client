"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import { motion } from "framer-motion"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap shadow-sm transition-[transform,box-shadow,background-color,border-color,color] duration-200 ease-out outline-none select-none hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:shadow-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:translate-y-0 disabled:opacity-50 disabled:shadow-none aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-b from-primary to-primary/90 text-primary-foreground shadow-primary/20 hover:from-primary/95 hover:to-primary hover:shadow-lg hover:shadow-primary/25",
        netflix:
          "border-white/10 bg-gradient-to-r from-[#e50914] via-[#f01824] to-[#ff4d4d] text-white shadow-[0_6px_18px_rgba(229,9,20,0.24)] hover:shadow-[0_10px_26px_rgba(229,9,20,0.34)]",
        outline:
          "border-border bg-card/80 text-foreground hover:border-primary/35 hover:bg-muted hover:text-foreground dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-primary/30 dark:hover:bg-white/[0.08] dark:hover:text-white",
        secondary:
          "border-border/70 bg-secondary text-secondary-foreground hover:border-border hover:bg-secondary/80",
        ghost:
          "text-foreground hover:bg-muted hover:text-foreground dark:hover:bg-white/[0.08] dark:hover:text-white",
        destructive:
          "border-destructive/20 bg-gradient-to-b from-destructive/10 to-destructive/[0.06] text-destructive hover:border-destructive/35 hover:bg-destructive/15 hover:shadow-destructive/10",
        link: "text-primary shadow-none hover:translate-y-0 hover:shadow-none hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-lg px-3",
        lg: "h-12 rounded-2xl px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  if (asChild) {
    return (
      <Slot.Root
        data-slot="button"
        data-variant={variant}
        data-size={size}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    )
  }

  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 500, damping: 15 }}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...(props as any)}
    />
  )
}

export { Button, buttonVariants }

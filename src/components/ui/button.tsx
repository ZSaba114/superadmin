import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center border align-middle select-none font-body font-normal text-center duration-300 ease-in disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed focus:shadow-none transition antialiased [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "text-sm py-2 px-4 shadow-sm hover:shadow-md bg-primary hover:bg-primary-600 relative bg-gradient-to-b from-primary to-primary-600 border-primary-900 text-primary-foreground rounded-lg hover:bg-gradient-to-b hover:from-primary-600 hover:to-primary-600 hover:border-primary-900 after:absolute after:inset-0 after:rounded-[inherit] after:box-shadow after:shadow-[inset_0_1px_0px_rgba(255,255,255,0.25),inset_0_-2px_0px_rgba(0,0,0,0.35)] after:pointer-events-none",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        danger: "bg-red-600 text-white hover:bg-red-700 border-red-700",
        secondary_danger:
          "text-red-600 hover:text-red-700 hover:bg-red-50 border-red-600",
        success: "bg-green-600 text-white hover:bg-green-700 border-green-700",
        secondary_success:
          "text-green-600 hover:text-green-700 hover:bg-green-50 border-green-600",
        warning:
          "bg-yellow-600 text-white hover:bg-yellow-700 border-yellow-700",
        secondary_warning:
          "text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50 border-yellow-600",
        info: "bg-blue-600 text-white hover:bg-blue-700 border-blue-700",
        secondary_info:
          "text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-600",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary:
          "text-sm py-2 px-4 shadow-sm bg-transparent relative text-muted-foreground hover:text-muted-foreground border-muted hover:bg-transparent duration-150 hover:border-muted-600 rounded-lg hover:opacity-60 hover:shadow-none",
        ghost: "hover:bg-muted hover:text-muted-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };

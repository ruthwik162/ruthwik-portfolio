import * as React from "react";
import { cn } from "@/lib/manage/cn";

export type ButtonVariant = "primary" | "secondary" | "subtle" | "ghost";
export type ButtonSize = "sm" | "md" | "icon";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#1D1D1F] text-white border border-[#1D1D1F] shadow-[0_1px_2px_rgba(0,0,0,0.14),inset_0_1px_0_rgba(255,255,255,0.14)] hover:bg-[#323236] hover:border-[#323236]",
  secondary:
    "bg-white text-[#1D1D1F] border border-black/[0.09] shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-[#FAFAFC] hover:border-black/[0.15]",
  subtle:
    "bg-[#F2F2F5] text-[#1D1D1F] border border-transparent hover:bg-[#E7E7EC]",
  ghost:
    "bg-transparent text-[#6E6E73] border border-transparent hover:bg-[#F2F2F5] hover:text-[#1D1D1F]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-7 px-2 py-0.5 text-[11.5px] rounded-[7px]",
  md: "h-[30px] px-2.5 py-1 text-[12.5px] rounded-[8px]",
  icon: "h-7 w-7 p-0 rounded-[7px]",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 font-medium whitespace-nowrap transition-all duration-300 [transition-timing-function:cubic-bezier(0.87,0,0.13,1)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";

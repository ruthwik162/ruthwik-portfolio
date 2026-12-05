import * as React from "react";
import { cn } from "@/lib/manage/cn";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-[30px] w-full rounded-[8px] border border-[#EAEAEA] bg-white px-2.5 text-[13px] text-[#252525] placeholder:text-[#9A9A96] shadow-[0_1px_2px_rgba(37,37,37,0.03)] transition-all duration-150 focus:border-[#252525] focus:outline-none disabled:bg-[#F7F7F7] disabled:text-[#9A9A96]",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "min-h-[76px] w-full rounded-[8px] border border-[#EAEAEA] bg-white px-2.5 py-1.5 text-[13px] text-[#252525] placeholder:text-[#9A9A96] shadow-[0_1px_2px_rgba(37,37,37,0.03)] transition-all duration-150 focus:border-[#252525] focus:outline-none disabled:bg-[#F7F7F7]",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "h-[30px] w-full rounded-[8px] border border-[#EAEAEA] bg-white px-2 text-[13px] text-[#252525] shadow-[0_1px_2px_rgba(37,37,37,0.03)] transition-all duration-150 focus:border-[#252525] focus:outline-none",
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";

export const RangeSlider = React.forwardRef<
  HTMLInputElement,
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    type="range"
    className={cn("w-full cursor-pointer", className)}
    {...props}
  />
));
RangeSlider.displayName = "RangeSlider";

export interface RadioOptionProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  description?: string;
}

export const RadioOption = React.forwardRef<HTMLInputElement, RadioOptionProps>(
  ({ label, description, className, ...props }, ref) => (
    <label
      className={cn(
        "flex items-start gap-2.5 rounded-[10px] border border-[#EAEAEA] bg-white px-3 py-2 cursor-pointer transition-colors hover:bg-[#FAFAFA] has-[:checked]:border-[#252525] has-[:checked]:bg-[#FAFAFA]",
        className
      )}
    >
      <input ref={ref} type="radio" className="mt-0.5" {...props} />
      <span className="min-w-0">
        <span className="block text-[12.5px] font-medium text-[#252525] leading-snug">
          {label}
        </span>
        {description ? (
          <span className="block text-[11px] text-[#9A9A96] leading-snug mt-0.5">
            {description}
          </span>
        ) : null}
      </span>
    </label>
  )
);
RadioOption.displayName = "RadioOption";

export interface CheckboxOptionProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  description?: string;
}

export const CheckboxOption = React.forwardRef<HTMLInputElement, CheckboxOptionProps>(
  ({ label, description, className, ...props }, ref) => (
    <label
      className={cn(
        "flex items-start gap-2.5 cursor-pointer select-none",
        className
      )}
    >
      <input ref={ref} type="checkbox" className="mt-0.5" {...props} />
      <span className="min-w-0">
        <span className="block text-[12.5px] font-medium text-[#252525] leading-snug">
          {label}
        </span>
        {description ? (
          <span className="block text-[11px] text-[#9A9A96] leading-snug mt-0.5">
            {description}
          </span>
        ) : null}
      </span>
    </label>
  )
);
CheckboxOption.displayName = "CheckboxOption";

export interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  className?: string;
}

export function ToggleSwitch({
  checked,
  onChange,
  disabled,
  label,
  className,
}: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-[18px] w-[32px] shrink-0 items-center rounded-full border transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
        checked
          ? "bg-[#16A34A] border-[#16A34A]"
          : "bg-[#E5E5E2] border-[#D8D8D5]",
        className
      )}
    >
      <span
        className={cn(
          "inline-block h-3.5 w-3.5 rounded-full bg-white shadow-[0_1px_2px_rgba(37,37,37,0.18)] transition-transform duration-150",
          checked ? "translate-x-[15px]" : "translate-x-[1px]"
        )}
      />
    </button>
  );
}

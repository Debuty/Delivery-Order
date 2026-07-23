import type { IconProps } from "@/shared/icons/types";

export function MerchantIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden
      {...props}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M3.75 21h16.5M4.5 9.75V21m15-11.25V21M9 21V9.75a3 3 0 016 0V21M4.5 9.75l7.5-4.875 7.5 4.875"
      />
    </svg>
  );
}

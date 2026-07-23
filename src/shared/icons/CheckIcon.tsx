import type { IconProps } from "@/shared/icons/types";

export function CheckIcon({ className, ...props }: IconProps) {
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
        strokeWidth={3}
        d="M4.5 12.75l6 6 9-13.5"
      />
    </svg>
  );
}

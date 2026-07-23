import type { IconProps } from "@/shared/icons/types";

export function FilterIcon({ className, ...props }: IconProps) {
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
        d="M3.75 5.25h16.5m-12.75 6h8.5m-5.5 6h2.5"
      />
    </svg>
  );
}

import type { IconProps } from "@/shared/icons/types";

export function SortIcon({ className, ...props }: IconProps) {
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
        d="M3 7.5h12M3 12h8M3 16.5h5M16.5 6v12m0 0l-3-3m3 3l3-3"
      />
    </svg>
  );
}

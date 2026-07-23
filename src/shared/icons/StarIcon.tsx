import type { IconProps } from "@/shared/icons/types";

export function StarIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      fill="currentColor"
      viewBox="0 0 24 24"
      aria-hidden
      {...props}
    >
      <path d="M12 2.25l2.905 5.887 6.495.945-4.7 4.58 1.11 6.47L12 16.99l-5.81 3.142 1.11-6.47-4.7-4.58 6.495-.945L12 2.25z" />
    </svg>
  );
}

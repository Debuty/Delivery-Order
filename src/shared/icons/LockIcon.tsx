import type { IconProps } from "@/shared/icons/types";

export function LockIcon({ className, ...props }: IconProps) {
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
        d="M16.5 10.5V7.875a4.5 4.5 0 10-9 0V10.5m-.75 0h10.125A1.125 1.125 0 0121 11.625v7.125A1.125 1.125 0 0119.875 19.875H4.125A1.125 1.125 0 013 18.75V11.625a1.125 1.125 0 011.125-1.125z"
      />
    </svg>
  );
}

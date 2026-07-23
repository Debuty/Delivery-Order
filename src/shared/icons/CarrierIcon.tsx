import type { IconProps } from "@/shared/icons/types";

export function CarrierIcon({ className, ...props }: IconProps) {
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
        d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375A1.125 1.125 0 012.25 17.625V9.75m0 0h19.5M2.25 9.75V6.375A1.125 1.125 0 013.375 5.25h2.25m13.5 4.5V6.375A1.125 1.125 0 0119.5 5.25h2.25M6 5.25h3.75"
      />
    </svg>
  );
}

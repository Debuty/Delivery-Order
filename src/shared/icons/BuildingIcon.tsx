import type { IconProps } from "@/shared/icons/types";

export function BuildingIcon({ className, ...props }: IconProps) {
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
        d="M3.75 21h16.5M5.25 21V7.5A1.5 1.5 0 016.75 6h6A1.5 1.5 0 0114.25 7.5V21m0 0V10.5A1.5 1.5 0 0115.75 9h1.5A1.5 1.5 0 0118.75 10.5V21M8.25 9.75h.008v.008H8.25V9.75zm0 3h.008v.008H8.25v-.008zm0 3h.008v.008H8.25v-.008zm3-6h.008v.008H11.25V9.75zm0 3h.008v.008H11.25v-.008zm0 3h.008v.008H11.25v-.008z"
      />
    </svg>
  );
}

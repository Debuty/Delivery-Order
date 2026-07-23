import type { IconProps } from "@/shared/icons/types";

export function MapIcon({ className, ...props }: IconProps) {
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
        d="M9 6.75V15m6-6v8.25m.621-9.98l-4.875-2.025a1.125 1.125 0 00-.864 0L5.379 7.27A1.125 1.125 0 004.5 8.303v9.442c0 .864.933 1.37 1.621.98l4.875-2.025a1.125 1.125 0 01.864 0l4.875 2.025A1.125 1.125 0 0019.5 17.697V8.255c0-.864-.933-1.37-1.621-.98z"
      />
    </svg>
  );
}

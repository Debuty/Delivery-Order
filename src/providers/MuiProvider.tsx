import type { ReactNode } from "react";

type MuiProviderProps = {
  children: ReactNode;
};

export function MuiProvider({ children }: MuiProviderProps) {
  return <>{children}</>;
}

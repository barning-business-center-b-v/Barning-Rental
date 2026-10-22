import type { ReactNode } from "react";

export default function FormAlert({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="mt-6 text-sm text-destructive">
      {children}
    </p>
  );
}

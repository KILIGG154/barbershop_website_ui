"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";

function SubpageChromeInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/") {
    return null;
  }
  return <>{children}</>;
}

export function SubpageChrome({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <SubpageChromeInner>{children}</SubpageChromeInner>
    </Suspense>
  );
}

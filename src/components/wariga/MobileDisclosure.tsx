import { useSyncExternalStore, type ReactNode } from "react";

const query = "(max-width: 639px)";

function subscribe(notify: () => void) {
  const media = window.matchMedia?.(query);
  media?.addEventListener("change", notify);
  return () => media?.removeEventListener("change", notify);
}

export function MobileDisclosure({ title, children, heading }: {
  title: string;
  children: ReactNode;
  heading?: string;
}) {
  const mobile = useSyncExternalStore(subscribe, () => window.matchMedia?.(query).matches ?? false, () => false);
  if (!mobile) return <>{heading && <h2>{heading}</h2>}{children}</>;
  return <details className="mobile-fold">
    <summary>{title}</summary>
    {children}
  </details>;
}

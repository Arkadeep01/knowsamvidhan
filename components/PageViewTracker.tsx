"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export default function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/api/")) return;

    const eventKey = crypto.randomUUID();
    const source = (() => {
      if (!document.referrer) return "Direct";
      try {
        const referrer = new URL(document.referrer);
        return referrer.origin === window.location.origin
          ? "Internal"
          : referrer.hostname;
      } catch {
        return "Direct";
      }
    })();

    void fetch("/api/analytics/page-view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventKey, path: pathname, source }),
      keepalive: true,
    }).then((response) => {
      if (!response.ok) throw new Error(`Page-view request failed (${response.status})`);
    }).catch((error: unknown) => {
      console.error("Failed to record page view:", error);
    });
  }, [pathname]);

  return null;
}

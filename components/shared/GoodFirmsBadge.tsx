"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    __goodFirmsInitTimer?: ReturnType<typeof setTimeout>;
  }
}

export default function GoodFirmsBadge() {
  const widgetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = widgetRef.current;
    if (!el || el.querySelector("iframe")) return;

    if (window.__goodFirmsInitTimer) {
      clearTimeout(window.__goodFirmsInitTimer);
    }

    window.__goodFirmsInitTimer = setTimeout(() => {
      const hasEmptyWidget = Array.from(
        document.querySelectorAll(".goodfirm-widget")
      ).some((node) => !node.querySelector("iframe"));

      if (!hasEmptyWidget) return;

      document
        .querySelectorAll('script[data-goodfirms-loader="true"]')
        .forEach((s) => s.remove());

      const script = document.createElement("script");
      script.src = "https://assets.goodfirms.co/assets/js/widget.min.js";
      script.async = true;
      script.setAttribute("data-goodfirms-loader", "true");
      script.onload = () => {
        const stillEmpty = Array.from(
          document.querySelectorAll(".goodfirm-widget")
        ).some((node) => !node.querySelector("iframe"));
        if (stillEmpty) {
          document.dispatchEvent(new Event("DOMContentLoaded", { bubbles: true }));
          window.dispatchEvent(new Event("DOMContentLoaded"));
          window.dispatchEvent(new Event("load"));
        }
      };
      document.body.appendChild(script);
    }, 120);
  }, []);

  return (
    <div className="inline-flex h-[52px] w-[196px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
      <div
        ref={widgetRef}
        className="goodfirm-widget origin-center scale-[0.85]"
        data-widget-type="goodfirms-widget-t9"
        data-widget-pattern="horizontal-inline"
        data-height="61"
        data-company-id="244698"
      />
    </div>
  );
}

"use client";

export default function GoodFirmsBadge({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={
        compact
          ? "inline-flex h-[50px] w-[184px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white"
          : "inline-flex h-[61px] w-[220px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white"
      }
    >
      <iframe
        title="GoodFirms Widget"
        frameBorder="0"
        width="220"
        height="61"
        scrolling="no"
        src="https://widget.goodfirms.co?cid=244698&wt=goodfirms-widget-t9&wp=horizontal-inline"
        className={compact ? "block origin-center scale-[0.82]" : "block"}
      />
    </div>
  );
}

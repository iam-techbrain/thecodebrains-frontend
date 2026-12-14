"use client";

import { ArrowDown, CheckCircle2, Star } from "lucide-react";

interface ReviewPlatformCard {
  name: string;
  href: string;
  subtitle: string;
  rating?: string;
  badgeBg: string;
  icon: React.ReactNode;
}

const PLATFORMS: ReviewPlatformCard[] = [
  {
    name: "Clutch",
    href: "https://widget.clutch.co/widgets/get/1?ref_domain=thecodebrains.com&uid=2785948",
    subtitle: "Verified Profile • Review Us",
    rating: "5.0",
    badgeBg: "bg-[#17313b]",
    icon: (
      <span className="flex h-5 w-5 items-center justify-center rounded-full border-[3px] border-white text-[10px] font-black text-white">
        <span className="h-2 w-2 rounded-full bg-[#ff3d2e]" />
      </span>
    ),
  },
  {
    name: "TechBehemoths",
    href: "https://techbehemoths.com/company/the-code-brains",
    subtitle: "Verified Agency Profile",
    rating: "Verified",
    badgeBg: "bg-[#1d4ed8]",
    icon: (
      <span className="font-display text-sm font-black tracking-tight text-white">
        TB
      </span>
    ),
  },
  {
    name: "GoodFirms",
    href: "https://www.goodfirms.co/company/the-code-brains",
    subtitle: "Company Profile • Reviews",
    rating: "Verified",
    badgeBg: "bg-[#2563eb]",
    icon: (
      <span className="font-display text-sm font-black tracking-tight text-white">
        GF
      </span>
    ),
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/145366833/",
    subtitle: "Official Company Page",
    badgeBg: "bg-[#0a66c2]",
    icon: (
      <span className="font-display text-sm font-extrabold text-white">in</span>
    ),
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@TheCodeBrainsHub",
    subtitle: "AI Demos & Walkthroughs",
    badgeBg: "bg-[#dc2626]",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-4 w-4 text-white"
        aria-hidden="true"
      >
        <path d="M8 5v14l11-7z" />
      </svg>
    ),
  },
];

export default function ReviewedAcrossWeb() {
  return (
    <section className="relative w-full border-y border-slate-800/80 bg-[#0b1114] px-4 py-10 text-white sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Top Divider + Header Row */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
          <h2 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
            Reviewed across the web.
          </h2>
          <a
            href="#testimonials"
            className="inline-flex items-center gap-1.5 border-b border-white/25 pb-1 text-xs font-medium text-slate-300 transition-colors hover:border-white hover:text-white sm:text-sm"
          >
            <span>Watch client stories</span>
            <ArrowDown className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Horizontal Platform Cards Grid */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {PLATFORMS.map((item) => (
            <a
              key={item.name}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3.5 rounded-xl border border-white/10 bg-[#121a1e] px-4 py-3.5 transition-all duration-200 hover:border-white/25 hover:bg-[#172126]"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${item.badgeBg} shadow-sm`}
              >
                {item.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-white group-hover:text-blue-300 transition-colors">
                  {item.name}
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                  {item.rating === "Verified" ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  ) : item.rating ? (
                    <span className="inline-flex items-center gap-1 font-medium text-slate-200">
                      <span>{item.rating}</span>
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    </span>
                  ) : null}
                  <span className="truncate">{item.subtitle}</span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

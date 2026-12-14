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
    name: "Google Reviews",
    href: "https://g.page/r/CXXoZFnUFUGrEBM/review",
    subtitle: "Verified Google Profile",
    rating: "5.0",
    badgeBg: "bg-white",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
        />
        <path
          fill="#FBBC05"
          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
        />
      </svg>
    ),
  },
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
    badgeBg: "bg-white",
    icon: (
      <img
        src="/images/brand/techbehemoths-icon.jpg"
        alt="TechBehemoths"
        className="h-6 w-6 object-contain"
      />
    ),
  },
  {
    name: "GoodFirms",
    href: "https://www.goodfirms.co/company/the-code-brains",
    subtitle: "Company Profile • Reviews",
    rating: "5.0",
    badgeBg: "bg-[#111827]",
    icon: (
      <img
        src="/images/brand/goodfirms-icon.png"
        alt="GoodFirms"
        className="h-6 w-6 object-contain"
      />
    ),
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/the-code-brains",
    subtitle: "Official Company Page",
    badgeBg: "bg-white",
    icon: (
      <img
        src="/images/brand/linkedin-icon.jpg"
        alt="LinkedIn"
        className="h-7 w-7 rounded object-contain"
      />
    ),
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@TheCodeBrainsHub",
    subtitle: "AI Demos & Walkthroughs",
    badgeBg: "bg-white",
    icon: (
      <img
        src="/images/brand/youtube-icon.png"
        alt="YouTube"
        className="h-7 w-7 rounded object-contain"
      />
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
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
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

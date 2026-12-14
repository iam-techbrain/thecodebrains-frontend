"use client";

import React from "react";
import { Globe } from "lucide-react";

export default function WorldwideClientsBanner() {
  const countries = [
    { code: "USA", name: "USA", flag: "🇺🇸" },
    { code: "CA", name: "Canada", flag: "🇨🇦" },
    { code: "AE", name: "Dubai", flag: "🇦🇪" },
    { code: "SA", name: "Saudi Arabia", flag: "🇸🇦" },
    { code: "EU", name: "Europe", flag: "🇪🇺" },
    { code: "AU", name: "Australia", flag: "🇦🇺" },
    { code: "ZA", name: "South Africa", flag: "🇿🇦" },
    { code: "IN", name: "India", flag: "🇮🇳" },
  ];

  const displayCountries = [...countries, ...countries, ...countries];

  return (
    <div className="relative z-50 w-full overflow-hidden border-b border-indigo-100 bg-indigo-50/90 px-3 py-1.5 text-slate-700 sm:px-6">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5 text-[11px] font-medium sm:justify-center sm:text-xs">
        <div className="z-10 flex shrink-0 items-center gap-1.5 bg-indigo-50/90 pr-2 font-semibold text-primary">
          <Globe className="h-3.5 w-3.5 shrink-0 text-primary" />
          <span className="hidden sm:inline">Serving Clients Worldwide:</span>
          <span className="sm:hidden">Worldwide:</span>
        </div>

        <div className="relative min-w-0 flex-1 overflow-hidden">
          <div className="animate-marquee-worldwide flex items-center gap-3 py-0.5">
            {displayCountries.map((c, index) => (
              <React.Fragment key={`${c.code}-${index}`}>
                <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-medium text-slate-700 transition-colors hover:text-primary">
                  <span className="text-xs">{c.flag}</span>
                  <span>{c.name}</span>
                </span>
                <span className="shrink-0 text-[10px] text-indigo-300">&bull;</span>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Verified Partner & Review Badges */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <a
            href="https://techbehemoths.com/company/the-code-brains"
            target="_blank"
            rel="noopener"
            data-techbehemoths-verification=""
            className="inline-flex h-[34px] items-center rounded-md border border-indigo-200/80 bg-white px-2.5 py-1 shadow-2xs transition-colors hover:border-indigo-300"
          >
            <img
              src="https://cdn.techbehemoths.com/public/static/validation/tb-verified-logo.svg"
              alt="TechBehemoths Verification"
              className="h-5 w-auto object-contain"
            />
          </a>
          <div className="inline-flex h-[34px] items-center overflow-hidden rounded-md border border-indigo-200/80 bg-white px-2 shadow-2xs">
            <div
              className="clutch-widget"
              data-url="https://widget.clutch.co"
              data-widget-type="1"
              data-height="40"
              data-nofollow="false"
              data-expandifr="true"
              data-scale="80"
              data-clutchcompany-id="2785948"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

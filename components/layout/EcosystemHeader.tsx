"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu } from "lucide-react";
import { useLeadModal } from "@/components/providers/LeadModalContext";
import GoodFirmsBadge from "@/components/shared/GoodFirmsBadge";
import { Button, Separator, Sheet } from "@/components/ui";
import { cn } from "@/lib/utils";

export default function EcosystemHeader() {
  const pathname = usePathname();
  const { openLeadModal } = useLeadModal();
  const [isOpen, setIsOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const productsMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        productsMenuRef.current &&
        !productsMenuRef.current.contains(e.target as Node)
      ) {
        setProductsOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProductsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      const win = window as unknown as { CLUTCHCO?: { Init?: () => void } };
      win.CLUTCHCO?.Init?.();
    }, 50);
    return () => clearTimeout(timer);
  }, [isOpen]);

  const ourProducts = [
    {
      label: "DevStack",
      description: "Developer Growth & Engineering Hub",
      href: "https://devstack.thecodebrains.com",
    },
    {
      label: "SoloFlow",
      description: "Solo Founder & Freelancer Workflow",
      href: "https://soloflow.thecodebrains.com",
    },
    {
      label: "BrainDesk",
      description: "Intelligent Knowledge & Ops Desk",
      href: "https://braindesk.thecodebrains.com",
    },
  ];

  const navLinks: {
    label: string;
    href: string;
    sectionId: string;
  }[] = [
    { label: "Services", href: "/#services", sectionId: "services" },
    { label: "Automations", href: "/#automations", sectionId: "automations" },
    { label: "Projects", href: "/projects", sectionId: "projects" },
    { label: "Integrations", href: "/#integrations", sectionId: "integrations" },
    { label: "How It Works", href: "/#how-it-works", sectionId: "how-it-works" },
    { label: "Blog", href: "/blog", sectionId: "blog" },
    { label: "Contact", href: "/contact", sectionId: "contact" },
  ];

  useEffect(() => {
    const handleScroll = () => {
      if (pathname !== "/") return;
      const sections = [
        "services",
        "automations",
        "integrations",
        "how-it-works",
        "faq",
      ];
      let foundSec = "";
      for (const secId of sections) {
        const el = document.getElementById(secId);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 180 && rect.bottom >= 180) {
            foundSec = secId;
            break;
          }
        }
      }
      setActiveSection(foundSec);
    };

    handleScroll();
    globalThis.addEventListener("scroll", handleScroll, { passive: true });
    return () => globalThis.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  const isNavActive = (link: (typeof navLinks)[0]) => {
    if (link.href === "/blog") return pathname.startsWith("/blog");
    if (link.href === "/projects") return pathname.startsWith("/projects");
    if (link.href === "/contact") return pathname.startsWith("/contact");
    if (pathname === "/") return activeSection === link.sectionId;
    return false;
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Clean Brand Wordmark */}
        <Link href="/" className="flex items-center shrink-0">
          <img
            src="/images/brand/tcb-logo.png"
            alt="The Code Brains"
            style={{ height: "44px", width: "auto" }}
            className="h-10 sm:h-11 w-auto object-contain"
          />
          <span className="sr-only">The Code Brains</span>
        </Link>

        {/* Clean Center Navigation */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {navLinks.slice(0, -1).map((link) => {
            const active = isNavActive(link);
            return (
              <Link
                key={link.label}
                href={link.href}
                className={cn(
                  "rounded-lg px-2.5 xl:px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap",
                  active
                    ? "bg-slate-100 text-slate-950 font-semibold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                )}
              >
                {link.label}
              </Link>
            );
          })}

          {/* Our Products Dropdown */}
          <div
            ref={productsMenuRef}
            className="relative"
            onMouseEnter={() => setProductsOpen(true)}
            onMouseLeave={() => setProductsOpen(false)}
          >
            <button
              type="button"
              onClick={() => setProductsOpen((prev) => !prev)}
              aria-expanded={productsOpen}
              aria-haspopup="menu"
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-2.5 xl:px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap",
                productsOpen
                  ? "bg-blue-50 text-primary"
                  : "text-primary hover:bg-blue-50"
              )}
            >
              <span>Our Products</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-150",
                  productsOpen && "rotate-180"
                )}
              />
            </button>

            {productsOpen && (
              <div
                role="menu"
                className="absolute left-0 top-full z-50 w-72 pt-2"
              >
                <div className="rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                  {ourProducts.map((product) => (
                    <a
                      key={product.label}
                      href={product.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      role="menuitem"
                      onClick={() => setProductsOpen(false)}
                      className="flex items-start justify-between gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-slate-900">
                          {product.label}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {product.description}
                        </div>
                      </div>
                      <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {(() => {
            const contactLink = navLinks[navLinks.length - 1];
            const active = isNavActive(contactLink);
            return (
              <Link
                href={contactLink.href}
                className={cn(
                  "rounded-lg px-2.5 xl:px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap",
                  active
                    ? "bg-slate-100 text-slate-950 font-semibold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                )}
              >
                {contactLink.label}
              </Link>
            );
          })()}
        </nav>

        {/* Single Clean Primary Action */}
        <div className="hidden items-center sm:flex shrink-0">
          <Button
            type="button"
            size="sm"
            className="h-9 rounded-lg px-4 text-xs font-semibold shadow-none"
            onClick={() =>
              openLeadModal({
                title: "Book a Free AI Consultation",
                source: "Header Primary CTA",
                defaultNote:
                  "Requesting custom AI agent & workflow automation consultation.",
              })
            }
          >
            <span>Get Started</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <Button
            type="button"
            size="sm"
            className="h-8 rounded-lg px-3 text-xs shadow-none"
            onClick={() =>
              openLeadModal({
                title: "Book a Free AI Consultation",
                source: "Mobile Header CTA",
              })
            }
          >
            Consult
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-8 w-8 rounded-lg border-slate-200"
            onClick={() => setIsOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Clean Mobile Drawer */}
      <Sheet open={isOpen} onOpenChange={setIsOpen} title="The Code Brains">
        <nav className="flex flex-col gap-1">
          {navLinks.map((link) => {
            const active = isNavActive(link);
            return (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-slate-100 text-slate-950 font-semibold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-3 border-t border-slate-200/80 pt-3">
          <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Our Products
          </p>
          <div className="flex flex-col gap-1">
            {ourProducts.map((product) => (
              <a
                key={product.label}
                href={product.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className="inline-flex items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-blue-50"
              >
                <div className="min-w-0">
                  <div>{product.label}</div>
                  <div className="text-[11px] font-normal text-slate-500">
                    {product.description}
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </a>
            ))}
          </div>
        </div>
        <Separator className="my-4" />
        <Button
          type="button"
          className="w-full rounded-lg shadow-none"
          onClick={() => {
            setIsOpen(false);
            openLeadModal({
              title: "Book a Free AI Consultation",
              source: "Mobile Drawer CTA",
            });
          }}
        >
          <span>Get Started</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
        <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-200/80 pt-4">
          <a
            href="https://techbehemoths.com/company/the-code-brains"
            target="_blank"
            rel="noopener"
            data-techbehemoths-verification=""
            className="flex h-[56px] w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 transition-colors hover:border-slate-300"
          >
            <img
              src="/images/brand/techbehemoths-verified.jpg"
              alt="Verified on TechBehemoths"
              className="h-9 w-auto object-contain"
            />
          </a>
          <div className="flex h-[56px] w-full items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white px-3">
            <div className="w-[164px] overflow-hidden">
              <div
                className="clutch-widget"
                data-url="https://widget.clutch.co"
                data-widget-type="1"
                data-height="40"
                data-nofollow="false"
                data-expandifr="true"
                data-scale="95"
                data-clutchcompany-id="2785948"
              />
            </div>
          </div>
          <div className="flex h-[56px] w-full items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="origin-center scale-[0.9]">
              <GoodFirmsBadge />
            </div>
          </div>
          <a
            href="https://g.page/r/CXXoZFnUFUGrEBM/review"
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-[56px] w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 transition-colors hover:border-slate-300"
          >
            <img
              src="/images/brand/google-reviews.png"
              alt="Google Reviews"
              className="h-10 w-auto object-contain"
            />
          </a>
        </div>
      </Sheet>
    </header>
  );
}

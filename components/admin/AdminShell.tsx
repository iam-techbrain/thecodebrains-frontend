"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  BarChart3,
  ShieldCheck,
  ExternalLink,
  LogOut,
  Menu,
  Database,
  CheckCircle2,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { Badge, Button, Separator, Sheet } from "@/components/ui";
import { SESSION_EMAIL_KEY, SESSION_KEY } from "@/lib/adminTypes";

interface AdminShellProps {
  title: string;
  subtitle?: string;
  headerActions?: React.ReactNode;
  children: (ctx: { token: string; email: string }) => React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/leads", label: "All Leads", icon: Users },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/access", label: "Admin Access", icon: ShieldCheck },
];

export default function AdminShell({
  title,
  subtitle,
  headerActions,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      const savedToken = sessionStorage.getItem(SESSION_KEY);
      const savedEmail = sessionStorage.getItem(SESSION_EMAIL_KEY) || "";
      if (!savedToken) {
        router.replace("/admin");
        return;
      }
      setToken(savedToken);
      setEmail(savedEmail);
    } catch {
      router.replace("/admin");
    }
  }, [router]);

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_EMAIL_KEY);
    try {
      localStorage.removeItem("tcb_admin_leads_cache_v1");
      localStorage.removeItem("tcb_admin_users_cache_v1");
    } catch {
      /* ignore */
    }
    router.replace("/admin");
  };

  if (!token) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <RefreshCw className="h-3.5 w-3.5 animate-spin text-primary" />
          <span>Verifying admin session...</span>
        </div>
      </main>
    );
  }

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex h-full flex-col justify-between bg-white text-slate-700">
      <div>
        {!isMobile && (
          <div className="flex h-14 items-center border-b border-slate-200 px-4">
            <Link href="/admin/dashboard" className="flex items-center gap-2.5">
              <img
                src="/icon.png"
                alt="The Code Brains"
                className="h-7 w-7 rounded-full object-contain"
              />
              <div className="leading-tight">
                <div className="font-display text-xs font-bold text-slate-950">
                  The Code Brains
                </div>
                <div className="text-[10px] font-medium text-slate-500">
                  Admin Console
                </div>
              </div>
            </Link>
          </div>
        )}

        <div className="px-3 py-4">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Admin Console
          </p>
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-blue-50 text-primary"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  <ChevronRight
                    className={`h-3.5 w-3.5 ${
                      active ? "text-primary" : "text-slate-300"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          <Separator className="my-4" />

          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Workspace Links
          </p>
          <div className="space-y-1">
            <Link
              href="/"
              className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950"
            >
              <span>Live Website</span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            </Link>
            <Link
              href="/projects"
              className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950"
            >
              <span>Projects Page</span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            </Link>
            <Link
              href="/contact"
              className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950"
            >
              <span>Contact Form</span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Profile & Sign Out */}
      <div className="border-t border-slate-200 p-3">
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
            AA
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold text-slate-900">Afzal Alam</div>
            <div className="truncate text-[10px] text-slate-500">
              {email || "Authorized Admin"}
            </div>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleLogout}
          className="mt-2 w-full justify-center gap-1.5 rounded-lg border-slate-200 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900">
      {/* Fixed Non-Scrolling White Sidebar */}
      <aside className="hidden h-full w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Drawer */}
      <Sheet
        side="left"
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        title="The Code Brains Admin"
        className="p-4"
      >
        <SidebarContent isMobile />
      </Sheet>

      {/* Scrollable Main Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        {/* Top Admin Header */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setMobileOpen(true)}
              className="h-8 w-8 shrink-0 rounded-lg border-slate-200 bg-white text-slate-800 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="font-display text-sm font-bold text-slate-950 sm:text-base">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden text-[11px] text-slate-500 sm:block">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {headerActions}
            <Badge
              variant="success"
              className="hidden gap-1.5 px-2.5 py-1 text-[11px] md:inline-flex"
            >
              <Database className="h-3 w-3" />
              <span>D1 Live</span>
            </Badge>
            <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3 sm:flex">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white">
                AA
              </span>
              <span className="text-xs font-semibold text-slate-800">Afzal Alam</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">{children({ token, email })}</div>
        </main>

        {/* Admin Footer */}
        <footer className="shrink-0 border-t border-slate-200 bg-white px-4 py-3.5 text-xs text-slate-500 sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 sm:flex-row">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>
                The Code Brains Admin Console &bull; Managed by{" "}
                <strong className="text-slate-800">Afzal Alam</strong>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/admin/dashboard" className="hover:text-slate-900">
                Overview
              </Link>
              <Link href="/admin/leads" className="hover:text-slate-900">
                All Leads
              </Link>
              <Link href="/admin/analytics" className="hover:text-slate-900">
                Analytics
              </Link>
              <Link href="/admin/access" className="hover:text-slate-900">
                Admin Access
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

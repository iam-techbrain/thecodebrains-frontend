"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  BarChart3,
  ShieldCheck,
  Settings,
  LogOut,
  PanelLeft,
  Search,
  Bell,
  ChevronRight,
  ChevronDown,
  ChevronsUpDown,
  RefreshCw,
  Globe,
  FolderKanban,
  Mail,
  X,
  ArrowRight,
  Database,
  Sun,
  Moon,
  UserCog,
} from "lucide-react";
import { Sheet } from "@/components/ui";
import {
  ADMIN_THEME_KEY,
  LeadRecord,
  SESSION_EMAIL_KEY,
  SESSION_KEY,
} from "@/lib/adminTypes";
import {
  clearAdminCache,
  getInitials,
  useCachedAdminUsers,
} from "@/lib/useAdminCache";

interface AdminShellProps {
  title: string;
  subtitle?: string;
  headerActions?: React.ReactNode;
  children: (ctx: {
    token: string;
    email: string;
    role: "super_admin" | "admin";
    name: string;
  }) => React.ReactNode;
}

const PRIMARY_NAV = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/leads", label: "All Leads", icon: Users },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/access", label: "Admin Access", icon: ShieldCheck },
  { href: "/admin/settings", label: "Profile & Settings", icon: Settings },
];

const WEBSITE_NAV = [
  { href: "/", label: "Live Website", icon: Globe },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/contact", label: "Contact Form", icon: Mail },
];

const COMMAND_ITEMS = [
  { label: "Overview Dashboard", href: "/admin/dashboard", category: "Pages" },
  { label: "All Client Leads", href: "/admin/leads", category: "Pages" },
  { label: "Lead Analytics", href: "/admin/analytics", category: "Pages" },
  { label: "Admin Access & Roles", href: "/admin/access", category: "Pages" },
  { label: "Profile & Settings", href: "/admin/settings", category: "Pages" },
  { label: "Live Website", href: "/", category: "Website" },
  { label: "Projects Page", href: "/projects", category: "Website" },
];

export default function AdminShell({
  title,
  headerActions,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [newLeadsCount, setNewLeadsCount] = useState<number>(0);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const userMenuRef = useRef<HTMLDivElement>(null);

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

      const savedTheme = localStorage.getItem(ADMIN_THEME_KEY);
      if (savedTheme === "dark" || savedTheme === "light") {
        setTheme(savedTheme);
      }

      const cached = localStorage.getItem("tcb_admin_leads_cache_v1");
      if (cached) {
        const parsed = JSON.parse(cached) as LeadRecord[];
        if (Array.isArray(parsed)) {
          setNewLeadsCount(
            parsed.filter((l) => (l.status || "New Lead") === "New Lead").length
          );
        }
      }
    } catch {
      router.replace("/admin");
    }
  }, [router, pathname]);

  // Listen for theme changes triggered from /admin/settings
  useEffect(() => {
    const onThemeEvent = () => {
      try {
        const saved = localStorage.getItem(ADMIN_THEME_KEY);
        if (saved === "dark" || saved === "light") setTheme(saved);
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("tcb-admin-theme-change", onThemeEvent);
    return () => window.removeEventListener("tcb-admin-theme-change", onThemeEvent);
  }, []);

  // Close user dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Cmd+K / Ctrl+K shortcut for quick command search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setUserMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const { currentUser } = useCachedAdminUsers(token || "", email);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    try {
      localStorage.setItem(ADMIN_THEME_KEY, next);
      window.dispatchEvent(new Event("tcb-admin-theme-change"));
    } catch {
      /* ignore */
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_EMAIL_KEY);
    clearAdminCache();
    router.replace("/admin");
  };

  if (!token) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
          <RefreshCw className="h-3.5 w-3.5 animate-spin text-zinc-900" />
          <span>Verifying admin session...</span>
        </div>
      </main>
    );
  }

  const displayName = currentUser.name || email.split("@")[0] || "Admin";
  const displayEmail = currentUser.email || email;
  const displayRole = currentUser.role || "admin";
  const initials = getInitials(displayName, displayEmail);

  const filteredCommands = COMMAND_ITEMS.filter((item) =>
    item.label.toLowerCase().includes(cmdQuery.toLowerCase())
  );

  const SidebarContent = ({
    isMobile = false,
    collapsed = false,
  }: {
    isMobile?: boolean;
    collapsed?: boolean;
  }) => (
    <div className="flex h-full flex-col justify-between bg-[#fafafa] text-zinc-700">
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        {!isMobile && (
          <div
            className={`flex h-14 items-center border-b border-zinc-200/80 ${
              collapsed ? "justify-center px-2" : "px-3"
            }`}
          >
            <Link
              href="/admin/dashboard"
              title="The Code Brains Admin Console"
              className={`flex items-center rounded-lg transition-colors hover:bg-zinc-200/60 ${
                collapsed ? "justify-center p-1.5" : "w-full justify-between px-2 py-1.5"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white shadow-2xs">
                  <img
                    src="/icon.png"
                    alt="The Code Brains"
                    className="h-5 w-5 object-contain"
                  />
                </div>
                {!collapsed && (
                  <div className="min-w-0 leading-tight">
                    <div className="truncate text-[13px] font-semibold text-zinc-900">
                      The Code Brains
                    </div>
                    <div className="truncate text-[11px] text-zinc-500">
                      Admin Console
                    </div>
                  </div>
                )}
              </div>
              {!collapsed && (
                <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
              )}
            </Link>
          </div>
        )}

        <div className={`space-y-5 py-4 ${collapsed ? "px-2" : "px-3"}`}>
          {/* Group 1: Admin Console */}
          <div>
            {!collapsed && (
              <p className="px-2.5 pb-1.5 text-[11px] font-medium text-zinc-500">
                Admin Console
              </p>
            )}
            <nav className="space-y-1">
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center rounded-md transition-colors ${
                      collapsed
                        ? "justify-center p-2.5"
                        : "justify-between px-2.5 py-2 text-[13px] font-medium"
                    } ${
                      active
                        ? "bg-zinc-200/75 font-semibold text-zinc-950"
                        : "text-zinc-700 hover:bg-zinc-200/50 hover:text-zinc-950"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0 text-zinc-700" />
                      {!collapsed && <span>{item.label}</span>}
                    </span>
                    {!collapsed && (
                      <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Group 2: Website */}
          <div>
            {!collapsed ? (
              <p className="px-2.5 pb-1.5 text-[11px] font-medium text-zinc-500">
                Website
              </p>
            ) : (
              <div className="mx-auto my-2 h-[1px] w-6 bg-zinc-200" />
            )}
            <nav className="space-y-1">
              {WEBSITE_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center rounded-md text-zinc-700 transition-colors hover:bg-zinc-200/50 hover:text-zinc-950 ${
                      collapsed
                        ? "justify-center p-2.5"
                        : "justify-between px-2.5 py-2 text-[13px] font-medium"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0 text-zinc-700" />
                      {!collapsed && <span>{item.label}</span>}
                    </span>
                    {!collapsed && (
                      <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* Bottom Profile Card -> Opens Profile & Settings */}
      <div className="border-t border-zinc-200/80 p-3">
        <Link
          href="/admin/settings"
          title={collapsed ? `${displayName} • Profile & Settings` : undefined}
          onClick={() => setMobileOpen(false)}
          className={`flex items-center rounded-lg transition-colors hover:bg-zinc-200/50 ${
            collapsed ? "justify-center p-1" : "justify-between gap-2 px-2 py-1.5"
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-xs font-semibold text-white">
              {initials}
            </div>
            {!collapsed && (
              <div className="min-w-0 leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[13px] font-semibold text-zinc-900">
                    {displayName}
                  </span>
                  {displayRole === "super_admin" && (
                    <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-indigo-700">
                      Super
                    </span>
                  )}
                </div>
                <div className="truncate text-[11px] text-zinc-500">
                  {displayEmail}
                </div>
              </div>
            )}
          </div>
          {!collapsed && <Settings className="h-3.5 w-3.5 shrink-0 text-zinc-400" />}
        </Link>
      </div>
    </div>
  );

  return (
    <div
      className={`flex h-screen w-full overflow-hidden bg-white text-zinc-900 ${
        theme === "dark" ? "tcb-admin-dark" : ""
      }`}
    >
      {/* Fixed Non-Scrolling Left Sidebar (Full w-64 or Icon-Rail w-16) */}
      <aside
        className={`hidden h-full shrink-0 border-r border-zinc-200/90 bg-[#fafafa] transition-all duration-200 lg:block ${
          sidebarCollapsed ? "w-16" : "w-64"
        }`}
      >
        <SidebarContent collapsed={sidebarCollapsed} />
      </aside>

      {/* Mobile Sidebar Drawer */}
      <Sheet
        side="left"
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        title="The Code Brains Admin"
        className="p-0"
      >
        <SidebarContent isMobile />
      </Sheet>

      {/* Scrollable Right Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-zinc-50/40">
        {/* Top Shadcn-Style Admin Header */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-zinc-200/90 bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              className="hidden h-8 w-8 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 lg:inline-flex"
              aria-label="Toggle sidebar"
              title="Toggle sidebar"
            >
              <PanelLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 lg:hidden"
              aria-label="Open menu"
            >
              <PanelLeft className="h-4 w-4" />
            </button>

            <div className="h-4 w-[1px] bg-zinc-200" />

            <h1 className="text-sm font-semibold text-zinc-900 sm:text-[15px]">
              {title}
            </h1>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2">
            {headerActions}

            {/* Cmd+K Search Pill */}
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="inline-flex h-8 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs text-zinc-500 shadow-2xs transition-colors hover:bg-zinc-50 hover:text-zinc-900"
            >
              <Search className="h-3.5 w-3.5 text-zinc-500" />
              <span className="hidden sm:inline">Search...</span>
              <kbd className="hidden rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 sm:inline">
                ⌘ K
              </kbd>
            </button>

            {/* Notification Bell */}
            <Link
              href="/admin/leads"
              title={
                newLeadsCount > 0
                  ? `${newLeadsCount} new client leads`
                  : "Client leads"
              }
              className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-50"
            >
              <Bell className="h-4 w-4" />
              {newLeadsCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                  {newLeadsCount > 9 ? "9+" : newLeadsCount}
                </span>
              )}
            </Link>

            {/* D1 Live Pill */}
            <div className="hidden items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 md:inline-flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <Database className="h-3 w-3 text-zinc-500" />
              <span>D1 Live</span>
            </div>

            {/* User Profile Dropdown (Logged-in Name + Settings + White/Black + Logout) */}
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className="inline-flex h-8 items-center gap-2 rounded-lg border border-zinc-200 bg-white pl-1.5 pr-2.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-50"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-zinc-900 text-[10px] font-bold text-white">
                  {initials}
                </span>
                <span className="hidden max-w-[110px] truncate sm:inline">
                  {displayName}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl">
                  <div className="border-b border-zinc-100 px-2.5 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-zinc-900">
                        {displayName}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          displayRole === "super_admin"
                            ? "bg-indigo-50 text-indigo-700"
                            : "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        {displayRole === "super_admin" ? "Super Admin" : "Admin"}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                      {displayEmail}
                    </p>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/admin/settings"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
                    >
                      <UserCog className="h-3.5 w-3.5 text-zinc-500" />
                      <span>Profile & Settings</span>
                    </Link>

                    <button
                      type="button"
                      onClick={toggleTheme}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
                    >
                      <span className="flex items-center gap-2">
                        {theme === "light" ? (
                          <Moon className="h-3.5 w-3.5 text-zinc-500" />
                        ) : (
                          <Sun className="h-3.5 w-3.5 text-amber-500" />
                        )}
                        <span>
                          {theme === "light" ? "Dark Mode (Black)" : "Light Mode (White)"}
                        </span>
                      </span>
                      <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-500">
                        {theme === "light" ? "Off" : "On"}
                      </span>
                    </button>
                  </div>

                  <div className="border-t border-zinc-100 pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            {children({
              token,
              email: displayEmail,
              role: displayRole,
              name: displayName,
            })}
          </div>
        </main>

        {/* Clean Shadcn-Style Footer */}
        <footer className="shrink-0 border-t border-zinc-200/90 bg-white px-4 py-3.5 text-xs text-zinc-500 sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 sm:flex-row">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>
                The Code Brains Admin Console &bull; Signed in as{" "}
                <strong className="font-semibold text-zinc-800">
                  {displayName}
                </strong>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/admin/dashboard" className="hover:text-zinc-900">
                Overview
              </Link>
              <Link href="/admin/leads" className="hover:text-zinc-900">
                All Leads
              </Link>
              <Link href="/admin/analytics" className="hover:text-zinc-900">
                Analytics
              </Link>
              <Link href="/admin/access" className="hover:text-zinc-900">
                Admin Access
              </Link>
              <Link href="/admin/settings" className="hover:text-zinc-900">
                Settings
              </Link>
              <span className="text-zinc-300">|</span>
              <span className="text-zinc-400">
                &copy; {new Date().getFullYear()} The Code Brains
              </span>
            </div>
          </div>
        </footer>
      </div>

      {/* Quick Command Search Dialog (Cmd+K) */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-24 backdrop-blur-xs"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-zinc-200 px-3.5 py-2.5">
              <Search className="h-4 w-4 text-zinc-400" />
              <input
                type="text"
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to page..."
                className="w-full bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2">
              {filteredCommands.length === 0 ? (
                <p className="py-6 text-center text-xs text-zinc-400">
                  No matching pages found.
                </p>
              ) : (
                filteredCommands.map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => {
                      setCmdOpen(false);
                      setCmdQuery("");
                      router.push(item.href);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950"
                  >
                    <span>{item.label}</span>
                    <span className="flex items-center gap-1 text-[11px] text-zinc-400">
                      {item.category}
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

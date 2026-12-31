"use client";

import { useState, useEffect, useCallback } from "react";
import type { AdminRole, LeadRecord } from "@/lib/adminTypes";

const LEADS_CACHE_KEY = "tcb_admin_leads_cache_v1";
const USERS_CACHE_KEY = "tcb_admin_users_cache_v1";
const ME_CACHE_KEY = "tcb_admin_me_cache_v1";

export interface AdminUserRecord {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  is_active?: number;
  created_at: string;
}

export interface CurrentAdminInfo {
  email: string;
  name: string;
  role: AdminRole;
}

export function getInitials(name?: string, email?: string): string {
  const source = (name || email || "AD").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function clearAdminCache(): void {
  try {
    localStorage.removeItem(LEADS_CACHE_KEY);
    localStorage.removeItem(USERS_CACHE_KEY);
    localStorage.removeItem(ME_CACHE_KEY);
  } catch {
    /* ignore */
  }
}

function readCache<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeCache<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota errors */
  }
}

export function useCachedLeads(token: string, email: string) {
  const [leads, setLeadsState] = useState<LeadRecord[]>(() =>
    readCache<LeadRecord[]>(LEADS_CACHE_KEY, [])
  );
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState("");

  const setLeads = useCallback(
    (updater: LeadRecord[] | ((prev: LeadRecord[]) => LeadRecord[])) => {
      setLeadsState((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        writeCache(LEADS_CACHE_KEY, next);
        return next;
      });
    },
    []
  );

  const refresh = useCallback(async () => {
    if (!token) return;
    setIsFetching(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        headers: { "x-admin-token": token, "x-admin-email": email },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to refresh leads.");
        return;
      }
      const fresh = Array.isArray(data.leads) ? (data.leads as LeadRecord[]) : [];
      setLeads(fresh);
    } catch {
      setError("Network error while syncing leads.");
    } finally {
      setIsFetching(false);
    }
  }, [token, email, setLeads]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { leads, setLeads, isFetching, error, setError, refresh };
}

export function useCachedAdminUsers(token: string, email: string) {
  const [users, setUsersState] = useState<AdminUserRecord[]>(() =>
    readCache<AdminUserRecord[]>(USERS_CACHE_KEY, [])
  );
  const [currentUser, setCurrentUserState] = useState<CurrentAdminInfo>(() =>
    readCache<CurrentAdminInfo>(ME_CACHE_KEY, {
      email,
      name: email ? email.split("@")[0] : "Admin",
      role: "admin",
    })
  );
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState("");

  const setUsers = useCallback(
    (updater: AdminUserRecord[] | ((prev: AdminUserRecord[]) => AdminUserRecord[])) => {
      setUsersState((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        writeCache(USERS_CACHE_KEY, next);
        return next;
      });
    },
    []
  );

  const setCurrentUser = useCallback((next: CurrentAdminInfo) => {
    setCurrentUserState(next);
    writeCache(ME_CACHE_KEY, next);
  }, []);

  const refresh = useCallback(async () => {
    if (!token) return;
    setIsFetching(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", {
        headers: { "x-admin-token": token, "x-admin-email": email },
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        if (Array.isArray(data.users)) {
          setUsers(data.users as AdminUserRecord[]);
        }
        if (data.currentUser) {
          setCurrentUser(data.currentUser as CurrentAdminInfo);
        }
      } else if (!res.ok) {
        setError(data.error || "Failed to load admin users.");
      }
    } catch {
      setError("Network error while loading admin users.");
    } finally {
      setIsFetching(false);
    }
  }, [token, email, setUsers, setCurrentUser]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    users,
    setUsers,
    currentUser,
    setCurrentUser,
    isFetching,
    error,
    setError,
    refresh,
  };
}

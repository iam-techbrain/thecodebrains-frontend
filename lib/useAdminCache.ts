"use client";

import { useState, useEffect, useCallback } from "react";
import type { LeadRecord } from "@/lib/adminTypes";

const LEADS_CACHE_KEY = "tcb_admin_leads_cache_v1";
const USERS_CACHE_KEY = "tcb_admin_users_cache_v1";

export interface AdminUserRecord {
  id: string;
  email: string;
  name: string;
  created_at: string;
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

  const refresh = useCallback(async () => {
    if (!token) return;
    setIsFetching(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", {
        headers: { "x-admin-token": token, "x-admin-email": email },
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && Array.isArray(data.users)) {
        setUsers(data.users as AdminUserRecord[]);
      } else if (!res.ok) {
        setError(data.error || "Failed to load admin users.");
      }
    } catch {
      setError("Network error while loading admin users.");
    } finally {
      setIsFetching(false);
    }
  }, [token, email, setUsers]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { users, setUsers, isFetching, error, setError, refresh };
}

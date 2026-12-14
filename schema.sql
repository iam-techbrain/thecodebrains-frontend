-- Cloudflare D1 Schema for The Code Brains (TCB) Website Leads
-- Note: functions/api/leads.ts also auto-creates this table on the first lead submission.

CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company TEXT,
  source TEXT,
  plan TEXT,
  country TEXT,
  message TEXT,
  page_url TEXT,
  page_title TEXT,
  referrer TEXT,
  utm_details TEXT,
  device_type TEXT,
  status TEXT DEFAULT 'new'
);

CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads (created_at DESC);

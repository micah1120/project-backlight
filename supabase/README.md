# Supabase for Project Backlight

## Setup

1. Create a project at [supabase.com](https://supabase.com).
2. Run `migrations/001_studio_operations.sql` in **SQL Editor**.
3. Copy **Project URL**, **anon key** (for optional client auth), and **service role key** (server only).

## Vercel environment variables

| Variable | Where |
| -------- | ----- |
| `VITE_SUPABASE_URL` | Client (optional auth) |
| `VITE_SUPABASE_ANON_KEY` | Client |
| `SUPABASE_URL` | Server API (same URL as above) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server API only — never `VITE_` |
| `RESEND_API_KEY` | Optional — studio email alerts |
| `STUDIO_NOTIFY_EMAIL` | Inbox for leads (default: hello@projectbacklight.com) |
| `STUDIO_EMAIL_FROM` | Resend verified sender |

Without Supabase keys, the site still works; `/api/*` submit routes return **503** and data stays in sessionStorage only.

Without Resend, submissions are stored in Supabase and logged in Vercel function logs.
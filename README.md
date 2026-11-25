# React Vite Starter (full boilerplate)

GitHub-ready template: **React 19**, **Vite**, **React Router**, **Tailwind v4**, **shadcn/ui**, **TanStack Query**, **React Hook Form + Zod**, **Supabase Auth** (optional), **next-themes**, **Vitest**, and **GitHub Actions CI**. Deploy on **Vercel**.

## Quick start

```bash
npm install
npm run dev
```

| Command           | Description              |
| ----------------- | ------------------------ |
| `npm run dev`     | Dev server               |
| `npm run build`   | Production build         |
| `npm run lint`    | oxlint                   |
| `npm run test`    | Vitest (watch)           |
| `npm run test:run`| Vitest (CI)              |

## What's included

- **Routes:** `/`, `/about`, `/contact`, `/login`, `/dashboard` (protected), 404
- **Auth:** `AuthProvider`, email/password sign-in & sign-up, `ProtectedRoute`
- **Data:** `useProfile()` sample query (Supabase `auth.getUser()`)
- **Forms:** Contact (demo toast), Login (Supabase when configured)
- **UX:** Error boundary, Sonner toasts, light/dark/system theme
- **Env:** `src/env.ts` validates `VITE_*` (both Supabase vars required together)

## Environment variables

Copy `.env.example` → `.env.local`:

| Variable | Required | Description |
| -------- | -------- | ----------- |
| `VITE_APP_NAME` | No | Brand name (default: Starter) |
| `VITE_SUPABASE_URL` | Pair | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Pair | Supabase anon key |

On **Vercel**, add the same `VITE_*` variables for Production (and Preview if needed). Never commit `.env.local`.

### Enable Supabase Auth

1. Create a project at [supabase.com](https://supabase.com).
2. **Authentication → Providers → Email** — enable email/password.
3. Copy URL + anon key into `.env.local` and Vercel.
4. Visit `/login` to sign up or sign in; `/dashboard` is protected.

## Vercel deploy

1. Push to GitHub.
2. **Import** repo in Vercel (framework: Vite).
3. Build: `npm run build`, output: `dist`.
4. Add env vars when using Supabase.
5. `vercel.json` provides SPA fallback for client-side routes.

## Use as a GitHub template

1. Push to a new repo.
2. **Settings → General → Template repository** (enable).
3. **Use this template** for each new app.

## Customize

- Branding & nav: `src/config/site.ts`
- Logo: `src/components/Logo.tsx`
- Routes: `src/App.tsx`
- shadcn: `npx shadcn@latest add <component>` (writes to `src/components/ui`)

## Project structure

```
src/
  components/   layout, forms, ui
  contexts/     AuthProvider
  hooks/        useProfile
  lib/          supabase, schemas, utils
  pages/        route screens
  providers/    Query, theme, auth shell
  env.ts        validated environment
```
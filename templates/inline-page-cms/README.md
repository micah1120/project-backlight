# inline-page-cms

Simple **S&K-style** client editing for React + Supabase sites:

- **`/portal`** login → edit on the live site  
- Orange dashed outlines on inner content  
- Modals → **Save & Publish**  
- Bottom bar: *Editing — click any outlined item* + **Log out**

Reference demo: [sandkwindowcleaning.com/portal](https://sandkwindowcleaning.com/portal)

## Quick start

1. Copy `src/inline-cms` into your client app (e.g. `src/lib/inline-cms`).
2. Run `supabase/003_client_site_content.sql` in the client Supabase project.
3. Create bucket **`site-media`** (public read, auth upload).
4. Invite the client in Supabase Auth.
5. Wrap your app with `InlineCmsProvider` + `InlineCmsChrome` (see `examples/`).
6. Add route `/portal` using `WebsitePortalPage`.
7. Wrap page copy with `EditableText` and `EditableImage` — **not** header/footer.

## Dependencies (client app)

- `react`, `react-router-dom`, `@supabase/supabase-js`, `sonner` (toasts)
- `lucide-react`, `clsx`, `tailwind-merge` (for `cn` helper included in package)
- Tailwind CSS (utility classes in components)

## Content keys

Stable IDs such as `home.hero.title`, `about.intro.p1`. Stored in `site_content.content_key`.

## Theming

```ts
config={{
  storageBucket: 'site-media',
  theme: { accentButton: 'bg-[#ea580c] hover:bg-[#c2410c]' },
}}
```

## Maintained from Project Backlight

Canonical source: [micah1120/project-backlight](https://github.com/micah1120/project-backlight) — run `scripts/sync-inline-cms-github-template.sh` to refresh this repo.

When starting a client site, clone or subtree this repo, or copy `src/inline-cms` from the latest release.
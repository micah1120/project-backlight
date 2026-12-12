#!/usr/bin/env bash
# Builds a portable copy under templates/inline-page-cms/ for its own GitHub repo.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/templates/inline-page-cms"
PKG="$OUT/src/inline-cms"

rm -rf "$PKG"
mkdir -p "$PKG" "$OUT/supabase" "$OUT/examples"

cp "$ROOT/src/lib/inline-cms/"*.ts "$ROOT/src/lib/inline-cms/"*.tsx "$PKG/"
cp "$ROOT/supabase/migrations/003_client_site_content.sql" "$OUT/supabase/003_client_site_content.sql"
cp "$ROOT/templates/inline-page-cms/README.md" "$OUT/README.md" 2>/dev/null || true

# Portable imports (no @/ alias required in client projects).
if [[ "$(uname)" == Darwin ]]; then
  sed -i '' 's|@/lib/inline-cms/|./|g' "$PKG"/*
  sed -i '' 's|@/lib/utils|./utils|g' "$PKG"/*
else
  sed -i 's|@/lib/inline-cms/|./|g' "$PKG"/*
  sed -i 's|@/lib/utils|./utils|g' "$PKG"/*
fi

cat > "$PKG/utils.ts" <<'EOF'
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
EOF

cat > "$OUT/examples/AppProviders.snippet.tsx" <<'EOF'
import { InlineCmsChrome, InlineCmsProvider } from '../src/inline-cms'
import { supabase } from './lib/supabase'

export function AppWithClientCms({ children }: { children: React.ReactNode }) {
  if (!supabase) return children
  return (
    <InlineCmsProvider client={supabase} config={{ storageBucket: 'site-media' }}>
      {children}
      <InlineCmsChrome />
    </InlineCmsProvider>
  )
}
EOF

cat > "$OUT/examples/PortalPage.example.tsx" <<'EOF'
import { WebsitePortalPage } from '../src/inline-cms'

export function PortalPage() {
  return (
    <WebsitePortalPage
      businessName="Your Client LLC"
      redirectTo="/"
      buttonClassName="bg-[#ea580c] hover:bg-[#c2410c]"
    />
  )
}
EOF

cat > "$OUT/.gitignore" <<'EOF'
.DS_Store
EOF

echo "Synced portable template to $OUT"
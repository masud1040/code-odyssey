## Goal
Admin sidebar এর nav items সব theme এ (light ও dark) clearly visible রাখা।

## Problem
বর্তমানে `AdminLayout.tsx` এ hardcoded `!text-foreground`, `!bg-primary`, `!text-primary-foreground` use করা হয়েছে। Sidebar এর নিজস্ব tokens (`--sidebar-*`) আছে যা light/dark mode উভয়ের জন্য properly defined, কিন্তু সেগুলো use হচ্ছে না। ফলে কিছু theme combination এ contrast কম হচ্ছে।

## Changes

### `src/pages/admin/AdminLayout.tsx`
- NavLink এর className থেকে `!text-foreground`, `!bg-primary`, `!text-primary-foreground`, `!bg-accent`, `!text-primary` সরিয়ে sidebar-specific tokens use করা:
  - Inactive: `text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground`
  - Active: `bg-sidebar-primary text-sidebar-primary-foreground font-semibold shadow-soft`
- Footer buttons (View Site, Logout) এও একই sidebar tokens apply করা।
- `Sidebar` component এ `bg-card` override remove করে default `bg-sidebar` ব্যবহার করতে দেওয়া।

### `src/index.css` (light mode tune)
- Light mode এ `--sidebar-foreground` কে আরো dark করা (e.g. `222 47% 11%` already ok) — verify contrast।
- Dark mode এ `--sidebar-foreground` কে আরো bright করা: `210 40% 98%` (পুরোপুরি white-ish) যাতে dark sidebar bg এ clearly পড়া যায়।
- Active state এর জন্য `--sidebar-primary-foreground` dark mode এ `222 47% 11%` (dark) রাখা যাতে light blue active bg এর উপর readable হয়।

## Out of scope
Other admin pages, business logic, routing — কোনো কিছুই touch হবে না, শুধু sidebar styling।

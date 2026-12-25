# Using it in the code

The site uses Tailwind 4 and shadcn/ui. Keep the shadcn variable names and point them at these tokens in `globals.css`.

| shadcn variable | Token |
|---|---|
| `--background` | `surface` (public), `canvas` (dashboards) |
| `--foreground` | `ink` |
| `--card`, `--popover` | `panel` |
| `--card-foreground`, `--popover-foreground` | `ink` |
| `--primary`, `--primary-foreground` | `primary`, `on-primary` |
| `--secondary`, `--secondary-foreground` | `sky-tint`, `on-sky-tint` |
| `--accent`, `--accent-foreground` | `sky`, `on-sky` |
| `--muted`, `--muted-foreground` | `panel-sub`, `ink-muted` |
| `--destructive` | `danger` |
| `--border` | `line` |
| `--input` | `line-strong` |
| `--ring` | `focus` |
| `--sidebar`, `--sidebar-foreground` | `sidebar`, `on-navy-muted` |
| `--sidebar-primary`, `--sidebar-primary-foreground` | `sky`, `on-sky` |

Set the default theme to light and switch with `data-theme` on `<html>`. Load both fonts with `next/font/google`.

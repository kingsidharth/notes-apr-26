# Markdown Notes

A minimal notes app with a live Markdown editor. Built from scratch with:

- **Next.js 14** (App Router) — framework, dev server, and build
- **React 18**
- **TanStack Router** — client-side routing for the app (`/` and `/notes/$noteId`)
- **TanStack Query** — data fetching / mutation / cache layer over the store
- **Tailwind CSS** — styling
- **marked** — Markdown rendering
- **localStorage** — MVP persistence (no backend)

## Features

- Create new notes
- Edit notes in Markdown with a live split-pane preview (edit / split / preview views)
- Auto-save while typing (debounced)
- Delete notes
- Note titles are derived automatically from the first line
- Everything persists locally in the browser

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## How the stack fits together

Next.js and TanStack Router each ship a router, so they aren't a native pair.
Here they're layered deliberately:

- Next.js owns the build and serves the app shell. A single optional catch-all
  route (`app/[[...slug]]/page.tsx`) responds to **every** path with the same
  page, so deep links like `/notes/abc` load and refresh cleanly.
- That page mounts the SPA **client-only** (`ssr: false`), and from there
  **TanStack Router** takes over all in-app navigation using browser history.
- **TanStack Query** wraps a small async `storage` module (localStorage) so the
  data layer already reads like a real API — swapping in a backend later means
  changing only `src/lib/storage.ts`.

## Project structure

```
app/
  layout.tsx              # Next.js root layout + global styles
  [[...slug]]/page.tsx    # catch-all → mounts the SPA
src/
  ClientApp.tsx           # client-only dynamic mount
  App.tsx                 # QueryClient + Router providers
  router.tsx              # TanStack Router route tree
  routes/                 # root layout, index, note editor screens
  components/Sidebar.tsx  # note list + create
  lib/
    storage.ts            # localStorage-backed store (the "backend")
    notes.ts              # TanStack Query hooks
    markdown.ts           # marked wrapper
    types.ts
```

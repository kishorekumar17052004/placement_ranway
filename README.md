# Runway — Placement Prep Tracker

A React + Vite TODO web app for your July–September MERN placement roadmap.
Tracks a daily schedule checklist, weekly/monthly roadmap, skills & portfolio
checklists, company-application counters, and a day-streak. All progress is
saved to your browser's `localStorage`, so it persists across visits (per browser).

## Run it locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

## Build for production

```bash
npm run build
npm run preview   # optional, serves the production build locally
```

The production files land in `dist/` — deploy that folder to any static host
(Vercel, Netlify, GitHub Pages, etc.).

## Notes

- The plan's start/end dates are set in `src/App.jsx` (`START` / `END`
  constants, currently July 1 – Sept 30, 2026). Change these if your dates differ.
- Data is stored per-browser via `localStorage` under keys prefixed `runway:`.
  Clearing site data / browser storage will reset your progress.
- Streak logic: a day counts toward your streak once 70%+ of that day's
  schedule blocks are checked off.

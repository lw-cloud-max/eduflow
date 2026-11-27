# EduFlow

A responsive school management dashboard built with the existing Next.js App Router, TypeScript, and Tailwind CSS setup. This first version is a frontend-only preview: no database, authentication, API keys, or external services are connected.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000. The installed Next.js version includes its own guides in `node_modules/next/dist/docs/`; read those before changing framework code.

## Available features

- Responsive desktop sidebar and keyboard-accessible mobile navigation.
- Student, teacher, class, and attendance overview cards.
- Weekly attendance comparison, recent activity, upcoming event details, and grade distribution.
- Global workspace search with Ctrl/Cmd+K, sample notifications, and profile dialogs.
- Searchable sample directories for Students, Teachers, Classes, Attendance, and Results.
- CSV downloads for the school overview and filtered directories.
- Read-only school settings, explicit demo labels, and a custom not-found page.

## Project structure

- `app/layout.tsx`: shared dashboard layout, existing Geist fonts, and EduFlow metadata.
- `app/page.tsx`: dashboard entry point.
- `app/[section]/page.tsx`: statically generated workspace section routes.
- `app/[section]/loading.tsx`: workspace loading state.
- `app/not-found.tsx` and `app/icon.svg`: not-found screen and app icon.
- `app/globals.css`: Tailwind theme tokens and shared interface styles.
- `components/dashboard/dashboard-shell.tsx`: sidebar, top bar, search, mobile navigation, and profile/help dialogs.
- `components/dashboard/dashboard-overview.tsx`: overview cards, activities, events, and grade distribution.
- `components/dashboard/attendance-chart.tsx`: dependency-free interactive SVG chart.
- `components/dashboard/directory-view.tsx`: reusable searchable directory and read-only settings view.
- `components/ui/`: shared icons and accessible native-dialog wrapper.
- `lib/sample-data.ts`: typed fictional school data, centralized for later API integration.
- `lib/export-csv.ts`: browser-only CSV download utility.

## Sample data

The dashboard uses a fixed November 27, 2026 snapshot for fictional Oakridge Academy. Relative activity times and “today” refer to that snapshot. Chart periods are November 23–27 and November 16–20, 2026; attendance totals always describe the snapshot day. Directory pages show selected example records rather than the entire 1,248-student school. UI state is temporary and resets on reload. Settings are intentionally read-only.

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```

The existing `next/font/google` setup may require network access to fetch Geist fonts on an uncached build. No project configuration or dependencies were changed for the dashboard.

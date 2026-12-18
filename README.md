# StudySprint

StudySprint is a browser-based smart study planner and productivity dashboard. It helps students record study sessions, track weekly hour targets, monitor subject confidence, spot revision gaps, and build consistent study streaks — entirely client-side with zero login or backend required.

## Purpose

Many study trackers feel cluttered or require account creation. StudySprint provides a focused, privacy-friendly personal workspace that runs directly in the browser and stores every record, subject, preference, and exam countdown inside `localStorage`.

## Features

- **Three-Panel Responsive Dashboard**: Persistent left navigation sidebar, central study dashboard, and right-side utility panel (Pomodoro timer, latest 5 entries, quick filters, and Add/Edit/Delete controls). Adapts smoothly to tablet and mobile screens.
- **Compulsory Smart Alerts**:
  - *Subject Inactivity*: Flags active subjects not studied for 3 or more full calendar days (and notes active subjects with no logged sessions yet). Clears automatically once a session is recorded.
  - *Weekly Goal*: Dynamically compares the last 7 calendar days (including today) against the weekly target and displays remaining hours or a completion message.
- **Weekly Progress Bar**: Editable weekly goal (default 10 hours) with aligned hour markings and a capped 100% progress bar.
- **7-Day Subject-Wise Stacked Bar Chart**: Interactive stacked chart with consistent subject colours, tooltips, and period totals.
- **Exam Countdown**: Live countdown showing days, hours, and minutes remaining, with inline editing and passed-date handling.
- **Verified Daily Quote**: Curated public-domain quotations with author and original-work attribution, rotating daily.
- **All Entries**: Full history sorted newest-first with combined search, subject, date-range, and duration filters, inline edit, and circular-minus Delete mode with confirmation dialog.
- **AI Coach (Rule-Based)**: Local browser-side analysis engine highlighting lowest-confidence subjects, study-time imbalance, inactivity gaps, weekly goal pacing, and consistency — with exact data explanations and no external AI API calls.
- **Calendar**: Monthly study heatmap with month navigation and clickable daily session details.
- **Analytics**: Selectable time ranges (7d, 14d, 30d, All Time) with KPI metrics, daily trend area chart, subject distribution donut chart, weekly trend bar chart, confidence bar chart, and subject comparison bars.
- **Subjects, Weakest & Strongest Pages**: Add, rename, recolour, and archive subjects without losing historical records. View confidence rankings in ascending or descending order with tie-aware ranks.
- **Pomodoro Timer**: Circular timer with Focus (25m), Short Break (5m), and Long Break (15m) modes, subject selection, active-time tracking excluding pauses, cycle counter, and optional save-to-entry prompt on completion.
- **Streaks & Badges**: Distinct-day streak tracker with yesterday continuation and 6 milestone badges (1, 3, 7, 14, 30, and 60 consecutive days).
- **Settings**: Light, dark, and system theme; font family and text size controls; local profile settings with built-in SVG avatars; options to clear records, restore sample data, or start empty.

## Technology Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4**
- **Recharts** (data visualisation)
- **Lucide React** (icons)
- **Browser Local Storage** (client-side persistence, no server database or authentication)
- **Node.js Built-in Test Runner** (`node:test`) via `tsx` for pure-logic unit tests

## Running Locally

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

To run the calculation unit tests:

```bash
npx tsx --test src/utils/calculations.test.ts
```

## Demonstration Data

On first launch, StudySprint seeds clearly labelled fictional demonstration records generated relative to today's local calendar date. These sample records intentionally showcase both compulsory Smart Alerts (an inactive subject and a remaining weekly goal gap) so you can test the app immediately. You can clear all records, start with an empty history, or restore sample data anytime in **Settings → Profile & Data**.

## Project Structure

- `src/types/study.ts` — Shared TypeScript interfaces, verified public-domain quotes, confidence options, avatar definitions, and badge milestones.
- `src/utils/dateUtils.ts` — Safe local calendar date/time parsing, duration calculation, and countdown helpers.
- `src/utils/calculations.ts` — Centralized pure calculation engine (weekly progress, Smart Alerts, rankings, streaks, AI Coach rules, analytics, filtering, and validation).
- `src/utils/calculations.test.ts` — Automated unit tests covering date safety, validation, alerts, rankings, streaks, filters, and analytics.
- `src/utils/storage.ts` — Versioned `localStorage` persistence and relative-date demonstration dataset.
- `src/components/` — Modular React UI components (`DashboardView`, `Sidebar`, `RightUtilityPanel`, `PomodoroTimer`, `EntryModal`, `AllEntriesView`, `AiCoachView`, `CalendarView`, `AnalyticsView`, `SubjectsView`, `ConfidenceRankingsView`, `ExamCountdownCard`, `SevenDayChartCard`, `StreakModal`, `SettingsModal`, `ConfirmDeleteModal`, `AvatarIcon`).
- `src/App.tsx` — Root layout shell, centralized state management, theme application, and modal coordination.

## Tools & Libraries Used

- React, TypeScript, Vite, Tailwind CSS, Recharts, Lucide React, Node.js (`node:test`), Google Fonts (`Plus Jakarta Sans`, `DM Sans`, `Lora`, `JetBrains Mono`).
- Built in Google AI Studio Build mode. No external AI APIs, authentication providers, or cloud databases are used at runtime.

# Customer Frontend

## Overview

The Customer Portal is a Next.js 14 (App Router) application that delivers a unified interface for operating Demand Limiting Controller (DLC) deployments and related smart energy infrastructure. It provides authenticated users with rich dashboards, service request workflows, incident tracking, device operations, and collaboration tooling.

The application is structured around modular feature domains (`service-request`, `incident`, `device`, `site`, `analytics`, and more) with shared UI primitives, data adapters, and state management to support complex operational use cases.

## Feature Highlights

- Role-aware authentication, onboarding, and account management screens under the `(auth)` app segment.
- Dashboard layouts for system and site-level views, combining charts, tables, and status widgets.
- Comprehensive service request tooling: acknowledgement flow, activity timeline, chat, file attachments, PDF exports, and notifications.
- Incident management, alerts, and device/gateway monitoring with filtering, sorting, and virtualized tables.
- Multi-site analytics including energy usage, battery performance, and demand response metrics rendered with ECharts.
- Real-time channels for service requests, notifications, and device telemetry via Firebase, WebSocket helpers, and Socket.IO.
- Localization, RTL support, theming, and accessibility considerations baked into shared layout primitives.

## Tech Stack

- **Core:** Next.js 14 (App Router), React 18, TypeScript, Web Vitals.
- **UI:** Material UI v5, Emotion, Framer Motion, custom theming and component overrides, slick-carousel for carousels.
- **State & Data:** TanStack React Query (incl. DevTools), Axios with refresh/retry middleware, Zustand stores with devtools/persist, CASL for permission rules.
- **Forms & Validation:** Formik, Yup, react-number-format, react18-input-otp.
- **Visualization & Maps:** ECharts, echarts-for-react, pigeon-maps.
- **Real-time & Notifications:** Firebase Firestore/Auth integrations, Socket.IO client, `webSocketInitializer`, Notistack, React Toastify.
- **Content & Utilities:** React Intl for i18n, React Quill, React PDF renderer, file-saver, date-fns, moment-timezone, lodash helpers.
- **Tooling:** TypeScript 5, ESLint (Next.js + Prettier), Prettier, Husky for Git hooks.

## Architecture Notes

- **App Router Layout:** `src/app` hosts route groups for auth (`(auth)`), protected areas (`(protected-page)`), legal pages, and special flows (ack service requests, account deletion). `ProviderWrapper` centralizes global providers (theme, config context, React Query, toasts).
- **Domain Modules:** Each feature domain exposes API adapters (`src/api/<domain>`), React hooks (`src/hooks/<domain>`), views (`src/views/<domain>`), and section-level UI (`src/sections/<domain>`), encouraging separation of concerns.
- **Data Layer:** `src/utils/axios.ts` configures the Axios instance with interceptors, auth refresh, retry logic, and request helpers reused across API modules.
- **State & Permissions:** `src/store` contains Zustand slices for auth, permissions, sockets, and UI preferences. CASL abilities live in `src/utils/casl` to gate components and routes.
- **Realtime Messaging:** `src/utils/firebase/firebase-config.ts` authenticates with Firebase using custom tokens and provides helpers to subscribe to chat threads, notifications, and unread counts.
- **Theming & Layout:** Material UI theme overrides reside in `src/themes`, while shared layout scaffolding is under `src/layout`. RTL and localization wrappers ensure global compliance requirements.

## Local Development

```bash
npm install
npm run dev    # launches Next.js on http://localhost:4000
```

Core npm scripts:

- `npm run build` – production build.
- `npm run start` – start production server.
- `npm run lint` – run ESLint with Next.js config.
- `npm run format` – format source files with Prettier.
- `npm run prepare` – install Husky Git hooks.

The project targets Node.js `20.12.2` (see `package.json` engines field).

## Environment Configuration

Runtime behavior relies on numerous environment variables declared in `next.config.js`. Key groups include:

- **API Endpoints:** `NEXT_PUBLIC_APP_API_URL`, `SERVICE_DASHBOARD_API_URL`, `NEXT_PUBLIC_APP_LORA_URL`, `PORTAL_API_KEY`, `PORTAL_WS_URL`, `LORAWAN_WS_URL`.
- **Realtime URLs:** `NEXT_PUBLIC_WS_SERVER_URL`, `SERVICE_DASHBOARD_WS_URL`, `NEXT_PUBLIC_APP_MONITORING_WS_URL`.
- **Static Assets:** `NEXT_PUBLIC_CLOUDFRONT_URL`, `NEXT_PUBLIC_CLOUDFRONT_DOMAIN`.
- **Firebase:** `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`, `FIREBASE_STORAGE_BUCKET`, `FIREBASE_APP_ID`, `FIREBASE_MESSAGING_SENDER_ID`, `FIREBASE_DATABASE_URL`, `FIREBASE_MEASUREMENT_ID`.
- **Misc:** `MONITORING_API_KEY`, `NEXT_PUBLIC_ENVIRONMENT`, `NEXT_APP_VERSION`.

Populate these values in a local `.env.local` (not committed) before running the app.

## Quality Gates

- ESLint with TypeScript, Next.js, and Prettier integrations (`npm run lint`).
- Prettier formatting for `src` via `npm run format`.
- Husky Git hooks ready for pre-commit automation (`npm run prepare`).

## Repository Structure (Top-Level Highlights)

- `src/app` – route segments, layouts, and global providers.
- `src/api` – typed Axios clients per domain.
- `src/views` – page-level React components orchestrating data + presentation.
- `src/sections` – reusable feature components for forms, tables, dialogs.
- `src/components` – shared UI primitives, charts, table wrappers, feedback components.
- `src/store` – Zustand state slices and helpers.
- `src/themes` – Material UI theme configuration and overrides.
- `src/utils` – cross-cutting utilities (formatters, locale helpers, websocket initializer, Firebase helpers).
- `src/types` – TypeScript models for domain entities.

This README is intended as a quick orientation to the project. Explore the feature directories for deeper implementation details or reach out to the team for domain-specific guidance.

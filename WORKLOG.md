# Worklog

## Implemented:

<!--
STRUKTUR-VORLAGE: Neue Einträge folgen diesem Format.
Nach Feature-Abschluss hier dokumentieren (max. 10 Einträge, ältere → WORKLOG-ARCHIVED.md)
-->

### 2026-02-19 - Setup Phase 4: Frontend (React SPA)
- **Was wurde gebaut**: Vollständiges React-Frontend mit Dashboard, Order Management (List/Detail/Create), Inventory-Übersicht und Event Log. Live-Aktualisierung für EDA-Statusübergänge via Polling.
- **Technische Änderungen**:
  - `packages/frontend/` — ~25 neue Dateien: Vite + React 18 + TypeScript + Tailwind CSS
  - `src/services/api.ts` — Axios mit API-Key Interceptor (X-API-Key auf POST-Requests)
  - `src/hooks/use-orders.ts` — TanStack Query Hooks mit Auto-Refetch (2s) für transitionale Status
  - `src/hooks/use-inventory.ts` — Inventory Query Hook
  - `src/hooks/use-events.ts` — Events Query Hook mit optionalem Auto-Refetch
  - `src/pages/` — 6 Pages: Dashboard, OrderList, OrderDetail, CreateOrder, Inventory, EventLog
  - `src/components/features/` — OrderTable, OrderTimeline, EventList, CreateOrderForm, StatsCards
  - `src/components/common/` — StatusBadge (Order/Payment/Shipment), Spinner
  - `src/layouts/MainLayout.tsx` — Sidebar-Navigation + Outlet
  - `packages/database/prisma/seed.ts` — 10 Inventory-Produkte (Seed-Script)
  - `packages/database/package.json` — db:seed Script + tsx DevDependency
  - `package.json` (root) — dev Script für parallelen Start (API + Frontend)
  - Neue Dependencies: react, react-dom, react-router-dom, @tanstack/react-query, axios, tailwindcss, react-hook-form, zod, @hookform/resolvers, clsx
- **Architektur-Entscheidungen**:
  - TanStack Query only (kein Zustand/Redux) — kein Client-State nötig
  - Vite Proxy `/api` → `:3001` statt CORS
  - API-Key via Env-Variable (Demo-System, kein Login)
  - Smart Polling statt WebSocket (2s Interval nur bei transitionalem Status)
  - Pay Now Button entfernt — Payment ist automatisch im EDA-Flow

---

## Next:

- Setup Phase 5: Validation & Testing (Docker, Migrations, Functional Tests)
- Feature 1: WebSocket Real-Time Updates
- Feature 2: Event Replay & CQRS Read Models

# Projekt Roadmap — Order Lifecycle System (EDA)

## Pflegehinweise für KI-Agents
- Feature-Status: `open` | `in-progress` | `closed`.
- Features **nicht löschen**, nur den Status ändern.
- Einzelne Tasks: `✅` = erledigt (mit Datum), `❌` = verworfen, `[ ]` = offen, `in-progress` = aktuell

---

### Setup Phase 1 – Wizard & Architektur – closed
- ✅ [2026-02-10] Setup Wizard abgeschlossen (6 Fragen beantwortet)
- ✅ [2026-02-10] Architektur-Entscheidungen getroffen (PostgreSQL, Redis, 5 Services, Multi-Phase)
- ✅ [2026-02-10] ADR-0001 erstellt in ADR-Template.md

---

### Setup Phase 2 – API Design & Infrastruktur – closed
- ✅ [2026-02-18] Docker Compose erstellen (PostgreSQL + Redis)
- ✅ [2026-02-18] Database Package auf PostgreSQL + Prisma umstellen
- ✅ [2026-02-18] Prisma Schema definieren (orders, order_items, payments, shipments, inventory_items, events)
- ✅ [2026-02-18] OpenAPI-Spezifikation: Command Endpoints (POST /orders, POST /orders/:id/cancel, POST /orders/:id/pay)
- ✅ [2026-02-18] OpenAPI-Spezifikation: Query Endpoints (GET /orders, GET /orders/:id, GET /orders/:id/events, GET /inventory)
- ✅ [2026-02-18] OpenAPI-Spezifikation: Schemas (Order, OrderItem, Payment, Shipment, InventoryItem, Event)
- ✅ [2026-02-18] Event Bus Modul definieren (Redis Pub/Sub Channels + Message Format)

---

### Setup Phase 3 – Backend Services – closed
- ✅ [2026-02-18] Event Bus Implementation (Redis Pub/Sub mit ioredis)
- ✅ [2026-02-18] Order Service (State Machine + Event Emission + Event Handling)
- ✅ [2026-02-18] Payment Service (PaymentRequested → PaymentAuthorized/PaymentFailed → PaymentCaptured)
- ✅ [2026-02-18] Inventory Service (StockReserved/StockReservationFailed/StockReleased)
- ✅ [2026-02-18] Shipping Service (ShipmentCreated → OrderPacked → OrderShipped → OrderDelivered)
- ✅ [2026-02-18] Notification Service (Event Subscriber, Log-basierte Benachrichtigungen)
- ✅ [2026-02-18] API Command Handlers (CreateOrder, CancelOrder)
- ✅ [2026-02-18] API Query Handlers (GetOrder, ListOrders, GetOrderEvents)
- ✅ [2026-02-18] Error Handling (Retry, Idempotency, Compensating Actions)

---

### Setup Phase 4 – Frontend – closed
- ✅ [2026-02-19] Project Setup (package.json, Config, Dependencies)
- ✅ [2026-02-19] API Service Layer & Types (Axios, OpenAPI Types, Formatters)
- ✅ [2026-02-19] TanStack Query Hooks (Orders, Inventory, Events)
- ✅ [2026-02-19] Layout & Navigation (MainLayout, Sidebar, Header)
- ✅ [2026-02-19] Common Components (StatusBadge, Spinner)
- ✅ [2026-02-19] Dashboard Page (Order-Statistiken, aktuelle Orders)
- ✅ [2026-02-19] Order List Page (Filterable, Sortable)
- ✅ [2026-02-19] Order Detail Page (Status-Timeline, Events, Items)
- ✅ [2026-02-19] Order Creation Form (Items auswählen, Submit)
- ✅ [2026-02-19] Event Log & Inventory Pages
- ✅ [2026-02-19] Build & Validation (tsc + vite build erfolgreich)

---

### Setup Phase 5 – Validation & Testing – in-progress
- ✅ [2026-02-19] Docker Compose Start (PostgreSQL + Redis healthy)
- ✅ [2026-02-19] Prisma Migration ausführen (Schema in sync, test:init ✅)
- ✅ [2026-02-19] pnpm -r build (alle Packages)
- ✅ [2026-02-19] pnpm -r typecheck
- ✅ [2026-02-19] Server Start Test (API auf Port 3001, Health: ok)
- ✅ [2026-02-19] Frontend Start Test (Vite auf Port 3000, HTTP 200)
- ✅ [2026-02-19] Functional Test: UC1 — Successful Order Flow (CREATED→DELIVERED, 15 Events)
- ✅ [2026-02-19] Functional Test: UC2 — Payment Failure (PaymentFailed → PAYMENT_FAILED)
- ✅ [2026-02-19] Functional Test: UC3 — Inventory Shortage (StockReservationFailed → CANCELLED)
- ✅ [2026-02-19] Functional Test: UC4 — User Cancellation (OrderCancelled + PaymentRefunded + StockReleased)
- [ ] User Approval

---

## Backlog

### Feature 1 – WebSocket Real-Time Updates – open
- [ ] Tasks werden bei Feature-Start definiert

### Feature 2 – Event Replay & CQRS Read Models – open
- [ ] Tasks werden bei Feature-Start definiert

### Feature 3 – Admin Portal (routes-portal) – open
- [ ] Tasks werden bei Feature-Start definiert

### Feature 4 – SLA Metrics & Monitoring – open
- [ ] Tasks werden bei Feature-Start definiert

### Feature 5 – Dead-Letter Queue & Advanced Error Handling – open
- [ ] Tasks werden bei Feature-Start definiert

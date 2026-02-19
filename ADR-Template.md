# Architekturentscheidungen (ADR)

Dieses Dokument dokumentiert alle Architektur-Entscheidungen des Projekts.
**Wird bei erstem Setup ausgefüllt.**

---

## Aktueller Stack

| Bereich | Technologie | Begründung | ADR |
|---------|-------------|------------|-----|
| Backend | Node.js + Express + TypeScript | Template-Standard, async-fähig für EDA | ADR-0001 |
| Frontend | React 18 + Vite 5 + TypeScript | Template-Standard, SPA mit Dashboard | ADR-0001 |
| Database | PostgreSQL + Prisma ORM | Relationale Daten, Transaktionen, Event Store | ADR-0001 |
| Auth | Basic (API-Key auf Command API) | Demo/Prototyp, kein OAuth nötig | ADR-0001 |
| Event Bus | Redis Pub/Sub | Asynchrone Event-Verteilung, EDA-Kern | ADR-0001 |

## Externe Services

| Service | Provider | Zweck | ADR |
|---------|----------|-------|-----|
| PostgreSQL | Docker (lokal) | Persistenz für Orders, Payments, Shipments | ADR-0001 |
| Redis | Docker (lokal) | Event Bus (Pub/Sub) | ADR-0001 |

## Key Libraries

| Package | Zweck | ADR |
|---------|-------|-----|
| prisma | ORM für PostgreSQL | ADR-0001 |
| ioredis | Redis-Client für Event Bus | ADR-0001 |
| uuid | Event/Entity ID-Generierung | ADR-0001 |

---

## ADR Index

> Liste aller ADRs (nach Erstellung hinzufügen)

- [ADR-0001: Setup-Konfiguration — Order Lifecycle System (EDA)](#adr-0001-setup-konfiguration--order-lifecycle-system-eda)

---

## ADR Template

### ADR-XXXX: Titel
- **Status:** Proposed | Accepted | Rejected | Superseded
- **Date:** YYYY-MM-DD

#### Kontext
Welches Problem soll gelöst werden? Welche Kräfte oder Anforderungen beeinflussen die Entscheidung?

#### Entscheidung
Welche Lösung wurde gewählt? Kurze, prägnante Formulierung.

#### Konsequenzen
- **Positiv:** Welche Vorteile bringt die Entscheidung?
- **Negativ:** Welche Nachteile oder Risiken entstehen?

#### Verwandte Dokumente
- Links zu Issues, PRs, anderen ADRs

---

## ADRs

> Hier werden ADRs bei Template-Nutzung eingetragen

### ADR-0001: Setup-Konfiguration — Order Lifecycle System (EDA)

- **Status:** Accepted
- **Date:** 2026-02-10

#### Setup-Wizard Antworten

| Frage | Antwort |
|-------|---------|
| **Projekt-Scope** | `demo` (Prototyp / Referenz-EDA-System) |
| **Qualitätsanspruch** | `standard` |
| **i18n** | `nein` |
| **Hosting** | `lokal` (Docker Compose) |
| **Zielgruppe** | Entwickler, Architekten (Referenz-Implementierung) |
| **Nutzungsart** | Lern- und Referenzsystem für Event-Driven Architecture |
| **Erwartete User** | 1-5 (lokale Entwicklung) |

#### App-Beschreibung

Event-Driven Order Lifecycle System — Referenz-EDA-Business-System.

**Architektur:** Event-Driven Architecture (EDA) mit asynchroner Kommunikation, losem Coupling, idempotenten Event-Handlern und Event-First-Design.

**Entities:** Order, OrderItem, Payment, Shipment, InventoryItem

**Order States:** CREATED → PAYMENT_PENDING → PAID → RESERVED → PACKED → SHIPPED → DELIVERED (+ PAYMENT_FAILED, CANCELLED)

**Services (5):**
1. **Order Service** — Order State Machine, Event Emission
2. **Payment Service** — Authorization, Capture, Refund
3. **Inventory Service** — Stock Reserve/Release
4. **Shipping Service** — Shipment Creation, Tracking
5. **Notification Service** — Event-basierte Benachrichtigungen

**Event Bus:** Redis Pub/Sub (Channels: order.events, payment.events, inventory.events, shipping.events)

**Use Cases:** UC1 Successful Flow, UC2 Payment Failure, UC3 Inventory Shortage, UC4 User Cancellation, UC5 Shipping Delay

#### Komplexitäts-Analyse

| Kriterium | Wert | Bewertung |
|-----------|------|-----------|
| Entities | 5 (Order, OrderItem, Payment, Shipment, InventoryItem) | komplex |
| Auth | Basic (API-Key auf Command API) | einfach |
| i18n | Nein | einfach |
| Pages | ~4 (Dashboard, Order List, Order Detail, Event Viewer) | einfach |
| **Architektur** | **EDA + Event Bus + State Machine + 5 Services** | **sehr komplex** |

**Komplexitäts-Score:** 7/16 (Entities) + Architektur-Bonus → **Effektiv: Komplex**
**User-Entscheidung:** `Multi-Phase Setup`

#### Architektur-Entscheidungen

| Entscheidung | Wahl | Begründung |
|-------------|------|------------|
| Database | PostgreSQL + Prisma | Relationale Daten, Events Table, Transaktionen |
| Event Bus | Redis Pub/Sub | Produktionsnah, Channels pro Domain |
| Service-Architektur | Module in API-Package | Monorepo-konform, Services als Klassen mit eigenem Event-Handling |
| Infrastruktur | Docker Compose | PostgreSQL + Redis lokal, Zero-Config nach `docker compose up` |
| State Management | Event-Driven State Machine | Order-Status wird NUR durch Events geändert |

#### Setup-Phasen (Multi-Phase)

- Phase 1: Wizard & Architektur ✅
- Phase 2: API Design & Infrastruktur
- Phase 3: Backend Services
- Phase 4: Frontend
- Phase 5: Validation

#### Konsequenzen

- **Positiv:** Vollständiges EDA-Referenzsystem, produktionsnahe Architektur, lose gekoppelte Services, Event Replay möglich, Hot-Swap-fähig
- **Negativ:** Docker als Voraussetzung, höhere Komplexität als CRUD, mehr Setup-Aufwand (PostgreSQL + Redis)

---

*(Weitere ADRs werden bei Architektur-Entscheidungen hinzugefügt)*

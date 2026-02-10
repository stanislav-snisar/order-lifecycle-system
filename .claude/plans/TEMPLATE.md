# Implementation Plan: [Feature-Name]

## Erstellt
- **Datum**: YYYY-MM-DD
- **Session**: Planning

---

## Feature-Beschreibung

[Was soll gebaut werden? Kurze, prägnante Beschreibung]

---

## User-Anforderungen

[Direkt aus dem User-Prompt übernommen]

---

## Analysierte Fragen (PFLICHT - mindestens 3 von 5 müssen beantwortet sein!)

> ⚠️ **WICHTIG**: Diese Sektion ist PFLICHT! Du MUSST mindestens 3 der 5 Kategorien
> mit konkreten Fragen und Antworten ausfüllen, BEVOR der Plan approved werden kann.
> Leere Felder oder "[...]" Platzhalter zählen NICHT als ausgefüllt!

### 1. SCOPE & EDGE CASES
**Frage an User**: [Die konkrete Frage die du gestellt hast]
**Antwort**: [Was der User geantwortet hat]

### 2. DATEN & ENTITIES
**Frage an User**: [Die konkrete Frage die du gestellt hast]
**Antwort**: [Was der User geantwortet hat]

### 3. UI/UX DETAILS
**Frage an User**: [Die konkrete Frage die du gestellt hast]
**Antwort**: [Was der User geantwortet hat]

### 4. ABHÄNGIGKEITEN
**Frage an User**: [Die konkrete Frage die du gestellt hast]
**Antwort**: [Was der User geantwortet hat]

### 5. VALIDATION-KRITERIEN
**Frage an User**: [Die konkrete Frage die du gestellt hast]
**Antwort**: [Was der User geantwortet hat]

---

## Architektur-Impact

| Bereich | Änderungen | Details |
|---------|------------|---------|
| **Backend** | [Ja/Nein] | [Welche Endpoints, Services?] |
| **Frontend** | [Ja/Nein] | [Welche Komponenten, Pages?] |
| **Database** | [Ja/Nein] | [Neue Entities, Migrations?] |
| **OpenAPI** | [Ja/Nein] | [Neue/geänderte Endpoints?] |

---

## Betroffene Packages

- [ ] `openapi` - API-Spezifikation
- [ ] `database` - Datenbank-Layer
- [ ] `api` - Backend-Server
- [ ] `frontend` - Web-App
- [ ] `routes-portal` - Admin-Dashboard

---

## Tasks (in Reihenfolge)

### Phase 1: API-Definition
1. [ ] OpenAPI erweitern: [Endpoint-Details]

### Phase 2: Backend
2. [ ] Handler: [Handler-Name]
3. [ ] Service: [Service-Name]
4. [ ] Repository: [Falls nötig]

### Phase 3: Frontend
5. [ ] Komponente: [Komponenten-Name]
6. [ ] Integration: [Wo einbinden?]

### Phase 4: Testing & Validation
7. [ ] Unit-Tests: [Was testen?]
8. [ ] Validation: Build, Typecheck, E2E

---

## Abhängigkeiten

- Task 2 (Handler) benötigt Task 1 (OpenAPI)
- Task 5 (Frontend) benötigt Task 2+3 (Backend fertig)
- [Weitere Abhängigkeiten]

---

## Validation-Kriterien

- [ ] `pnpm -r build` erfolgreich
- [ ] `pnpm -r typecheck` ohne Errors
- [ ] `pnpm test` grün
- [ ] Server startet ohne Errors
- [ ] Frontend lädt ohne Errors
- [ ] Chrome MCP UI-Test (wenn verfügbar)
- [ ] [Feature-spezifische Kriterien]

---

## Offene Fragen (vor Implementation klären)

- [Falls Fragen offen sind, hier auflisten]
- [Werden in Planning-Session mit User geklärt]

---

## Notizen

[Zusätzliche Hinweise, Edge Cases, etc.]

---

**Status**: `PENDING` | `APPROVED` | `IN_PROGRESS` | `COMPLETED`

**Approved by User**: [Datum und Bestätigung]

**Implementation Session**: [Link zur Session oder Datum]

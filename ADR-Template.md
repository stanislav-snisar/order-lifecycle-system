# Architekturentscheidungen (ADR)

Dieses Dokument dokumentiert alle Architektur-Entscheidungen des Projekts.
**Wird bei erstem Setup ausgefüllt.**

---

## Aktueller Stack

> Ausfüllen bei App-Erstellung (Setup-Mode)

| Bereich | Technologie | Begründung | ADR |
|---------|-------------|------------|-----|
| Backend | | | |
| Frontend | | | |
| Database | | | |
| Auth | | | |
| Payments | | | |

## Externe Services

| Service | Provider | Zweck | ADR |
|---------|----------|-------|-----|
| | | | |

## Key Libraries

| Package | Zweck | ADR |
|---------|-------|-----|
| | | |

---

## ADR Index

> Liste aller ADRs (nach Erstellung hinzufügen)

- [ADR-0001: ...](#adr-0001)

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

### ADR-0001: Setup-Konfiguration (VORLAGE)

> **Diese Vorlage wird vom Setup-Wizard ausgefüllt!**

- **Status:** Proposed
- **Date:** [wird automatisch gesetzt]

#### Setup-Wizard Antworten

| Frage | Antwort |
|-------|---------|
| **Projekt-Scope** | `demo` / `production` |
| **Qualitätsanspruch** | `basic` / `standard` / `high` |
| **i18n** | `nein` / `ja: [Sprachen]` |
| **Hosting** | `lokal` / `vercel` / `aws` / `andere: [...]` |
| **Zielgruppe** | [Beschreibung] |
| **Nutzungsart** | [Beschreibung] |
| **Erwartete User** | [Anzahl/Größenordnung] |

#### App-Beschreibung

[Originaler App-Prompt vom User]

#### Komplexitäts-Analyse

| Kriterium | Wert | Bewertung |
|-----------|------|-----------|
| Entities | [Anzahl] | einfach/komplex |
| Auth | [Art] | einfach/komplex |
| i18n | [ja/nein] | einfach/komplex |
| Pages | [Anzahl] | einfach/komplex |

**Komplexitäts-Score:** [X] / 16
**User-Entscheidung:** `Einfaches Setup` / `Multi-Phase Setup`

#### Setup-Phasen

**Bei Einfach:** Feature 0 (alle Tasks in einer Session)

**Bei Multi-Phase:**
- Phase 1: Wizard & Architektur ✅
- Phase 2: API & Database
- Phase 3: Backend
- Phase 4: Frontend
- Phase 5: Validation

#### Konsequenzen

- **Positiv:** [basierend auf Konfiguration]
- **Negativ:** [basierend auf Konfiguration]

---

*(Weitere ADRs werden bei Architektur-Entscheidungen hinzugefügt)*

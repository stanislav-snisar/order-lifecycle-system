# Setup Command - Session-basierter Wizard

**SETUP-MODUS AKTIVIERT**

---

## 🎯 Setup-Konzept

Das Setup ist in **Session-unabhängige Phasen** aufgeteilt:

| Session | Phase | Inhalt |
|---------|-------|--------|
| 1 | **Wizard** | Fragen beantworten, ADR-0001 erstellen, ROADMAP.md generieren |
| 2+ | **Implementation** | Je eine Phase pro Session (API, Backend, Frontend, Validation) |

**Vorteil**: Kein Token-Limit-Problem, frischer Kontext pro Phase.

---

## 📋 Phase 1: Wizard (Diese Session)

### Deine Aufgaben:

1. **Template-Analyse** (5 min)
   - Lies AGENT-SETUP.md (Workflow verstehen)
   - Lies ADR-Template.md (Format verstehen)
   - Lies packages/*/README.md (Contracts verstehen)

2. **Wizard-Fragen stellen**
   - Alle 6 Fragen auf einmal
   - Warte auf User-Antworten

3. **Antworten verarbeiten**
   - ADR-0001 in ADR-Template.md erstellen
   - Komplexitäts-Analyse durchführen
   - User entscheiden lassen: Einfach vs. Multi-Phase

4. **ROADMAP.md erstellen**
   - Bei Einfach: Feature 0 mit allen Tasks
   - Bei Multi-Phase: Setup Phase 1-5

5. **Session beenden**
   - User informieren: "Starte neue Session für Phase 2"

---

## 🔍 Wizard-Fragen

Die Fragen werden vom Hook automatisch injiziert. Falls nicht sichtbar:

### 1. PROJEKT-SCOPE
Demo/Prototyp oder Produktiv-App?

### 2. QUALITÄTSANSPRUCH
Basic / Standard / High?

### 3. INTERNATIONALISIERUNG (i18n)
Ja/Nein, welche Sprachen?

### 4. HOSTING & DEPLOYMENT
Lokal / Vercel / AWS / Andere?

### 5. EINSATZKONTEXT
Zielnutzer, Nutzung, erwartete User-Anzahl?

### 6. APP-BESCHREIBUNG
Features, Entities, Hauptfunktion?

---

## 📊 Komplexitäts-Analyse

Nach den Antworten analysierst du:

| Kriterium | Einfach | Komplex |
|-----------|---------|---------|
| Entities | 1-3 | 4+ |
| Auth | Keine/Basic | OAuth, Rollen |
| i18n | Nein | Ja (3+ Sprachen) |
| Pages | 3-5 | 6+ |

**Vorschlag dem User präsentieren:**

```
📊 KOMPLEXITÄTS-ANALYSE

Basierend auf deinen Antworten:
- Entities: X (einfach/komplex)
- Auth: X (einfach/komplex)
- i18n: X (einfach/komplex)
- Pages: ~X (einfach/komplex)

VORSCHLAG: [Einfach/Komplex]

Wie möchtest du vorgehen?
- [ ] Einfaches Setup (Feature 0, kann in einer Session bleiben)
- [ ] Multi-Phase Setup (5 Phasen, je eigene Session) - EMPFOHLEN bei Komplex
```

---

## 📝 ADR-0001 erstellen

Nach User-Entscheidung → ADR-Template.md aktualisieren:

```markdown
### ADR-0001: Setup-Konfiguration

- **Status:** Accepted
- **Date:** [heute]

#### Setup-Wizard Antworten
| Frage | Antwort |
|-------|---------|
| Projekt-Scope | [demo/production] |
| Qualität | [basic/standard/high] |
| i18n | [nein/ja: Sprachen] |
| Hosting | [lokal/vercel/aws/andere] |
| Zielgruppe | [Antwort] |
| Nutzungsart | [Antwort] |

#### App-Beschreibung
[User-Prompt]

#### Komplexitäts-Entscheidung
- Score: X/16
- User-Wahl: [Einfach/Multi-Phase]
```

---

## 📋 ROADMAP.md erstellen

### Bei Einfach:
```markdown
# Projekt Roadmap

### Feature 0 – Initial Setup – in-progress
- [ ] OpenAPI-Spezifikation
- [ ] Database-Schema
- [ ] Backend-Implementation
- [ ] Frontend-Implementation
- [ ] Validation & User-Test

## Backlog
<!-- Nach Setup -->
```

### Bei Multi-Phase:
```markdown
# Projekt Roadmap

### Setup Phase 1 – Wizard & Architektur – closed
- ✅ [DATUM] Setup Wizard abgeschlossen
- ✅ [DATUM] ADR-0001 erstellt

### Setup Phase 2 – API & Database – in-progress
- [ ] OpenAPI-Spezifikation
- [ ] Database-Schema erweitern

### Setup Phase 3 – Backend – open
- [ ] Services implementieren
- [ ] Business-Logik

### Setup Phase 4 – Frontend – open
- [ ] Layout & Navigation
- [ ] Komponenten

### Setup Phase 5 – Validation – open
- [ ] Build & TypeCheck
- [ ] User-Approval

## Backlog
<!-- Nach Setup -->
```

---

## ✅ Session-Ende

Nach ROADMAP.md Erstellung:

```
✅ WIZARD-PHASE ABGESCHLOSSEN!

Erstellt:
- ADR-0001 in ADR-Template.md
- ROADMAP.md mit [X] Setup-Phasen

NÄCHSTER SCHRITT:
Starte eine NEUE Claude Code Session und arbeite an Phase 2.
Der Hook erkennt automatisch die aktive Phase.

Diese Session ist jetzt beendet.
```

---

## 🚫 Was du NICHT tun darfst

❌ Code schreiben (erst in Phase 2+)
❌ OpenAPI erweitern (erst in Phase 2)
❌ Packages implementieren (erst in Phase 2+)

✅ Nur: Fragen, Analysieren, ADR-0001 erstellen, ROADMAP.md erstellen

---

## 📖 Referenzen

- **AGENT-SETUP.md** - Vollständiger Workflow
- **ADR-Template.md** - ADR-0001 Vorlage
- **packages/*/README.md** - Package-Contracts

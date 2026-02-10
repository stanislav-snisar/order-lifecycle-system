# Handover Command

**Usage**: `/handover`

**Beschreibung**: Entfernt alle Template-spezifischen Dateien für saubere Projekt-Übergabe an Endkunden.

---

## Was ist Handover?

Nach Abschluss der App-Entwicklung mit diesem Template enthält das Projekt viele Template-spezifische Dateien:
- KI-Workflow-Dokumentation (CLAUDE.md, AGENT*.md, etc.)
- Hook-System (.claude/)
- Template-Scripts
- MCP-Konfiguration

**Handover** entfernt ALL diese Dateien, sodass nur die entwickelte App übrig bleibt - ohne Spuren des Templates.

---

## Voraussetzungen

Bevor du `/handover` ausführst:

1. **App ist fertig entwickelt** - Alle Features implementiert und getestet
2. **User hat bestätigt** - "Die App ist fertig, bereit für Handover"
3. **Git ist sauber** - Alle Änderungen committed (für Rollback falls nötig)

---

## Was wird gelöscht?

### Template-Dokumentation (11 Dateien)
| Datei | Beschreibung |
|-------|--------------|
| `CLAUDE.md` | KI-Instruktionen für Template-Workflow |
| `AGENT.md` | KI-Router (Setup vs Feature Mode) |
| `AGENT-SETUP.md` | 6-Phasen Setup-Wizard Anleitung |
| `AGENT-FEATURE.md` | Feature-Workflow Anleitung |
| `PROJECT-RULES.md` | Template-Regel-Index |
| `WORKFLOW-MODES.md` | Setup/Feature Modi Dokumentation |
| `COMMON-PITFALLS.md` | Template-spezifisches Troubleshooting |
| `ADR-Template.md` | Template ADR-Vorlage mit Beispielen |
| `ROADMAP.md` | Template-Roadmap mit Beispiel-Features |
| `WORKLOG.md` | Template-Entwicklungs-History |
| `WORKLOG-ARCHIVED.md` | Template-Archiv |

### Verzeichnisse
| Verzeichnis | Beschreibung |
|-------------|--------------|
| `.claude/` | Hooks, Commands, Rules, Plans, State, Validation |
| `scripts/` | validate-app.sh, handover.sh |
| `Template rework/` | Template-Meta-Dokumentation |

### Konfigurationsdateien
| Datei | Beschreibung |
|-------|--------------|
| `.mcp.json` | Chrome MCP Konfiguration für KI-Entwicklung |
| `.env.example` | Template-Beispiel (enthält KI-Notizen) |

### package.json Bereinigung
- `setup` Script wird entfernt (referenziert .env.example)
- `validate` Script wird entfernt
- `handover` Script wird entfernt

### README.md wird automatisch neu generiert
- Template-README wird durch saubere Projekt-README ersetzt
- Enthält: Installation, Entwicklung, Architektur, Umgebungsvariablen

---

## Was bleibt erhalten?

### Basis-Konfiguration
| Datei | Beschreibung |
|-------|--------------|
| `package.json` | Workspace-Config (bereinigt) |
| `pnpm-workspace.yaml` | Monorepo-Definition |
| `tsconfig.base.json` | TypeScript-Basis |
| `.gitignore` | Standard Git-Ignore |
| `LICENSE` | MIT Lizenz |
| `README.md` | Wird automatisch als Projekt-README neu generiert |

### App-Code
| Verzeichnis | Beschreibung |
|-------------|--------------|
| `packages/` | Der gesamte App-Code bleibt unverändert! |
| `.git/` | Git Repository mit History |

---

## Ausführung

### Option 1: Via pnpm (empfohlen)

```bash
# Interaktiv mit Bestätigung
pnpm handover

# Ohne Bestätigung (CI/CD, Automatisierung)
pnpm handover --force
```

### Option 2: Direkt

```bash
bash scripts/handover.sh
bash scripts/handover.sh --force
```

---

## Was passiert automatisch?

Das Script erledigt alles automatisch:
1. Alle Template-Dateien werden gelöscht
2. package.json wird bereinigt (setup, validate, handover Scripts entfernt)
3. README.md wird als saubere Projekt-README neu generiert
4. Alle Template-Verzeichnisse werden entfernt

Nach Ausführung ist das Projekt sofort übergabefertig.

---

## Rollback

Falls Handover rückgängig gemacht werden muss:

```bash
# Via Git (empfohlen)
git checkout -- .
git clean -fd

# Oder spezifische Dateien wiederherstellen
git checkout HEAD -- CLAUDE.md AGENT.md .claude/ scripts/
```

**Wichtig**: Deshalb vor Handover immer committen!

---

## Checkliste vor Handover

- [ ] App ist vollständig entwickelt und getestet
- [ ] User hat explizit bestätigt: "Bereit für Handover"
- [ ] Git-Status sauber (alle Änderungen committed)
- [ ] .env.local existiert mit echten Werten

---

## Checkliste nach Handover

- [ ] README.md für Projekt angepasst
- [ ] App startet weiterhin (`pnpm dev`)
- [ ] Build funktioniert (`pnpm -r build`)
- [ ] Alle Funktionen arbeiten korrekt
- [ ] Git-Commit mit Handover-Änderungen erstellt

---

## Zusammenfassung

**Gelöscht werden** (25+ Elemente - ALLES Template-bezogene):
- 11 Template-MD-Dateien (inkl. ADR-Template.md, ROADMAP.md, WORKLOG.md, WORKLOG-ARCHIVED.md)
- 3 Verzeichnisse (.claude/, scripts/, Template rework/)
- 2 Config-Dateien (.mcp.json, .env.example)
- 3 package.json Scripts (setup, validate, handover)
- README.md wird automatisch als Projekt-README neu generiert

**Erhalten bleiben** (nur App-Code und Basis-Config):
- Gesamter App-Code in packages/
- Git Repository mit vollständiger History
- Basis-Konfiguration (package.json, tsconfig, pnpm-workspace.yaml, .gitignore, LICENSE)
- Neue saubere README.md (automatisch generiert)

---

**Bereit für Handover? Führe `pnpm handover` aus!**

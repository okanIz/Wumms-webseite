# Wumms-webseite

Website für Wumi’s Animal Sanctuary, veröffentlicht über GitHub Pages:
https://okaniz.github.io/Wumms-webseite/

Die Seite ist rein statisch (HTML, CSS, JavaScript) und lädt nichts von fremden Servern.

## Inhalte pflegen (Redaktion)

Tierprofile, Meldungen unter „Aktuelles“ und einige Seitentexte liegen als
JSON-Dateien im Ordner `inhalte/` und werden mit [Pages CMS](https://pagescms.org)
bearbeitet. Redakteure brauchen **keinen GitHub-Account und keinen Zugriff auf
das Repository**. Sie werden per E-Mail eingeladen und melden sich mit einem
Anmeldelink an.

| Datei                   | Inhalt                                   | Im CMS          |
| ----------------------- | ---------------------------------------- | --------------- |
| `inhalte/tiere.json`    | Tierprofile auf der Startseite/Verzeichnis | Tierprofile     |
| `inhalte/meldungen.json`| Meldungen im Bereich „Aktuelles“         | Aktuelles       |
| `inhalte/texte.json`    | Einleitungen und Absätze einzelner Seiten | Seitentexte     |
| `assets/tiere/`         | Fotos der Tierprofile                    | Tierfotos       |

Was im CMS bearbeitet werden kann, steht in `.pages.yml`.
Hochgeladene Fotos werden von der GitHub Action `.github/workflows/tierfotos.yml`
automatisch auf höchstens 1200 px verkleinert (Dateiname bleibt gleich).
Welcher Text aus `texte.json` an welcher Stelle erscheint, steht in
`assets/redaktion-config.js`.

### Einmalige Einrichtung (durch eine Person mit Schreibzugriff aufs Repository)

1. Auf https://app.pagescms.org mit GitHub anmelden.
2. Die Pages-CMS-GitHub-App für dieses Repository installieren
   (nur für `Wumms-webseite` freigeben genügt).
3. Das Projekt `okanIz/Wumms-webseite` öffnen.
4. Unter **Collaborators** → **Invite collaborator** die E-Mail-Adressen der
   Redakteure eintragen. Zum Testen am besten zuerst sich selbst mit einer
   zweiten Adresse einladen.

### Für Redakteure

- Anmelden über den Link „Redaktion · Anmelden“ unten auf der Website
  (`admin.html`) oder direkt unter https://app.pagescms.org/github/okanIz/Wumms-webseite
- Mit der E-Mail-Adresse anmelden, an die die Einladung ging.
- Nach dem Speichern veröffentlicht GitHub Pages die Änderung automatisch,
  meist innerhalb von ein bis zwei Minuten.

Zugriff entziehen: in Pages CMS unter **Collaborators** die Person entfernen.

## Lokal ansehen

Die Inhalte werden per `fetch` geladen und funktionieren deshalb nicht beim
Öffnen der Datei per Doppelklick. Stattdessen einen kleinen Webserver starten:

```bash
python3 -m http.server 8000
```

und http://localhost:8000 öffnen.

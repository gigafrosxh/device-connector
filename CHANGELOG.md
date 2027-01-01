# Changelog

Format nach [Keep a Changelog](https://keepachangelog.com/de/1.1.0/), Versionen nach [SemVer](https://semver.org/lang/de/).

## [0.1.0-alpha.12] – unveröffentlicht

Gleiches Protokoll wie alpha.9 (v4).

### Sicherheit
- Laufwerksfreigabe ist standardmäßig aus (#57). Einschalten über Menü → Laufwerke fragt ausdrücklich nach Zustimmung. War die Freigabe nur durch den alten Standard an (Einstellungen von vor dieser Version), wird sie beim ersten Start ausgeschaltet und die App weist einmal darauf hin. Das Einbinden der Laufwerke des anderen Rechners bleibt an.
- Die Einstellungsdatei mit dem Kopplungscode ist unter macOS nur noch für den eigenen Benutzer lesbar (0600); ältere Dateien werden beim Start angepasst (#56). Unter Windows liegt sie in `%APPDATA%`, das schon nur für den eigenen Benutzer, SYSTEM und Administratoren zugänglich ist.
- Laufwerke des anderen Rechners: Verknüpfungen (Symlinks, Windows-Junctions) führen nicht mehr aus einem freigegebenen Laufwerk heraus. Lesen, Schreiben, Löschen, Kopieren und Verschieben über solche Verknüpfungen werden abgelehnt (#45).
- Beim Kopieren von Ordnern werden darin enthaltene Verknüpfungen nicht mehr verfolgt, sondern als Verknüpfung nachgebildet; unter Windows wird das Kopieren dann abgelehnt (#48).

### Behoben
- Laufwerke: Der lokale WebDAV-Server liest Kopfzeilen nur bis 64 KB; eine endlose Zeile belegt keinen Speicher mehr (#53). `Range: bytes=0-18446744073709551615` läuft nicht mehr über (#55).
- Laufwerke: Bedingte Anfragen (`If-Match`, `If-None-Match`) werden bei Hochladen, Löschen, Verschieben und Kopieren geprüft. Wurde eine Datei inzwischen geändert, antwortet der Server mit 412, statt sie zu überschreiben (#60).
- Laufwerke: Zwei gleichzeitige Uploads auf dieselbe Datei vermischen sich nicht mehr; am Ende steht vollständig einer der beiden Inhalte (#59, durch die Zwischendateien aus #46, jetzt mit Test abgesichert).
- Laufwerke: Anfragen vom anderen Rechner warten in einer begrenzten Warteschlange; höchstens zwei Kopier-, Verschiebe- oder Löschvorgänge laufen gleichzeitig, damit Lesen und Schreiben nicht blockiert werden. Nach einer Trennung wird liegengebliebene Arbeit verworfen (#49).
- Laufwerke: Offene Anfragen an den anderen Rechner sind begrenzt und verwaiste Einträge werden entfernt; späte Antworten werden verworfen (#50).
- macOS: Die Laufwerke des PCs ließen sich nicht einbinden („Einbinden fehlgeschlagen (NetFS -6600)“). NetFS lehnt Einbindungen von 127.0.0.1 ab, solange man es nicht ausdrücklich erlaubt (`AllowLoopback`); es kam nur eine OPTIONS-Anfrage an (#44). NetFS meldet sich jetzt als Gast an. Klappt es trotzdem nicht, bindet die App die Laufwerke direkt mit `mount_webdav` ein, unter `~/Library/Application Support/…/Laufwerke/<Name>`.
- Windows „Fehler 10013“ (Zugriff auf Socket unzulässig): Beim Verbinden steht jetzt eine verständliche Meldung im Menü (Firewall, Virenschutz oder VPN sperrt das Heimnetz). Kann der wartende Rechner Port 47812 nicht öffnen (von Hyper-V/WSL/Docker reserviert oder belegt), weicht er auf 47820, 47830 oder 47840 aus; wer ohne Port verbindet, probiert diese Ports automatisch mit.
- Hochladen über das Netzlaufwerk schreibt erst in eine Zwischendatei und ersetzt die Zieldatei erst nach dem letzten Block. Ein abgebrochener Upload lässt die alte Datei unverändert (#46).
- Verschieben/Kopieren mit Überschreiben löscht das alte Ziel nicht mehr vorab. Scheitert der Vorgang, bleibt es erhalten (#47).

## [0.1.0-alpha.11] – unveröffentlicht

Gleiches Protokoll wie alpha.9 (v4).

### Behoben
- Ton vom Mac (#40): Die App wird jetzt mit der Berechtigung für Toneingang (`com.apple.security.device.audio-input`) signiert. Ohne sie ließ die Hardened Runtime die Aufnahme des Systemtons nicht zu: coreaudiod wartete ewig, macOS zeigte keine Rückfrage.
- Ton vom anderen Rechner (#40): Das Öffnen der Tonaufnahme bzw. des Ausgabegeräts konnte am Mac hängen bleiben (z. B. während macOS auf die Freigabe „Systemaudioaufnahme“ wartet). Dann reagierte die App nicht mehr auf den anderen Rechner: kein Ton, keine Laufwerke, die Gegenstelle wirkte eingefroren. Aufnahme und Ausgabe starten jetzt im Hintergrund, mit Zeitlimit und Hinweis im Menü; Maus, Tastatur und Laufwerke laufen weiter.
- Das Protokoll nennt jeden Schritt beim Start von Tonaufnahme und -wiedergabe (Gerät, Format, erste Daten, erster gesendeter bzw. empfangener Block), damit sich ein Fehler eingrenzen lässt.

## [0.1.0-alpha.10] – 2026-11-07

Gleiches Protokoll wie alpha.9 (v4).

### Behoben
- Windows/macOS: Alte Laufwerkszuordnungen früherer Versionen (z. B. Z:\ aus alpha.7, „Netzwerkpfad nicht gefunden“) werden beim Start entfernt, auch wenn sie einen anderen Port hatten. Dadurch bekommen die Laufwerke wieder denselben Buchstaben statt des nächsten freien (#39).
- Ist der WebDAV-Port beim Start noch belegt (alte App beendet sich gerade), wartet die App bis zu 3 Sekunden, statt gleich einen zufälligen Port zu nehmen.

## [0.1.0-alpha.9] – 2026-11-06

> **Protokoll v4:** Beide Rechner müssen auf 0.1.0-alpha.9 aktualisiert werden.

### Neu
- Ton des anderen Rechners hier hören (#40): Menü → „Ton vom anderen Rechner“ → „Hier abspielen“. Der andere Rechner nimmt seinen Systemton auf (Windows: WASAPI-Loopback, macOS ab 14.2: Core-Audio-Prozess-Tap) und schickt ihn verschlüsselt über die bestehende Verbindung. Ausgabe über das Standard-Ausgabegerät (folgt einem Wechsel, z. B. eingesteckten Kopfhörern) oder ein fest gewähltes Gerät. Geht in beide Richtungen, eine zur Zeit.
- Kodierung IMA-ADPCM ohne C-Bibliothek: 48 kHz Stereo über Netzwerk/Kabel (rund 400 kbit/s), 24 kHz über Bluetooth. Stille wird nicht gesendet; kommt die Verbindung nicht hinterher, werden Tonblöcke ausgelassen statt Verzögerung aufzubauen, Maus und Tastatur behalten Vorrang.

## [0.1.0-alpha.8] – unveröffentlicht

Gleiches Protokoll wie alpha.7 (v3): alpha.7 und alpha.8 verbinden sich miteinander.

### Behoben
- Windows: „Auf Z:\ kann nicht zugegriffen werden – Der angegebene Server kann den angeforderten Vorgang nicht ausführen“ beim Öffnen der Laufwerke des anderen Rechners. Die oberste Ebene des Netzlaufwerks beantwortet der lokale WebDAV-Server jetzt selbst. Antwortet der andere Rechner kurz nicht, zeigt er die zuletzt bekannte Laufwerksliste statt eines Fehlers. Außerdem meldet sie den freien Platz aller Laufwerke und trägt nicht mehr das Datum 1970 (#39).

### Geändert
- Das Protokoll nennt jede WebDAV-Anfrage mit Methode, Pfad (ohne Token), Status und Dauer (Stufe debug, Fehler 5xx als Warnung). Vom Windows-WebClient hart geschlossene Verbindungen (os error 10054) stehen nicht mehr als Fehler im Protokoll.

## [0.1.0-alpha.7] – 2026-11-06

> **Protokoll v3:** Beide Rechner müssen auf 0.1.0-alpha.7 aktualisiert werden.

### Neu
- Laufwerke des anderen Rechners: Alle lokalen Platten, Partitionen und USB-Sticks des einen Rechners erscheinen auf dem anderen als Netzlaufwerk und lassen sich lesen und beschreiben, in beide Richtungen. Am Mac im Finder unter „Orte“, am PC im Explorer mit eigenem Laufwerksbuchstaben. Die App stellt dazu einen kleinen WebDAV-Server auf 127.0.0.1 bereit (zufälliges Token in der Adresse), der jeden Zugriff verschlüsselt über die bestehende Verbindung weiterreicht.
- Menü: „Laufwerke des anderen Rechners öffnen“ (Rückfallebene: Ordnerliste im Browser) und Untermenü „Laufwerke“ mit eigener Freigabe an/aus und Einbinden an/aus; unter Windows „Große Dateien (über 50 MB) erlauben …“.
- Umlaute in Dateinamen passen zwischen macOS (zerlegt) und Windows (zusammengesetzt).

## [0.1.0-alpha.6] – 2026-11-06

### Neu
- Menüpunkt „Bildschirme anordnen …“: öffnet im Browser ein Fenster, in dem man den Bildschirm des anderen Rechners wie in den Systemeinstellungen an die richtige Seite und Höhe zieht. Die Höhe rastet oben, mittig und unten ein, „Strecken“ ordnet die ganze Kante zu. Die Seite ist nur auf diesem Rechner unter einer zufälligen Adresse erreichbar und läuft nach 15 Minuten ab (#36).
- Ausrichtung mit freiem Versatz (`Align::Offset`), die Gegenseite bekommt den gespiegelten Wert (#36).
- Installer und portable ZIP für Windows 11 auf ARM64 (`windows-arm64`) neben x64.

## [0.1.0-alpha.5] – unveröffentlicht

### Behoben
- Windows: Vom Mac gezogene Dateien hingen nicht am Zeiger, sondern landeten im Empfangsordner, der sich dann öffnete. Die Shell lehnte die Pfade in der Schreibweise `\\?\C:\…` ab (E_INVALIDARG) (#3).
- Kommt das Ziehen erst an, nachdem man mit gehaltener Taste schon zurück ist, wird es trotzdem übernommen; ein altes, nie gestartetes Ziehen lebt beim nächsten Mal nicht mehr auf (#3).

## [0.1.0-alpha.4] – nicht veröffentlicht

### Neu
- Dateien ziehen: Die verdeckte Übertragung beginnt, sobald das Ziehen im Explorer/Finder beginnt, nicht erst nahe am Rand (#3).
- Dateien ziehen in Gegenrichtung: Wird am gesteuerten Rechner (z. B. im Finder mit der PC-Maus) gezogen und über den Rand zurückgegangen, bricht dieser das Ziehen ab, statt die Dateien abzulegen, und die Dateien hängen am Zeiger des anderen Rechners (#3).
- Der Zeiger des gesteuerten Rechners verschwindet, sobald die Steuerung zurückgeht, und erscheint wieder, wenn dort die eigene Maus benutzt wird oder die Steuerung zurückkommt (#35).

### Behoben
- Eine Taste, die gedrückt wurde, während der Zeiger drüben war, startete nach der Rückkehr ein falsches lokales Ziehen.
- macOS: Markierte Finder-Dateien werden ohne Umweg über System Events gelesen (eine Freigabe weniger).
- Windows: Verstecken des Zeigers meldete fälschlich Fehler.

## [0.1.0-alpha.3] – nicht veröffentlicht

### Behoben
- Windows: Beim Wechsel zum anderen Rechner sprang der Zeiger drüben vom Rand in die Bildschirmmitte. Der Hook maß Ereignisse, die noch mit dem Zeiger am Rand entstanden waren, schon gegen die Bildschirmmitte. Jetzt wird erst zentriert und dann gemessen, unmögliche Sprünge werden verworfen (#2).
- Beim Zurückkommen wird der Zeiger erst an die Einstiegsstelle gesetzt und dann freigegeben, statt kurz in der Mitte aufzutauchen (#2).

## [0.1.0-alpha.2] – nicht veröffentlicht

> **Protokoll v2:** nicht kompatibel mit 0.1.0-alpha.1. Beide Rechner müssen aktualisiert werden; eine alte Gegenstelle wird erkannt und im Menü gemeldet, statt halb zu funktionieren.

### Neu
- Bildschirmhöhe abgleichen: ganze Höhe oder Pixel 1:1 mit Ober-/Unterkanten oder Mitten bündig, für beide Rechner gleich (#4).
- Dateien werden schon beim Ziehen Richtung Rand vorab übertragen; lokales Ziehen wird beim Wechsel sauber beendet (Refs #2, #3).
- Diagnose-Aufzeichnung für den Mauswechsel (`handoff-trace.log`, im Menü schaltbar) (#30).
- Mehr Tasten (Pause, Medien- und Lautstärketasten u. a.); nicht unterstützte Tasten werden gemeldet (#28).
- Optionale Signatur (Authenticode) und Notarisierung (Developer ID) im Release-Workflow; unsignierte Dateien heißen `-unsigned` (#33).
- Zwei-Rechner-Simulation in CI, Hardware-Testplan (#31), Property-Tests und Fuzz-Ziele (#32).

### Geändert
- Dateiübertragung v2: Übertragungs-ID, Empfangsbestätigung, exakte Größen- und Anzahlprüfung, Größen- und Speicherplatzgrenzen, leere Ordner, sichtbare Fehler statt stiller Lücken (#7–#12, #15, #16).
- Sendewarteschlange begrenzt und fair: Eingaben haben Vorrang, Dateien kommen trotzdem voran (#19–#21).
- Schreib-Timeouts, IPv4 und IPv6 beim Warten und Verbinden, Versionsprüfung beim Verbinden (#22–#24).
- Dienst und Engine in kleinere Module aufgeteilt (#5).

### Behoben
- Einstellungen werden atomar gespeichert, Speicherfehler erscheinen im Menü (#6).
- Frame-Parser rekursiv: eine Gegenstelle konnte mit Müll den Stack sprengen (#18).
- Tasten wurden mit falscher Zuordnung losgelassen, wenn Strg/Cmd-Tausch dazwischen umgeschaltet wurde (#29); eingehende Zwischenablage begrenzt (#25).
- Fenster-Übergabe unter Windows überschrieb Bilder und Dateien in der Zwischenablage (#26).
- Maustasten, die beim Überqueren des Rands gedrückt waren, blieben lokal hängen (Refs #2).

### Sicherheit
- Empfangene Pfade strenger geprüft: alle Windows-Gerätenamen, verbotene Zeichen, leere Teile (#13); Schreiben folgt keinen Verknüpfungen, kein Überschreiben (#14).
- Webseiten und Dokumente vom anderen Rechner öffnen erst nach Rückfrage, abschaltbar im Menü (#27).
- Bereitstellungsordner für gezogene Dateien privat und pro Ziehen eigen (#17).

## [0.1.0-alpha.1] – nicht veröffentlicht

### Neu
- Tray-/Menüleisten-App für Windows 11 und macOS 11+ (Universal).
- Mauswechsel am Bildschirmrand, Anordnung links/rechts, Notausgang Strg+Alt+Esc.
- Tastaturweiterleitung über USB-HID-Codes, Strg ⇄ Cmd-Tausch.
- Zwischenablage-Sync (Text) in beide Richtungen.
- Verbindung über Bluetooth-Seriell (SPP) oder TCP (WLAN, Ethernet, USB-C/Thunderbolt).
- Verschlüsselung mit Noise (NNpsk0) und Kopplungscode.
- Prototyp: Dateien über den Rand ziehen (Explorer/Finder). Drüben hängen sie am Zeiger und lassen sich in jeden Ordner fallen; wer vor Ende der Übertragung loslässt, findet sie in Downloads/DeviceConnector.
- Menüpunkt „Dateien senden …“.
- Prototyp: Fenster-Übergabe Strg+Alt+H (Browser-Adresse; auf dem Mac auch Dokumente).
- Installer: Inno Setup (Windows), DMG (macOS), Release-Workflow für Tags `v*`.

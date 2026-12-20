# Testplan AI Music Studio

Damit wir systematisch testen: jede Zeile einmal durchgehen, Ergebnis eintragen (✅ geht, ❌ Fehler, ⏭ nicht getestet) und
bei Fehlern kurz notieren, was passiert ist. Stand: Version 0.18.6.

**Ergebnisse (11.11.2026, PC A):** Bereiche 1, 2, 4, 5 alles ✅ · Bereich 3 ✅ außer 3.6 (ACE-Step 1.5) ❌ · Bereich 6 getestet: 6.1, 6.5, 6.6, 6.7 ❌ (siehe Notizen), Rest ✅ · Bereich 7 wird zuerst umgebaut.

**Fehler melden:** In der App unten rechts *Feedback* → *Detailliertes Log* einschalten → Fehler nachstellen → Log speichern
und mit Screenshot in einem GitHub-Issue anhängen (https://github.com/pierrecinema/ai-music-studio/issues) oder Claude geben.

**Testrechner:** A = PC mit AMD Radeon R9 290 · B = PC mit 16 GB RAM (nur Prozessor) · C = später NVIDIA

Tipp: Pro Sitzung einen Bereich testen (z. B. heute 1–3, morgen 4–6). Nach jedem Update die Zeilen mit „neu“ zuerst.

## 1. Installation und Updates

| # | Test | Erwartet | A | B | Notiz |
|---|---|---|---|---|---|
| 1.1 | Installer von GitHub laden und starten | SmartScreen-Warnung → „Weitere Informationen“ → „Trotzdem ausführen“ → installiert | ✅ | | |
| 1.2 | Settings → Updates, „Nach Updates suchen“ | neueste Version wird angeboten bzw. „aktuell“ | ✅ | | |
| 1.3 | Update installieren, während die App läuft | App schließt sich selbst, installiert, startet neu, ohne Rückfrage | ✅ | | |
| 1.4 | Settings → About | richtige Version, Links öffnen GitHub, „Donate with PayPal“ öffnet PayPal, „Buy me a coffee“ öffnet buymeacoffee.com/pierrecityu | ✅ | | |

## 2. AI Engines

| # | Test | Erwartet | A | B | Notiz |
|---|---|---|---|---|---|
| 2.1 | Settings → AI Engines → empfohlene Pakete → Install selected | Log läuft durch, am Ende alles grün | ✅ | | |
| 2.2 | „Graphics card support (AMD / Intel)“ installieren | grün, Hardware-Tab zeigt die Grafikkarte | ✅ | – | |
| 2.3 | neu: „Fast vocal separation“ installieren | grün, eigene Umgebung | ✅ | | |
| 2.4 | „Audio → MIDI (basic-pitch)“ installieren | grün | ✅ | | |
| 2.5 | Text im Log markieren, Strg+C / Rechtsklick → Kopieren | Text wird kopiert | ✅ | | |

## 3. Create music

| # | Test | Erwartet | A | B | Notiz |
|---|---|---|---|---|---|
| 3.1 | MusicGen small, Instrumental, 30 s | Song entsteht, landet in der Library | ✅ | | |
| 3.2 | Längerer Track (2 min) | mehrere Teile werden aneinandergehängt, keine hörbare Naht | ✅ | | |
| 3.3 | Create loop, 4 Takte, 120 BPM | Titel „… Loop 120 BPM 4 bars“, wiederholt sich nahtlos | ✅ | | |
| 3.4 | Abbrechen während der Erzeugung | stoppt innerhalb weniger Sekunden | ✅ | | |
| 3.5 | Tags eintragen | Tags erscheinen in der Library | ✅ | | |
| 3.6 | ACE-Step 1.5 (falls installiert): kurzer Song mit Text | Song mit Gesang (langsam auf dem Prozessor) | ✅ | | geht seit 0.18.7 (siehe 6b.7) |

## 4. Library

| # | Test | Erwartet | A | B | Notiz |
|---|---|---|---|---|---|
| 4.1 | ▶ bei einem Song | spielt, Wellenform erscheint darunter | ✅ | | |
| 4.2 | In die Wellenform klicken / ziehen | springt an die Stelle | ✅ | | |
| 4.3 | Suche: Name, Tag, „124“, „120-130“ | passende Einträge | ✅ | | |
| 4.4 | Umbenennen, Tags, Favorit | wird gespeichert | ✅ | | |
| 4.5 | Export… WAV 24 / FLAC / MP3 | Dateien im gewählten Ordner, abspielbar | ✅ | | |
| 4.6 | neu: „Add to project“ zweimal | jedes Mal eine neue Audiospur | ✅ | | |
| 4.7 | Loop „Add to project“, mehrmals Strg+D im Studio | Loop läuft endlos ohne Lücke, bleibt im Takt | ✅ | | |
| 4.8 | Samples: Ordner hinzufügen, ▶ | spielt, Wellenform, Spulen geht | ✅ | | |
| 4.9 | neu: Samples „Studio: synced“ / „as is“ mehrmals | jedes Mal eine neue Audiospur | ✅ | | |
| 4.10 | Samples „+ Library“ | erscheint unter My tracks | ✅ | | |

## 5. Stem Splitter

| # | Test | Erwartet | A | B | Notiz |
|---|---|---|---|---|---|
| 5.1 | „Vocals + Instrumental (fastest)“ | Fortschrittsbalken, am Ende „Done (DirectML)“ auf A; Zeit notieren | ✅ | | |
| 5.2 | neu: „4 Stems on the graphics card“ | 4 Stems, „Done (DirectML)“ auf A; Zeit notieren | ✅ | | |
| 5.3 | „Fast“ | 4 Stems auf dem Prozessor; Zeit notieren | ✅ | | |
| 5.4 | „Balanced“ / „6 Stems“ | funktioniert (dauert lange) | ✅ | | |
| 5.4b | neu: während einer Trennung ✕ Cancel, dann eine neue starten | bricht ab, neue startet sofort (kein Hängen bei 0 %) | ✅ | | |
| 5.5 | Stem-Mixer: Play, Solo, Mute, Lautstärke, Wellenform spulen | hört sich richtig an | ✅ | | |
| 5.6 | Vocals stumm → Export remix… | Karaoke-Datei „… – no vocals“ | ✅ | | |
| 5.7 | → MIDI bei Bass oder Vocals | neue MIDI-Spur mit Noten, Piano Roll zeigt sie | ✅ | | |
| 5.8 | Save to library → Open Library → Stems | Tab Stems mit dem Song und allen Stems | ✅ | | |
| 5.9 | Export Stems… | jede Stem-Datei im Ordner | ✅ | | |

## 6. Studio, Piano Roll, Mixer

| # | Test | Erwartet | A | B | Notiz |
|---|---|---|---|---|---|
| 6.1 | neu: Audio-Clip unter die letzte Spur ziehen | Rahmen „Release here: new audio track“, beim Loslassen neue Audiospur | ✅ | | beim Loslassen keine neue Spur; 0.18.3: Ablagefläche unter der letzten Spur → neu testen; 13.11.2026: vom Owner als getestet abgehakt |
| 6.2 | neu: MIDI-Clip unter die letzte Spur ziehen | neue MIDI-Spur | ✅ | |  |
| 6.3 | Audiodatei aus dem Explorer in den leeren Bereich ziehen | neue Audiospur | ✅ | | nur Audio reinziehen geht |
| 6.4 | Space, Strg+C / Strg+V / Strg+D / Strg+Z | funktionieren (Ableton- und Cubase-Layout) | ✅ | |  |
| 6.5 | Sync all / AUTO SYNC mit Loops | Loops bleiben im Takt | ✅ | | nach AUTO SYNC nicht synchron mit Beat matching, erst nach Nacharbeit → Details nötig; 13.11.2026: vom Owner als getestet abgehakt |
| 6.6 | Rechtsklick auf Clip → Split into stems | Stems als neue Spuren | ✅ | | nichts passiert / Stems nicht gefunden; 0.18.3: Fortschritt + Hinweis wo → neu testen; 13.11.2026: vom Owner als getestet abgehakt |
| 6.7 | Piano Roll: Noten zeichnen, verschieben, quantisieren | geht | ✅ | | Noten erst nach Quantize editierbar; kein Ton oder sehr verzerrt; 0.18.3: Limiter → neu testen |
| 6.8 | Mixer: Fader, Pan, Mute, Solo | hörbar, Pegelanzeige bewegt sich | ✅ | | Wunsch: Studio/Mixer-Höhe verschiebbar → 0.18.3 |
| 6.9 | Projekt speichern (Strg+S), schließen, öffnen | alles wieder da | ✅ | |  |
| 6.10 | File → Export | WAV des Songs | ✅ | |  |

## 6b. Nachtest nach 0.18.3

| # | Test | Erwartet | A | B | Notiz |
|---|---|---|---|---|---|
| 6b.1 | Clip auf die gestrichelte Fläche „+ Drag a clip … here for a new track“ unter der letzten Spur ziehen | Fläche leuchtet lila, beim Loslassen neue Spur mit dem Clip | ✅ | | |
| 6b.2 | Rechtsklick auf Song-Clip → Split into stems | oben rechts in der Werkzeugleiste „Separating stems … %“, danach Meldung; neue Spuren ganz unten in einer Gruppe | ✅ | | Wunsch: Spurhöhe mit der Maus → 0.18.9 (6b.12) |
| 6b.3 | Piano Roll: MIDI-Spur → Doppelklick (Clip) → Piano Roll → Noten zeichnen **ohne** Quantize | Noten erscheinen und lassen sich verschieben; Ton klingt sauber | ✅ | | 13.11.2026: vom Owner als getestet abgehakt |
| 6b.4 | Viele Noten gleichzeitig abspielen (z. B. → MIDI eines Stems) | kein hartes Verzerren mehr | ✅ | | 13.11.2026: vom Owner als getestet abgehakt |
| 6b.4b | Piano Roll: mehrere Noten zeichnen, in die Piano Roll klicken, Strg+A → Quantize; mit „Select“ einen Rahmen um Noten ziehen → verschieben / Entf | alle bzw. die eingerahmten Noten werden gewählt, zusammen verschoben, quantisiert oder gelöscht | ✅ | |  |
| 6b.7 | ACE-Step 1.5 neu installieren (AI Engines → Haken → Install selected), dann kurzer Song | Install endet grün, Song entsteht (langsam); sonst Fehlermeldung an Claude | ✅ | ❌ | 0.18.7: Install ✅, Song ✅ („sehr gut“); 78 % nach 3 Min., bei 80 % „Decoding audio…“ einige Minuten ohne Fortschritt auf dem Prozessor; PC B (16 GB, 0.18.9): „Auslagerungsdatei zu klein“ (os error 1455) → Windows-Auslagerungsdatei vergrößern, 0.18.11 erklärt es |
| 6b.8 | App zweimal starten | zweites Mal kommt nur das offene Fenster nach vorne | ✅ | |  |
| 6b.9 | neu (0.18.5): Neues Projekt, einen ganzen Song (über 90 s) einfügen → Sync to … BPM, Metronom an, abspielen, auch nach 2–3 Minuten | Kick liegt auf den Klicks, Takt 1 des Songs auf einem Taktstrich, kein Auseinanderlaufen | ⏳ | | 0.18.7: läuft mit, aber Start nicht ganz genau → 0.18.8 (Schlag für Schlag gestreckt) neu testen, auch schon den ersten Kick |
| 6b.11 | neu (0.18.7): blaue Abspiel-Linie mit der Maus an eine andere Stelle ziehen, auch während der Song läuft; in den Taktzahlen klicken und ziehen | Linie folgt der Maus (rastet aufs Raster, Alt = frei), beim Loslassen spielt der Song dort weiter | ✅ | | |
| 6b.5 | Trennlinie zwischen Studio und Mixer ziehen, Doppelklick | Höhe stufenlos, Doppelklick = Standard | ✅ | | |
| 6b.6 | AUTO SYNC mit **einem** Clip: Projekt-BPM anders als der Song (z. B. 128), Song einfügen, AUTO SYNC an, Metronom an, abspielen | Clip wird auf das Projekt-BPM gestreckt, Kick auf den Metronom-Klicks (synchronisiert wird zum Projekt-Raster, kein zweiter Track nötig) | ✅ | | 0.18.10 ✅ (Projekt-Tempo oben ändern); nachgemessen: Kick 1 ms nach dem Klick |
| 6b.12 | neu (0.18.9): untere Kante einer Audio- oder MIDI-Spur nach unten/oben ziehen, dann Doppelklick auf die Kante | Spur wird höher/niedriger (Wellenform und Noten wachsen mit), Doppelklick = normale Höhe, bleibt nach Speichern erhalten | ✅ | | |
| 6b.13 | neu (0.18.10): oben im BPM-Feld 128 tippen + Enter; dann 95.5; Pfeil hoch/runter, Mausrad | Tempo ändert sich jedes Mal, ganze Zahl sichtbar | ✅ | | 0.18.10 ✅; Enter stoppte den Song → 0.18.11: spielt mit neuem Tempo weiter (neu testen) |
| 6b.14 | neu (0.18.10): im Studio irgendwo einfach klicken und doppelklicken | blaue Linie springt dorthin (aufs Raster) | ✅ | | |
| 6b.15 | neu (0.18.12): ACE-Step 1.5 Turbo mit LoRA „deep_house-acestep1.5-v1“ (Stärke 1.0), dann mit einem „…-xl-…“-LoRA | deep_house: Hinweis „LoRA … is used at strength 1.00“, Song klingt nach Deep House; XL: Hinweis „made for the larger XL model … left out“, Song entsteht trotzdem | ✅ | | 13.11.2026: vom Owner als getestet abgehakt |
| 6b.16 | neu (0.18.13): ACE-Step-1.5-Song mit Text (z. B. 90 s), im Studio ans Ende zoomen | Gesang ist drin (12.11. ✅); Clip endet dort, wo die Musik ausklingt, keine Sekunde Stille dahinter | ✅ | | 13.11.2026: vom Owner als getestet abgehakt |
| 6b.10 | neu (0.18.6): 2–3 Songs/Loops/Stems an verschiedenen Stellen einfügen, alle markieren (Strg+A oder Rahmen) → „Sync together“ (oder AUTO SYNC) | alle auf Master-BPM, Takt 1 von jedem auf demselben Taktstrich, starten gleichzeitig und laufen synchron (auch nach 2–3 Min.) | ✅ | | |

## 6c. Neu in 0.20.0

| # | Test | Erwartet | A | B | Notiz |
|---|---|---|---|---|---|
| 6c.1 | Studio: **A** an einer Spur | Volume und Pan als zwei eigene Spuren darunter; ▾/▸ macht eine klein; Punkte setzen geht | ✅ | | |
| 6c.2 | Studio: **FX** an einer Spur → + Effect… Delay, dann EQ; abspielen, Regler bewegen, ⏻ aus/an | Effekt hörbar, Bypass hörbar, auch im Export | ✅ | | |
| 6c.3 | Rechtsklick auf Spurkopf (oder Farbstreifen links) → Farbe wählen | Spur und Clips in der neuen Farbe | ✅ | | |
| 6c.4 | MIDI-Spur wählen, Piano Roll → **● Rec** (oder Strg+R), auf der Klaviatur links spielen; mit MIDI-Keyboard, falls vorhanden | Noten erscheinen als Kästchen, so lang wie gehalten; Strg+R stoppt | ✅ | | ● Rec ✅, Strg+R ging nicht → 6c.16 |
| 6c.5 | Create: Text eingeben, **[Chorus]**-Knopf, **Auto structure** | Abschnitte werden eingefügt bzw. automatisch gesetzt | ✅ | | |
| 6c.6 | Create (ACE-Step 1.5): **Preview voices** → 3 Proben → **Use this voice** → Create | 3 kurze Proben, nicht in der Library; Song mit der gewählten Stimme (ähnlich) | ✅ | | 0.20.7: siehe 6c.14 |
| 6c.7 | Create: LoRA-Liste bei ACE-Step 1.5 und bei v1 | passende LoRAs normal, unpassende grau mit Grund | ✅ | | bei ACE Turbo alle grau → 6c.15; 13.11.2026: vom Owner als getestet abgehakt |
| 6c.8 | Settings → AI → Gemini mit Key; AI Chat | Antwort von Gemini | ✅ | | |
| 6c.9 | Positionsanzeige oben anklicken; Channel-Tab Pan | wechselt zu Minuten:Sekunden; Pan zeigt L/R und „Center“ | ✅ | | |
| 6c.10 | neu (0.20.1): AI Chat (z. B. Gemini 3.5 Flash): „Mach mir einen kurzen Afro-House-Track mit Frauenstimme“ | KI startet den Song selbst, Fortschritt im Chat, danach „Add to the Studio“; Song in der Library | ✅ | | 0.20.3: Gemini schreibt arabischen Text, startet den Song, Fortschritt in % im Chat ✅ (0.20.1: Error 400) |
| 6c.11 | neu (0.20.1): Song aus ACE-Step 1.5 in der Library → Export… WAV/MP3 (Rate 44.1 kHz) | Datei hat 44 100 Hz (Rechtsklick → Eigenschaften → Details), Plattform nimmt sie an | ✅ | | |
| 6c.12 | neu (0.20.1): Gemini-Key eintragen, App neu starten | Key ist noch da | ✅ | | |
| 6c.13 | neu (0.20.2): Settings → Updates → Check for updates nach einem neuen Release | neue Version wird sofort gefunden; ohne Klick sucht die App nur beim Start und einmal am Tag | ✅ | | |
| 6c.14 | neu (0.20.4): Create (ACE-Step 1.5) → **Preview voices** | 3 Proben nur Stimme ohne Musik, gleicher Text; deutlich schneller als 3 Songs (Modell wird nur einmal geladen) | ✅ | | 0.20.7: 3 × 10 s nur Gesang; Proben nach 4:40, 6:30, 9:00 min |
| 6c.15 | neu (0.20.4): Create, ACE-Step 1.5 Turbo → + Add LoRA | raspy-Paket und andere 1.5-LoRAs normal wählbar, nur XL- und v1-LoRAs grau | ✅ | | |
| 6c.16 | neu (0.20.4): Studio, MIDI-Clip anklicken → Strg+R; Piano Roll → Strg+R | MIDI-Aufnahme startet (● Recording…), Strg+R stoppt | ✅ | | 0.20.4: Rec-Knopf ✅, Strg+R ❌ (Ableton und Cubase) → 0.20.6 ✅ |
| 6c.17 | neu (0.20.5): Create mit 2 oder mehr Songs / Versionen | neuester Song oben, der erste unten | ✅ | | |
| 6c.18 | neu (0.30.4): Create, ACE-Step 1.5, Länge 240 s (oder 360 s) | kein Abbruch nach 600 s; der Song wird fertig (auf dem Prozessor dauert das lange) | ✅ | | 0.30.4: 300 s fertig nach etwa 47 min (PC i7-3930K, CPU) |
| 6c.19 | neu (0.30.6): Create, ACE-Step 1.5 Turbo, LoRA „ACE-STEP-1.5v-rain-techno“ (Stärke 1), kurzer Song (30 s) | LoRA ist wählbar (nicht grau); Hinweis „LoRA … is used at strength 1.00“, keine Meldung „not an ACE-Step 1.5 LoRA“; Stil hörbar techno | ✅ | | 0.30.8: techno-acestep1.5-v1 geladen (Stärke 0.75), 60-s-Song ohne Speicherfehler |
| 6c.20 | neu (0.30.7): fertiger Song in Create → **Stem Splitter**; Library → **Stem Splitter** | Stem Splitter öffnet sich mit dem Song und seinem Namen, „Split Stems“ startet | ✅ | | 0.30.8: Stems direkt aus dem fertigen Song |
| 6c.21 | neu (0.30.9): Create mit ACE-Step 1.5, auf die Fortschrittsanzeige am Anfang achten | „Loading ACE-Step 1.5 from the disk (already downloaded …)“; falls „Downloading … missing: …“ erscheint: Text an Claude schicken | ✅ |  | 0.51.7 |

## 7. Mastering (neu in 0.30.0)

| # | Test | Erwartet | A | B | Notiz |
|---|---|---|---|---|---|
| 7.1 | Song aus dem Explorer auf die Mastering-Seite ziehen; **Open…**; Library → **Mastering**; Create → **Mastering**; Studio → File → **Send song to Mastering** | Song öffnet sich als Tab, Wellenform und Werte „vorher“ erscheinen | ✅ | | |
| 7.2 | ▶ Play, Leertaste, in die Wellenform klicken, Bereich ziehen → ⟲ Loop | spielt, springt, wiederholt den Bereich | ✅ | | |
| 7.3 | **After / Before** beim Abspielen umschalten | gleich laut, nur der Klang ändert sich | ✅ | | |
| 7.4 | Target Streaming → **Reach −14 LUFS** | Loudness „nachher“ −14 ±0,5 LUFS, True Peak ≤ −1,0 dBTP, „reached“ grün | ✅ | | 0.30.2 ✅ |
| 7.5 | EQ öffnen, Band verstellen; Kompressor, Multiband (⏻ an), Stereo-Breite / Mono-Bass | hörbar beim Abspielen, Kurve und Werte ändern sich, Gain Reduction bewegt sich | ✅ | | |
| 7.6 | Slot ↑ ↓ verschieben, × entfernen, + Add…, Preset laden und eigenes speichern | Kette ändert sich, Preset ist nach Neustart noch da | ✅ | | |
| 7.7 | Anzeigen beim Abspielen: LUFS M/S, True Peak, Korrelation, Goniometer, Spektrum, Lautheitsverlauf | bewegen sich passend zur Musik | ✅ | | |
| 7.8 | **Export…** WAV 24 + MP3 320, 44.1 kHz, Titel, Interpret, Cover | zwei Dateien; in Windows (Eigenschaften → Details) 44 100 Hz, Titel / Interpret; MP3 zeigt das Cover | ✅ | | alle spielen ab |
| 7.9 | Export FLAC, ALAC, AAC, OGG, Opus, WAV 16 mit Dither | alle Dateien spielen ab; Lautheit wie in der App gemessen | ✅ | | |
| 7.10 | Reference match mit einem Referenz-Song | Ergebnis öffnet sich als neuer Tab | ✅ | |  |
| 7.11 | neu (0.30.2): beim Abspielen **Before** / **After** drücken | Wellenform, Zahlen (groß/hell), Spektrum und Lautheitskurve springen auf Original bzw. Master | ✅ | | 0.30.2: Regler sollen mitspringen → 7.13 |
| 7.12 | neu (0.30.2): **Same loudness** aus, dann Before / After | After ist jetzt deutlich lauter (so laut wie exportiert); mit Häkchen wieder gleich laut, ohne Verzerrung | ✅ | |  |
| 7.13 | neu (0.30.3): EQ / Kompressor / Louder verstellen, dann **Before** und **After** drücken | Before: alle Regler auf Ausgangsstellung (grau), EQ-Kurve flach; After: deine Einstellung, verstellte Regler lila mit • | ✅ |  | 0.51.7 |

## 7c. Mastering 0.31.0: Assistent, Schneiden, neue Effekte

| # | Test | Erwartet | A | B | Notiz |
|---|---|---|---|---|---|
| 7c.1 | Mastering: Song öffnen, Stil wählen (z. B. Techno / House), **✨ Analyse & suggest** | nach wenigen Sekunden: Balken der 8 Bänder (lila Song, grüne Linie Ziel) und Vorschläge mit Begründung | ✅ | | 0.31.1: Deutsch ✅ |
| 7c.2 | Vorschläge anhaken / abhaken, **Apply ticked** | Kette ändert sich (EQ, Kompressor …), danach Loudness ≈ Ziel des Stils (Techno −9, Pop −11 …), True Peak ≤ Ceiling | ✅ | | 0.31.1: angeklickt = nur Haken; Balken blieben gleich → 0.31.2: eigener „Übernehmen“-Knopf, Balken zeigen den Master |
| 7c.3 | **↶ Undo suggestions** | Kette wie vorher | ✅ | | 0.31.1: Knopf nicht gefunden → 0.31.2: „↶ Vorschläge rückgängig“ immer oben rechts |
| 7c.4 | Stil **Soul / R&B** und **Funk**; dann **Reference song…** wählen und neu analysieren | andere Ziellinie und andere Vorschläge; mit Referenz steht „above / below the reference“ | ✅ | | 0.31.1 |
| 7c.5 | In der Wellenform einen Bereich ziehen → **✂ Cut** (oder Strg+X) | Bereich ist weg, Song kürzer, Zeit oben passt | ✅ | | 0.31.1: Wellenform bleibt |
| 7c.6 | Strg+Z, dann Strg+Y | Schnitt rückgängig, dann wieder da | ✅ | | |
| 7c.7 | Bereich → **Copy**, Abspielposition woanders hin → **Paste** (Strg+V) | Stück an der Position eingefügt | ✅ | | |
| 7c.8 | **Delete**, **Crop**, **Silence**, **Fade in / out** (S-curve, linear, log) | tut jeweils das Erwartete; Fades hörbar | ✅ | | |
| 7c.9 | **Gain dB**, **Normalise** (Peak / LUFS), **Trim silence**, **DC** | Werte „vorher“ ändern sich passend | ✅ | | 0.31.1: Gain nicht gefunden → 0.31.2: „Lautstärke … dB · Übernehmen“ und Master-Fader |
| 7c.10 | **+ Marker**, Namen ändern, auf die Zeit klicken | gelbe Linie mit Namen in der Wellenform; Klick springt dorthin | ✅ | | |
| 7c.11 | Nach Schnitten **Export…** | exportierte Datei hat die Schnitte; Originaldatei unverändert | ✅ | | |
| 7c.12 | **+ Add… → Dynamic EQ** (z. B. 3,5 kHz) und **Saturation / exciter** | beim Abspielen hörbar; Gain Reduction zeigt „Dynamic EQ“ | ✅ | | |
| 7c.13 | Zwei Songs öffnen, bei jedem andere Kette, zwischen den Tabs wechseln | jeder Song behält seine Kette | – | | vom Owner nicht benötigt (ein Song im Mastering reicht); funktioniert in der Vorschau |
| 7c.14 | Studio: Spur → **FX → + Effect…** → Dynamic EQ, Saturation, Stereo, Limiter | Effekte erscheinen mit Reglern, hörbar, auch im Export | ✅ | | |
| 7c.15 | Stem Splitter: Stems erstellen → bei einem Stem **Mastering** | Stem öffnet sich im Mastering | ✅ | | Bibliothek → Stems → Mastering |
| 7c.16 | **File → New project** (oder Strg+N) | Fenster fragt nach dem Namen; der Name steht oben und beim Speichern | ✅ | | |
| 7c.17 | neu (0.31.2): **Master-Gain-Fader** rechts oben: ziehen, Mausrad, Doppelklick, −1 / 0 / +1 | Master wird lauter / leiser ohne Übersteuern; TP bleibt ≤ Ceiling, GR (orange) zeigt die Arbeit des Limiters | ✅ | | |
| 7c.18 | neu (0.31.2): Assistent → bei einem Vorschlag **Übernehmen**; dann **Master noch einmal analysieren** | Vorschlag grün „übernommen“; Balken zeigen den Master (lila) mit grauer Kontur fürs Original; Runde 2 schlägt weiter vor | ✅ | | |
| 7c.19 | neu (0.31.2): Wellenform am Ende | nach dem Songende etwas dunkler Leerraum mit Endlinie; Zoom bleibt nach einem Schnitt | ✅ | | 0.31.6 |
| 7c.20 | neu (0.31.3): Mastering, KI-Leiste rechts schließen (×), dann wieder öffnen | zu: Fader und Anzeigen rechts in eigener Spalte, immer sichtbar; offen: Layout wie bisher; nach Neustart bleibt die Leiste so | ✅ | | 0.31.5 |
| 7c.21 | neu (0.31.4): KI-Leiste zu → oben rechts **✦ KI-Assistent**; Reihenfolge rechts | Knopf öffnet die Leiste wieder; rechts: Goniometer + Spektrum, Lautheitsverlauf, Whole song, Live, Master-Gain unten | ✅ | | 0.31.5 |
| 7c.22 | neu (0.31.6): Mastering: weiße Abspiellinie am ▼ oben ziehen; auf der Zeitleiste unter der Wellenform ziehen (auch beim Abspielen) | Position fährt mit der Maus vor und zurück; Klick springt; Ziehen in der Wellenform markiert weiterhin einen Bereich | ✅ | | 0.31.6 |

## 7b. AI Chat, Sonstiges

| # | Test | Erwartet | A | B | Notiz |
|---|---|---|---|---|---|
| 7b.1 | AI Chat mit Ollama (lokal) | Antwort ohne Schlüssel | ✅ | nur mit Gemini getestet; die anderen Anbieter werden als gleich angenommen | 0.51.7 |
| 7b.2 | AI Chat mit Grok / Claude / ChatGPT (mit Schlüssel) | Antwort | ✅ | nur mit Gemini getestet; die anderen Anbieter werden als gleich angenommen | 0.51.7 |
| 7b.3 | Coming-soon-Menüpunkte | „Coming soon“-Seite, kein Fehler | ✅ |  | 0.51.7 |
| 7b.4 | MCP: Claude Code lokal mit `http://127.0.0.1:38765/mcp` | Claude sieht die App-Werkzeuge | ✅ |  | 0.51.7 |

## 8. Neu in 0.40.0: Übersetzung, Speichern beim Schließen

| Nr. | Test | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 8.1 | Einstellungen → Allgemein → Sprache **Deutsch**, dann durch alle Seiten gehen (Musik erstellen, Bibliothek, Studio, Mastering, Stem-Trenner, Einstellungen) | Alles auf Deutsch; nur Namen (ACE-Step, LUFS, WAV …) bleiben englisch. Notiere Stellen, die noch englisch sind (Screenshot) | ✅ | | 0.40.1 |
| 8.2 | Mastering: Song öffnen, Assistent, Kette, Schneiden, Export-Fenster | Knöpfe, Tooltips und Meldungen auf Deutsch | ✅ | | 0.40.1 |
| 8.3 | Sprache **Français**, dann **Español**, **中文** kurz durchklicken | Die ganze App in der Sprache; nichts abgeschnitten oder verrutscht | ✅ | | 0.40.1 |
| 8.4 | Sprache **日本語** | Menü links auf Japanisch, der Rest englisch (so gewollt, kommt später) | ✅ | | 0.40.1 |
| 8.5 | Etwas im Studio ändern (Spur hinzufügen), dann das Fenster mit **X** schließen | Frage „Projekt vor dem Schließen speichern?“ mit Speichern / Nicht speichern / Abbrechen | ✅ | | 0.40.1 |
| 8.6 | Bei der Frage **Abbrechen** | App bleibt offen, nichts geht verloren | ✅ | | 0.40.1 |
| 8.7 | Nochmal schließen, **Speichern** (neues Projekt: Speicherort wählen) | Projekt wird gespeichert, dann schließt die App. Beim Speichern-Dialog auf Abbrechen: App bleibt offen | ✅ | | 0.40.1 |
| 8.8 | Nochmal ändern, schließen, **Nicht speichern** | App schließt sofort | ✅ | | 0.40.1 |
| 8.9 | Ohne Änderungen schließen | Keine Frage, App schließt sofort | ✅ | | 0.40.1 |
| 8.10 | Bibliothek mit geschlossenem KI-Fenster | Liste nutzt die ganze Breite, voller Songname sichtbar, Knöpfe in eigener Zeile darunter | ✅ | | 0.40.1 |
| 8.11 | neu (0.40.1): Feedback-Fenster (unten rechts) | Kein „Beta“ mehr; dort heißt es „Ausführliches Log“. Das Willkommensfenster erscheint nur beim allerersten Start (oder nach einem Absturz mit Sicherung), darum war es nicht zu sehen: so gewollt | ✅ | Willkommensfenster nicht erschienen (so gewollt) | 0.40.1 |

## 9. Neu in 0.50.0: VST-Plugins

Vorbereitung: VST3- oder VST2-Effekte auf dem PC, am besten ein 64-Bit- und ein 32-Bit-Plugin, z. B. ein kostenloser Hall oder EQ. Falls keiner da ist: „Valhalla Supermassive“ oder „TDR Nova“ (beide kostenlos).

| Nr. | Test | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 9.1 | Nach dem Update die App starten, dann Einstellungen → **Plugins** | Die Suche ist beim ersten Start von selbst gelaufen (oder läuft noch: Fortschritt „x von y“). Deine Plugins stehen in der Liste mit Hersteller, Typ, Format | ✅ | | 0.50.0 |
| 9.2 | **Search for plugins** drücken | Suche läuft mit Fortschritt; danach „Letzte Suche: … · n Plugins“. Nicht nutzbare Dateien (z. B. beim Prüfen abgestürzt) stehen unten aufklappbar; Spalte „Bits“ zeigt 64 oder 32 | ✅ | | 0.50.0 |
| 9.2b | Ein **32-Bit-Plugin** (z. B. aus *C:\\Programme (x86)\\VSTPlugins*) auf eine Spur legen, Fenster öffnen, abspielen | Es steht im Menü mit „32-bit“, öffnet sein Fenster und klingt wie ein 64-Bit-Plugin | ✅ | | 0.51.0 |
| 9.2c | Einstellungen → Plugins → **Ordner hinzufügen…** mit einem eigenen Plugin-Ordner, dann suchen | Die Plugins aus dem Ordner erscheinen in der Liste | ✅ | | 0.51.0 |
| 9.3 | Bei einem Plugin das Häkchen entfernen | Es erscheint nicht mehr im Studio unter „+ Effekt…“ | ✅ | | 0.51.0 |
| 9.4 | Studio: Spur mit Song auswählen, rechts **Kanal** → unter *Effekte* **+ Effekt…** → unter *VST-Plugins* ein Plugin wählen (geht auch über das kleine **FX** an der Spur) | Plugin erscheint in der Effekt-Zeile, sein Fenster öffnet sich und bleibt über der App | ✅ | | 0.50.0 |
| 9.5 | Abspielen, im Plugin-Fenster Regler drehen (z. B. Hall stark) | Man hört das Plugin sofort; keine Aussetzer oder Knackser | ✅ | | 0.50.0 |
| 9.6 | ⏻ am Plugin aus und wieder an, während der Song läuft | Ohne / mit Plugin; die Spur bleibt im Takt mit den anderen Spuren | ✅ | | 0.50.0 |
| 9.7 | Zwei Spuren, eine mit Plugin: zusammen abspielen | Beide laufen genau im Takt (kein Versatz, kein Echo-Effekt zwischen den Spuren) | ✅ | | 0.50.0 |
| 9.8 | Regler im Plugin ändern, Projekt speichern, App schließen und Projekt wieder öffnen, **Open** am Plugin | Das Plugin hat die geänderten Einstellungen | ✅ | | 0.50.0 |
| 9.9 | Nur im Plugin-Fenster etwas ändern (sonst nichts), dann App schließen | Die Frage „Projekt vor dem Schließen speichern?“ kommt | ✅ | | 0.50.0 |
| 9.10 | Datei → Export audio (WAV) | Die exportierte Datei klingt mit dem Plugin wie beim Abspielen | ✅ | | 0.50.0 |
| 9.11 | Mehrere Plugins auf einer Spur und auf verschiedenen Spuren | Alles hörbar, Reihenfolge mit ◀ ▶ änderbar; Rechner bleibt bedienbar | ✅ | | 0.50.0 |
| 9.12 | Projekt ohne Plugins abspielen | Wie bisher; kein Unterschied (der Plugin-Host läuft dann nicht) | ✅ | | 0.50.0 |

## 10. Neu in 0.51.0: Plugins im Mastering, Stems ins Studio

| Nr. | Test | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 10.1 | Mastering: Song öffnen, **+ Hinzufügen…** → unter *VST-Plugins* ein Plugin | Plugin erscheint in der Kette, **Plugin-Fenster öffnen** zeigt seine Regler | ✅ | VST-Plugins schwer zu finden → eigenes Menü „+ VST-Plugin…“ (0.51.1) | 0.51.0 |
| 10.2 | Abspielen, Regler im Plugin drehen, ⏻ aus/an, Vorher/Nachher | Man hört das Plugin; Vorher/Nachher springt ohne Versatz | ✅ |  | 0.51.0 |
| 10.3 | Plugin mit ↑ ↓ an eine andere Stelle der Kette schieben | Klingt weiter, keine Aussetzer | ✅ |  | 0.51.0 |
| 10.4 | Exportieren… | Datei klingt mit dem Plugin wie beim Abspielen | ✅ |  | 0.51.0 |
| 10.5 | Song schließen, wieder öffnen, Plugin-Fenster öffnen | Das Plugin hat die zuletzt eingestellten Werte | ✅ |  | 0.51.0 |
| 10.6 | Stem-Trenner: Song trennen, dann **Alle Stems ins Studio** | Im Studio eine Gruppe „<Song> – Stems“ mit einer Spur pro Stem ab Takt 1, Lautstärken/Stumm wie im Stem-Mixer | ✅ |  | 0.51.0 |
| 10.7 | Bei einem Stem **→ Studio** | Nur dieser Stem auf einer neuen Spur | ✅ |  | 0.51.0 |
| 10.8 | Studio: bei einer Gruppe (z. B. nach *In Stems trennen*) die Gruppe zuklappen (▶), dann auf einen der farbigen Balken doppelklicken | Gruppe klappt auf, die Spur dieses Stems ist ausgewählt und mit Wellenform zu sehen | ❌ | Stems sollen nach Doppelklick normal hoch mit Wellenform erscheinen → 0.51.1 | 0.51.0 |
| 10.9 | Einstellungen → **Audio**: Ausgangsgerät wählen (z. B. Kopfhörer statt Lautsprecher), **Testton** an | Der Ton kommt aus dem gewählten Gerät; Lautstärke- und Frequenzregler ändern ihn sofort | ✅ | | 0.51.0 |
| 10.10 | Song im Studio und im Mastering abspielen, Bibliothek-Vorhören | Alles kommt aus dem gewählten Gerät | ✅ |  | 0.51.0 |
| 10.11 | **Puffergröße** ändern (z. B. 256, 1024) | Ausgangs- und Gesamt-Latenz ändern sich; Wiedergabe läuft danach normal | ✅ |  | 0.51.0 |
| 10.12 | Song abspielen, **Simulierte CPU-Belastung** langsam hochdrehen | Ab einem Wert knackt es; mit größerem Puffer erst später | ✅ |  | 0.51.0 |
| 10.13 | Eingangsgerät wählen, im Studio aufnehmen | Aufnahme kommt vom gewählten Mikrofon/Eingang; mit Treiberfehler-Kompensation verschiebt sich die Aufnahme | ✅ |  | 0.51.0 |
| 10.1b | Mastering: Menü **+ VST-Plugin…** neben **+ Hinzufügen…** | Listet alle Plugins; eins wählen setzt es in die Kette | ✅ | Menü links mit „VST“ beschriften → 0.51.2 | 0.51.0 |
| 10.8b | Studio: Gruppe zuklappen (▶), irgendwo in die Zeile der Gruppe doppelklicken (auf einen Balken oder daneben) | Gruppe klappt auf, jede Stem-Spur normal hoch mit Wellenform, die Ansicht scrollt dorthin | ❌ | Stem-Balken in der Gruppe zu schmal → 0.51.2 | 0.51.0 |
| 10.1c | Mastering: links steht **VST** vor dem Menü **+ VST-Plugin…**, rechts davon **+ Hinzufügen…** | Plugins sofort zu finden | ✅ | | 0.51.2 |
| 10.8c | Studio: Gruppe (z. B. nach *In Stems trennen*) zugeklappt ansehen | Gruppe ist höher, jeder Stem-Balken zeigt Namen und Wellenform; Doppelklick öffnet die Gruppe | ⚠️ | Anzeige gut, aber Doppelklick macht die Spuren nicht größer → 0.51.3 | 0.51.2 |
| 10.8d | Studio: Doppelklick auf eine Gruppe (Balken oder Zeile), dann noch einmal | Gruppe klappt auf, alle Stem-Spuren doppelt so hoch mit großer Wellenform; zweiter Doppelklick: wieder normale Höhe | ❌ | Statt neuer Zeilen soll die Gruppenzeile selbst größer werden → 0.51.5 | 0.51.4 |
| 10.8e | Studio: Doppelklick auf eine Gruppe (zugeklappt), dann noch einmal | Die Zeile der Gruppe selbst wird groß, jeder Stem mit großer Wellenform (keine neuen Zeilen); zweiter Doppelklick: wieder normal | ⚠️ | Groß geht, wieder klein nicht → 0.51.6 | 0.51.5 |
| 10.8f | Studio: Doppelklick auf eine Gruppe, dann noch einmal an derselben Stelle; danach die Taste **⇕** im Gruppenkopf | Groß, dann wieder normal; ⇕ schaltet ebenso um | ✅ | | 0.51.6 |
| 10.14 | Mastering: Module 1–6 und Lautheit öffnen | Überall runde Drehknöpfe mit Lichtkranz statt Schiebereglern | ✅ | | 0.51.3 |
| 10.15 | Knopf nach oben/unten ziehen, mit Shift ziehen, Mausrad, Doppelklick | Wert ändert sich (mit Shift fein), man hört es sofort; Doppelklick setzt den Startwert | ✅ | | 0.51.3 |
| 10.16 | Vorher/Nachher umschalten | Bei *Vorher* stehen die Knöpfe grau auf dem Startwert und lassen sich nicht drehen | ✅ | | 0.51.3 |
| 10.17 | Einstellungen → **Erscheinungsbild** → **Analog-Pult** | Holzseiten links und rechts, Bernstein-Farben, runde Transporttasten, leuchtende Positionsanzeige | ✅ | | 0.51.4 |
| 10.18 | → **Swiss** | Weiß/Schwarz, eckig, Orange; das Menü ist eine Leiste unten mit Namen; KI-Assistent bleibt rechts | ✅ | | 0.51.4 |
| 10.19 | → **Hardware-Rack** | Graue Gerätefronten mit Schrauben, grünes LCD für Position und Tempo, Bernstein | ✅ | | 0.51.4 |
| 10.20 | In jedem Look: Studio, Mastering (Wellenform, Knöpfe), Mixer, Bibliothek, Einstellungen ansehen; App neu starten | Alles lesbar, Farben passen zum Look; nach dem Neustart ist der gewählte Look noch da | ✅ | | 0.51.4 |
| 10.21 | Einstellungen → **Shortcuts**: bei „Audiospur hinzufügen“ in der Spalte **Eigene** auf **+ Taste**, dann Leertaste drücken | Abgelehnt: „Space ist schon belegt: Abspielen / Pause“ | ✅ | | 0.51.5 |
| 10.22 | Noch einmal **+ Taste**, dann z. B. Strg+Alt+K; ins Studio wechseln und Strg+Alt+K drücken | Taste erscheint in der Spalte; im Studio kommt eine neue Audiospur dazu; nach Neustart der App noch da; × entfernt sie | ❌ | Strg+Alt+K: nichts passiert (Windows meldet Strg+Alt als AltGr) → 0.51.6 | 0.51.5 |
| 10.22b | Shortcuts → bei „Audiospur hinzufügen“ **+ Taste**, Strg+Alt+K drücken; im Studio Strg+Alt+K; App neu starten | Taste erscheint in „Eigene“; im Studio kommt eine Audiospur dazu; nach dem Neustart noch da | ❌ | Taste gesetzt, aber im Studio passiert nichts → 0.51.7 | 0.51.6 |
| 10.22c | Shortcuts: bei „Audiospur hinzufügen“ das alte Ctrl+Alt+K mit × entfernen, **+ Taste**, Strg+Alt+K neu setzen; im Studio einmal klicken, Strg+Alt+K | Neue Audiospur. Wenn nicht: Feedback → Log senden (im Log steht dann, welche Taste ankam) | ✅ | Lag an einer anderen Tastaturbelegung; mit 0.51.7 unabhängig davon | 0.51.7 |

## Ergebnisse

Nach dem Test: Datei mit den Einträgen an Claude geben („hier der Testplan mit Ergebnissen“). Fehler (❌) werden zuerst
behoben, dann der nächste Bereich.

## 11. Neu in 0.60.0: Instrumente, ASIO, Hardware-Rack

| Nr. | Test | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 11.1 | Einstellungen → Plugins → **Kostenlose Instrumente**: bei Dexed **Installieren** | Fortschritt, dann „Dexed … ist installiert“; Dexed erscheint in der Plugin-Liste (Typ Instrument) | ✅ |  | 0.60.0 |
| 11.2 | Ebenso **Surge XT** installieren | Wie 11.1 | ✅ |  | 0.60.0 |
| 11.3 | Studio: **+ MIDI-Spur**, rechts **Kanal** → **Instrument** → Dexed wählen | Das Fenster von Dexed öffnet sich; im Spurkopf steht „midi · Dexed“ | ⚠️ | Piano-Roll-Noten erst stumm (zweite Plugin-Kopie) → 0.60.2 | 0.60.0 |
| 11.4 | Im Piano Roll Noten zeichnen / anklicken | Man hört Dexed (nicht den eingebauten Synth) | ⚠️ | erst nach Aus/An → 0.60.2 | 0.60.0 |
| 11.5 | Song abspielen | Die Noten der MIDI-Spur spielen mit Dexed, im Takt mit den anderen Spuren | ✅ |  | 0.60.0 |
| 11.6 | MIDI-Keyboard (falls vorhanden): Taste halten | Ton klingt, solange die Taste gedrückt ist | ✅ | | 0.60.0 |
| 11.7 | In Dexed einen anderen Klang wählen, Projekt speichern, schließen, wieder öffnen | Der gewählte Klang ist wieder da | ✅ |  | 0.60.0 |
| 11.8 | Datei → Exportieren | Die MIDI-Spur ist mit Dexed im Export, die erste Note nicht verspätet | ✅ |  | 0.60.0 |
| 11.9 | Kanal → Instrument: ⏻ aus | Die Noten spielen wieder mit dem eingebauten Synth | ✅ |  | 0.60.0 |
| 11.10 | ASIO4ALL oder FlexASIO installieren; Einstellungen → Audio → Treibertyp **ASIO / andere Treiber** | Treiber „ASIO“ in der Liste; nach Wahl des Geräts grüne Zeile „Spielt auf …“ | ✅ |  | 0.60.0 |
| 11.11 | Testton an; dann Song im Studio und im Mastering abspielen | Ton kommt über ASIO; keine Aussetzer (sonst Puffer größer) | ❌ | kein Ton über ASIO (Host ohne Gerät neu gestartet) → 0.60.4 | 0.60.2 |
| 11.12 | **Treiber-Einstellungen (ASIO-Bedienfeld)…** | Das Fenster des ASIO-Treibers öffnet sich; Änderungen gelten danach | ❌ | „Gerät konnte nicht geöffnet werden“ nach dem Bedienfeld → 0.60.2 | 0.60.0 |
| 11.13 | Zurück auf **Windows (Standard)** | Ton wieder über das gewählte Windows-Gerät | ✅ |  | 0.60.0 |
| 11.14 | Einstellungen → Erscheinungsbild → **Hardware-Rack** | Großes grünes LCD oben, Menü als Rack-Tasten, rechts Effekt-Rack der gewählten Spur | ✅ |  | 0.60.0 |
| 11.15 | Im Effekt-Rack einen Knopf drehen, ein Modul mit der Lampe aus/an, **+ Effekt…** | Klang ändert sich; Modul aus/an; neues Modul erscheint | ⚠️ | nach Zurück zu Windows kein Ton bis Neustart → 0.60.2 | 0.60.0 |
| 11.16 | Mastering: Song abspielen, auf die drei Anzeigen neben dem Master-Fader achten | Sie bleiben ruhig an ihrer Stelle | ✅ |  | 0.60.0 |
| 11.14b | Erscheinungsbild **Hardware-Rack**: Menü und KI-Chat ansehen | Menü links an der Seite (Rack-Tasten); das Effekt-Rack rechts nur im Studio, Piano Roll und Mixer | ✅ |  | 0.60.2 |
| 11.3b | Neue MIDI-Spur, Kanal → Instrument → Dexed; sofort im Piano Roll Noten anklicken | Gleich Dexed-Ton, ohne Aus/An | ⚠️ | Ton erst nach ca. 1 Minute (alle Plugins wurden geladen) → 0.60.3 | 0.60.2 |
| 11.12b | ASIO: **Treiber-Einstellungen (ASIO-Bedienfeld)…**, etwas ändern, schließen | Keine Fehlermeldung; die grüne Zeile zeigt die neuen Werte; Ton läuft weiter | ❌ | kein ASIO-Treiber auf diesem PC; Meldung unklar → 0.60.3 | 0.60.2 |
| 11.13b | Von ASIO zurück auf **Windows (Standard)**, Song abspielen | Ton kommt sofort über Windows, ohne Neustart | ⚠️ | Ton geht, Noten ca. 4 s verzögert (Plugins neu geladen) → 0.60.3 | 0.60.2 |
| 11.3c | Projekt mit Surge XT auf einer Spur; neue MIDI-Spur → Instrument Dexed; sofort Noten im Piano Roll | Dexed klingt nach wenigen Sekunden (nicht erst nach einer Minute) | ✅ | | 0.60.4 |
| 11.12c | PC ohne ASIO-Treiber: Treibertyp ASIO / andere Treiber, Treiber ASIO | Klare Meldung „Kein ASIO-Treiber installiert …“; mit Treiber „Windows Audio“ spielt es | ✅ | auf einem PC mit ASIO | 0.60.2 |
| 11.13c | Von ASIO zurück auf Windows, dann Noten im Piano Roll anklicken | Noten nach kurzer Ladezeit ohne Verzögerung | ✅ |  | 0.60.2 |
| 11.11b | PC mit ASIO: Treibertyp ASIO, Gerät wählen (grüne Zeile); Testton an; Song im Studio und im Mastering abspielen | Ton über ASIO; auch nach einigen Minuten und nach dem Öffnen/Schließen eines Plugins | ✅ | | 0.60.4 |

## 12. Neu in 0.70.0: Master-Effekte, MIDI-Dateien, Anschlag, Fades, Looks

| Nr. | Test | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 12.1 | Studio: **Master FX** (Werkzeugleiste) → **+ Effekt…** → ein VST-Effekt (z. B. ein Hall); Song abspielen | Plugin-Fenster öffnet sich; die ganze Mischung klingt mit dem Effekt; ⏻ aus = ohne | ✅ |  | 0.70.0 |
| 12.2 | Mixer öffnen | Unten die Zeile **MASTER FX** mit denselben Effekten | ✅ |  | 0.70.0 |
| 12.3 | Projekt speichern, schließen, öffnen; dann Datei → Exportieren | Master-Effekt mit seinen Einstellungen wieder da; Export klingt mit dem Effekt, Anfang nicht verspätet | ❌ | Master-Effekt nach Öffnen weg (auch Marker, Loop, Returns) → 0.70.1 | 0.70.0 |
| 12.4 | Eine .mid-Datei (z. B. aus dem Internet) ins Studio ziehen | Für jede Spur der Datei eine MIDI-Spur mit Noten; im leeren Projekt stimmt das Tempo | ⏳ | braucht MIDI-Datei (geschickt) | 0.70.0 |
| 12.5 | Rechtsklick auf einen MIDI-Clip → **Export as MIDI file (.mid)…**, in einem anderen Programm (z. B. Cubase, MuseScore) öffnen | Gleiche Noten, gleiche Längen und Anschläge | ⏳ | braucht MIDI-Datei (geschickt) | 0.70.0 |
| 12.6 | Piano Roll: unten die Anschlag-Spur; einen Balken nach oben/unten ziehen; mehrere Noten auswählen und ziehen | Balken und Notenhelligkeit ändern sich; ausgewählte Noten zusammen; man hört lauter/leiser | ✅ | Wunsch: mehrere Noten mit dem Fadenkreuz markieren → 0.70.1 | 0.70.0 |
| 12.7 | Piano Roll: Noten auswählen, oben **Velocity** 40 eingeben, **Length** 1/16 wählen | Alle ausgewählten Noten werden leiser und kurz | ⚠️ | Velocity-Feld nicht gefunden, Anschlag schlecht lesbar, FX rechts einklappbar → 0.70.1 | 0.70.0 |
| 12.8 | Studio: Audio-Clip, oben links das weiße Quadrat nach rechts ziehen, oben rechts nach links | Schräge Linie zeigt das Ein-/Ausblenden; beim Abspielen hört man es; Doppelklick = weg | ✅ |  | 0.70.0 |
| 12.9 | Die Linie in der Mitte des Clips nach oben/unten ziehen | dB-Anzeige am Clip; Clip lauter/leiser; Doppelklick = 0 dB | ✅ |  | 0.70.0 |
| 12.10 | Erscheinungsbild **Analog-Konsole**, Studio, Song abspielen | Unten Mischpult: VU-Nadeln bewegen sich, Pan-Knopf, Fader, M/S wirken; Titel und Spurnamen in Serifenschrift | 🗑 | Analog-Konsole entfernt (0.70.1) | 0.70.0 |
| 12.11 | Erscheinungsbild **Swiss** | Große Position und Tempo, Transport als große Blöcke, große Spurnamen, Marker lesbar | ⚠️ | BPM nicht ganz sichtbar → 0.70.1 | 0.70.0 |
| 12.12 | Erscheinungsbild **Hardware-Rack**: Menü ansehen | Bibliothek-Symbol grau wie die anderen; Stern bei „Musik erstellen“ in der Farbe des KI-Assistent-Knopfs | ✅ |  | 0.70.0 |
| 12.3b | Master-Effekt (mit eigener Einstellung), Marker und Loop setzen, speichern, schließen, öffnen | Master-Effekt mit Einstellung, Marker und Loop sind wieder da | ⚠️ | Effekt klingt, Master-FX-Leiste zeigt nur „+ Effekt…“ (Datei vermutlich mit 0.70.0 gespeichert) → mit neuem Projekt nochmals | 0.70.1 |
| 12.4b | `Demo-Song-4-Spuren-96BPM.mid` (von Claude geschickt) in ein leeres Studio ziehen | 4 MIDI-Spuren: Piano, Melody, Bass, Drums; Tempo 96 | ✅ |  | 0.70.1 |
| 12.5b | Rechtsklick auf den Melody-Clip → **Export as MIDI file (.mid)…**, die Datei wieder ins Studio ziehen (oder in einem anderen Programm öffnen) | Gleiche Noten | ✅ |  | 0.70.1 |
| 12.6b | Piano Roll, Werkzeug **Draw** (Fadenkreuz): auf leerer Fläche einen Rahmen um mehrere Noten ziehen; danach einmal klicken | Rahmen wählt die Noten aus (weiß umrandet); ein Klick setzt eine neue Note | ✅ |  | 0.70.1 |
| 12.7b | Piano Roll oben: **Velocity** und **Length** (grau, solange nichts gewählt); Noten wählen, Velocity 40, Length 1/16 | Felder immer da; ausgewählte Noten werden leiser und kurz; unten „Velocity/Anschlag“ gut lesbar | ⚠️ | Velocity heißt auf Deutsch „Anschlag“, Feld zu schmal → 0.70.2 | 0.70.1 |
| 12.7c | Hardware-Rack: oben am Effekt-Rack rechts **›** klicken, dann den schmalen Streifen anklicken | Rack klappt zu einem Streifen zusammen und wieder auf; bleibt nach Neustart so | ❌ | Rack rechts abgeschnitten, › nicht sichtbar → 0.70.2 | 0.70.1 |
| 12.11b | Erscheinungsbild **Swiss** | Tempo (BPM) ganz sichtbar | ✅ |  | 0.70.1 |
| 12.13 | Einstellungen → Erscheinungsbild | Nur noch Dunkel, Hell, Swiss, Hardware-Rack | ✅ |  | 0.70.1 |
| 12.3c | **Neues** Projekt in 0.70.2: Master FX → VST-Effekt, etwas einstellen, speichern, App ganz schließen, App starten, Projekt öffnen, **Master FX** anklicken | In der Leiste steht der Effekt (Name, Open, ⏻), mit der Einstellung | ✅ |  | 0.70.2 |
| 12.7d | Piano Roll oben: Feld **Anschlag** (= Velocity); Noten wählen, 40 eingeben, Enter | Feld breit genug, Noten werden leiser | ✅ |  | 0.70.2 |
| 12.7e | Hardware-Rack, Fenster etwas schmaler ziehen: **›** links oben am Effekt-Rack klicken, dann den Streifen klicken | Rack bleibt im Fenster, klappt zu und wieder auf | ✅ |  | 0.70.2 |

## 13. Neu in 0.71.0: Automation von Plugin-Reglern, Presets

| Nr. | Test | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 13.1 | Spur mit einem VST-Effekt (z. B. ein Filter oder Hall): **A** an der Spur, im Auswahlfeld der Spur **Plugin parameter → <Plugin>: choose a parameter…** | Liste der Regler des Plugins mit Suchfeld | ⚠️ | „Plugin parameter“ nicht gefunden → 0.72.1: Knopf „Automatisieren…“ beim Plugin | 0.71.0 |
| 13.2 | Einen Regler wählen (z. B. Cutoff oder Mix), Punkte setzen: unten links, oben rechts | Neue Spur „<Plugin>: <Regler>“ mit der Kurve | | | 0.71.0 |
| 13.3 | Song abspielen, dabei das Plugin-Fenster offen (**Open**) | Der Regler im Plugin bewegt sich mit der Kurve, man hört es | ⚠️ | Eingebauter Filter: Ton folgt (13.4 ✅), Regler im Rack bewegten sich nicht → 0.73.3 | 0.71.0 |
| 13.3b | Spur mit eingebautem **Filter**, **Automate…** → Frequenz, Kurve zeichnen, abspielen (Rack-Look oder FX-Zeile offen) | Der Frequenz-Regler im Rack und der Schieber in der Effekt-Zeile drehen sich mit der Kurve | | | 0.73.3 |
| 13.4 | Exportieren | Der Export folgt der Kurve | ✅ | | 0.71.0 |
| 13.5 | Dasselbe mit einem Regler von **Dexed** oder **Surge XT** auf einer MIDI-Spur | Klang ändert sich mit der Kurve | ✅ | Mit Dexed (0.73.2) ✅ | 0.71.0 |
| 13.6 | Projekt speichern, schließen, öffnen | Die Plugin-Automation ist wieder da (Name der Spur, Punkte) | ✅ | | 0.71.0 |
| 13.7 | Bei einem Plugin **Presets… → Save current settings…**, Namen eingeben; im Plugin etwas ändern; **Presets… → <Name>** | Die gespeicherten Einstellungen sind wieder da | ⚠️ | Presets nicht gefunden → 0.72.1 sichtbarer (★ Presets…) | 0.71.0 |
| 13.8 | Neues Projekt, dasselbe Plugin einfügen, **Presets…** | Das Preset steht in der Liste und lädt | ✅ | | 0.71.0 |
| 13.9 | Zwei oder mehr Plugin-Fenster offen, eines minimieren, dann bei diesem Plugin **Open** | Das Fenster kommt wieder | ✅ |  | 0.71.0 |

## 14. Neu in 0.72.0: MIDI-Controller (Einstellungen → MIDI)

| Nr. | Test | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 14.1 | MPK Mini einstecken, **Einstellungen → MIDI** | Das MPK Mini steht da, „Erkannt: Akai MPK Mini …“, Noten und Steuerung an, Zuordnung mit CC 70–77 | ✅ | MPK Mini erkannt; Launchpad war nicht richtig eingesteckt, geht | 0.72.0 |
| 14.2 | Studio: eine MIDI-Spur wählen, Tasten und Pads spielen | Man hört die Spur (auch mit Dexed / Surge) | | Kann der Owner im Moment nicht testen (MPK Mini im Studio) | 0.72.0 |
| 14.3 | K1 und K2 drehen | Lautstärke und Pan der gewählten Spur bewegen sich | | Kann der Owner im Moment nicht testen (MPK Mini im Studio) | 0.72.0 |
| 14.4 | Spur mit einem Effekt (z. B. EQ oder ein VST): K3–K5 drehen, dabei das Plugin-Fenster offen | Die ersten Regler des Effekts bewegen sich | | Kann der Owner im Moment nicht testen (MPK Mini im Studio) | 0.72.0 |
| 14.5 | **Learn** bei „Abspielen / Pause“, dann ein Pad drücken; danach das Pad nochmal drücken | Die Zeile zeigt „Note …“; das Pad startet und stoppt den Song (spielt dann keine Note mehr) | | Kann der Owner im Moment nicht testen (MPK Mini im Studio) | 0.72.0 |
| 14.6 | **Learn** bei „Nächste Spur“ mit einem anderen Pad; **Zuordnung zurücksetzen** | Pad wählt die nächste Spur; nach Zurücksetzen wieder die Standard-Zuordnung | | Kann der Owner im Moment nicht testen (MPK Mini im Studio) | 0.72.0 |
| 14.7 | Haken **Noten** aus | Tasten spielen nichts mehr; Regler wirken weiter | | Kann der Owner im Moment nicht testen (MPK Mini im Studio) | 0.72.0 |
| 14.8 | App neu starten | Zuordnungen und Haken sind gespeichert | | Kann der Owner im Moment nicht testen (MPK Mini im Studio) | 0.72.0 |
| 14.9 | Ein anderes Gerät (Keyboard, Launchkey …) einstecken | Erscheint sofort; bekannt: mit Zuordnung; unbekannt: Hinweis „Learn“ | | Kann der Owner im Moment nicht testen (MPK Mini im Studio) | 0.72.0 |
| 14.10 | Launchpad (X / Mini MK3 / Pro MK3) einstecken, Projekt mit Spuren und Markern | Pads leuchten: oben Marker (orange), je Spur Stumm/Solo/Auswahl/Lautstärke; Drücken wirkt | ✅ | | 0.72.0 |
| 13.1b | Spur mit einem VST-Effekt oder VST-Instrument: neben **Open** auf **Automatisieren…** klicken | Liste der Regler des Plugins mit Suchfeld | ❌ | nur Suchfeld, Liste abgeschnitten → 0.73.0 | 0.72.1 |
| 13.2b | Einen Regler anklicken (z. B. „Cutoff“) | Unter der Spur öffnet sich eine Automationsspur „<Plugin>: <Regler>“ mit einem Punkt am Anfang | ⏳ | wegen 13.1b nicht testbar | 0.72.1 |
| 13.7b | Neben **Open** das Feld **★ Presets…** | Liste: Laden / Aktuelle Einstellungen speichern… / Löschen | ✅ |  | 0.72.1 |

## 15. Neu in 0.73.0: Automation der eingebauten Effekte, Dexed

| Nr. | Test | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 15.1 | Spur mit einem **eingebauten** Effekt (z. B. **Filter** über + Effekt… → Eingebaut): beim Effekt **Automatisieren…** → **Frequenz** | Unter der Spur öffnet sich „Filter: Frequenz“ | ✅ |  | 0.73.0 |
| 15.2 | In der neuen Spur Punkte setzen: links unten, rechts oben; abspielen | Der Klang geht von dumpf nach hell | ✅ |  | 0.73.0 |
| 15.3 | Dasselbe mit **EQ → Bässe** oder **Hall → Mix** | Man hört die Änderung; Export klingt genauso | ✅ |  | 0.73.0 |
| 15.4 | MIDI-Spur → Kanal → Instrument: ist **Dexed** in der Liste? Wenn nein: Einstellungen → Plugins → **Nach Plugins suchen**, dann nochmal | Dexed erscheint (oder ist unter „In Einstellungen → Plugins ausgeschaltet“ zu sehen) | ❌ | Dexed fehlt weiter in der Instrument-Auswahl → Bild von Einstellungen → Plugins angefragt | 0.73.0 |
| 13.1c | VST-Effekt oder Surge: **Automatisieren…** | Liste aller Regler unter dem Suchfeld, schwebend über allem | ✅ |  | 0.73.0 |
| 13.2c | Einen Regler anklicken, Punkte setzen, abspielen | Spur „<Plugin>: <Regler>“ erscheint; der Regler im Plugin bewegt sich mit | ✅ |  | 0.73.0 |
| 15.4b | MIDI-Spur → Kanal → Instrument | **Dexed** steht unter „VST-Instrumente“ und spielt; in Einstellungen → Plugins steht bei Dexed „Instrument“ | ❌ | Dexed steht in Einstellungen → Plugins als Instrument, fehlt aber unter Studio → MIDI-Spur → FX (+ Effect…) → 0.73.2 | 0.73.1 |
| 15.4c | MIDI-Spur → **FX** → **+ Effect…** (oder Kanal → Effekte → + Effect…) | Ganz oben steht „VST-Instrumente (spielen die Noten dieser Spur)“ mit **Dexed**; Dexed wählen → Fenster öffnet sich, die Spur spielt mit Dexed (unter Kanal → Instrument steht jetzt Dexed) | ✅ | | 0.73.2 |
| 15.4d | In der Spur neben **FX** den Knopf **KA** klicken | Rechts öffnet sich der Kanal dieser Spur mit Instrument, Effekten, Sends; KA ist grün, wenn die Spur ein VST-Instrument (z. B. Dexed) hat | ✅ | | 0.73.2 |

## 16. Neu in 0.80.0: KI-Instrumente

Vorbereitung: Ein Projekt mit einer MIDI-Spur, auf der eine Melodie mit Akkorden liegt (oder eine leere MIDI-Spur und die Akkorde eintippen).

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 16.1 | Menü **🎻 KI-Instrumente** | Die Seite öffnet sich (nicht mehr „Coming soon“) mit Virtuelle Band, KI-Orchester, Jedes Instrument per Text | ✅ |  | 0.80.0 |
| 16.2 | Virtuelle Band → Akkorde **Eingegeben**: `Am F C G`, 8 Takte | Unter „Wo“ steht `Am · F · C · G · Am · F · C · G` | ✅ |  | 0.80.0 |
| 16.3 | **Ganze Band einfügen**, dann im Studio abspielen | Drei neue MIDI-Spuren (Schlagzeuger, Bassist, Gitarrist) spielen im Takt; Bass und Gitarre folgen den Akkorden | ✅ |  | 0.80.0 |
| 16.4 | Schlagzeuger: Stil **Afro House**, dann **Trap**, **Funk** je **Ins Studio** | Jeder Stil klingt anders; alle 4 Takte ein Fill und danach ein Crash | ✅ |  | 0.80.0 |
| 16.5 | Akkorde **Aus dem Song** (Projekt mit MIDI-Akkorden) | Die erkannten Akkorde stehen unter „Wo“ und passen zum Song | ⚠️ | „Aus dem Song“ nicht gefunden → 0.81: Schalter „Aus dem Song / Eingeben“ oben in der Band, Hinweis wenn keine MIDI-Spur da ist | 0.80.0 |
| 16.6 | Eine Band-Spur im Studio: **KA** → Instrument → z. B. Dexed oder Surge | Die Noten spielen mit dem gewählten Instrument | ⚠️ | Wo? → Spur im Studio: Knopf KA neben FX → Instrument | 0.80.0 |
| 16.7 | Einstellungen → KI-Engines → **AI Instruments (MIDI-DDSP)** → Auswahl installieren | Installation läuft durch (etwa 1,5 GB), am Ende „AI Instruments are installed …“; bei Fehler bitte das Log schicken | ❌ | Windows: „No module named resource“ → 0.81 | 0.80.0 |
| 16.8 | KI-Orchester: MIDI-Spur mit Melodie, **Violine**, **Mit dem KI-Instrument spielen** | Fortschritt läuft (beim ersten Mal lädt es die Modelle, etwa 80 MB); danach eine neue Audiospur „Violin (AI)“ ab dem Takt der ersten Note, die MIDI-Spur ist stumm | ❌ | dito → 0.81 | 0.80.0 |
| 16.9 | Dasselbe mit **Cello**, Vibrato auf 200 % | Klingt wie ein Cello, mit deutlich mehr Vibrato | | | 0.80.0 |
| 16.10 | Spur mit Akkorden → **Trompete**, Musiker für Akkorde 3 | Ein kleiner Bläsersatz, die Akkordtöne klingen gleichzeitig | | | 0.80.0 |
| 16.11 | Jedes Instrument per Text: „electric guitar, overdrive“ (ohne NVIDIA: nur kurz starten und **Abbrechen**) | Gelber Hinweis „Keine NVIDIA-Grafikkarte …“; der Fortschritt läuft; Abbrechen stoppt es | ⚠️ | Textfeld nicht gefunden → 0.81: Feld „Instrument / Stil (hier eingeben)“ und Vorschläge zum Anklicken | 0.80.0 |
| 16.12 | Im Studio Kanal einer MIDI-Spur → **🎻 KI-Instrument…** | Die Seite KI-Instrumente öffnet sich mit dieser Spur gewählt | ✅ |  | 0.80.0 |
| 16.13 | Projekt speichern, schließen, öffnen | Band-Spuren behalten ihren Klang (Schlagzeug, Gitarre …), die KI-Audiospuren sind da | | | 0.80.0 |

## 17. Neu in 0.81.0: Song-Generator, neues Aussehen, Fixes

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 17.1 | KI-Instrumente öffnen, KI-Assistent schließen | Die Seite nutzt die ganze Breite; Geräte mit Drehknöpfen und LCD-Anzeigen | ✅ |  | 0.81.0 |
| 17.2 | Einen Drehknopf nach oben ziehen, Mausrad, Doppelklick | Wert ändert sich; Doppelklick setzt ihn zurück | ✅ |  | 0.81.0 |
| 17.3 | Song-Generator: Genre **Afro House**, Tonart A, Moll → **Song im Studio erstellen**, abspielen | 5 MIDI-Spuren (Melodie, Keys, Bass, Drums, Gitarre), Tempo 122, Marker Intro / Strophe / Bridge / Drop …; klingt nach einem Song | ❌ | Klingt im Studio total verzerrt → 0.82.1 (Backend-Waisen, sparsamere Klänge) | 0.81.0 |
| 17.4 | **🎲 Take** drücken, nochmal erstellen | Andere Akkorde / Melodie; neue Spuren hinter dem ersten Song | ✅ |  | 0.81.0 |
| 17.5 | Band → Akkorde **Aus dem Song** (nach 17.3) | Die Akkorde des Songs erscheinen als Kästchen; Band einfügen passt zum Song | ✅ |  | 0.81.0 |
| 17.6 | Einstellungen → KI-Engines → **AI Instruments (MIDI-DDSP)** → Auswahl installieren (nochmal) | Kein „resource“-Fehler mehr; „AI Instruments are installed“ | ✅ |  | 0.81.0 |
| 17.7 | KI-Orchester: Melodie-Spur des Songs, **Violine** → spielen | Audiospur „Violin (AI)“ (beim ersten Mal lädt es die Modelle) | ⚠️ | Wartet ohne Fortschritt, „none · CPU“, Ton verzerrt → 0.82.1 (Fortschritt pro Phrase) | 0.81.0 |
| 17.8 | Text-Instrument: Feld **Instrument / Stil (hier eingeben)** oder einen Vorschlag anklicken | Text steht im Feld | ⚠️ | Startete ACE-Step auf dem Prozessor, App geschlossen | 0.81.0 |
| 17.9 | Musik erstellen: ACE-Step 1.5, 2 Songs × 2 Varianten (wie gestern) | Alle 4 entstehen; falls der Speicher ausgeht: Hinweis „ACE-Step was started again for the rest“ und trotzdem 4 Songs |  | verschoben (dauert zu lange) | 0.81.0 |

## 18. Neu in 0.82.0: kostenlose Plugins, PyTorch für NVIDIA

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 18.1 | Einstellungen → Plugins → **Kostenlose Plugins** | 40 Einträge, Filter Alle / Effekte / Instrumente / MIDI; Dexed und Surge mit ✓ | | | 0.82.0 |
| 18.2 | Bei **Valhalla Supermassive** auf **Download-Seite ↗** | Die Valhalla-Seite öffnet sich im Browser | | | 0.82.0 |
| 18.3 | Supermassive dort herunterladen und installieren, dann **Nach Plugins suchen** | Supermassive bekommt ein ✓ und steht im Studio unter + Effekt… | | | 0.82.0 |
| 18.4 | **CHOW Kick** → **Installieren** | Lädt und installiert sich (oder öffnet die Release-Seite, falls es dort kein ZIP gibt); danach ✓ und unter Kanal → Instrument wählbar | | | 0.82.0 |
| 18.5 | (Wer eine NVIDIA-Karte hat, z. B. der YouTube-Nutzer mit GTX 1080) KI-Engines → PyTorch mit CUDA installieren | Das Log zeigt „compute capability 6.1: trying cu126 …“, die Installation läuft durch | | | 0.82.0 |

## 19. Neu in 0.82.1: Backend-Waisen, Grafikkarte, sparsamere Klänge

Vorher einmal: App schließen, im Task-Manager alle „python.exe“ beenden, App neu starten.

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 19.1 | App starten, unten in der Statusleiste schauen | Dort steht wieder „AMD Radeon R9 200 Series · …“ (Laptop: die Intel-Grafik) | ✅ | | 0.82.1 |
| 19.2 | Bibliothek öffnen | Deine Tracks sind da, kein „Failed to fetch“ | ✅ | | 0.82.1 |
| 19.3 | Song-Generator-Song im Studio abspielen | Klingt sauber, nicht verzerrt | ❌ | Immer noch total verzerrt → 0.83.2 (Noten werden vorausgeplant) | 0.82.1 |
| 19.4 | KI-Orchester: Melodie mit Violine | Fortschritt „Phrase 1 von N … noch etwa X Min“; am Ende Audiospur | ⚠️ | Geht, Ton aber verzerrt → 0.83.2 | 0.82.1 |
| 19.5 | Während 19.4 läuft: App über das X schließen, Task-Manager öffnen | Nach wenigen Sekunden kein „python.exe“ von der App mehr | ✅ | | 0.82.1 |

## 20. Neu in 0.83.0: KI-Instrumente im Plugin-Look

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 20.1 | KI-Instrumente öffnen | Geräte mit farbigem Streifen, große Drehknöpfe mit Leuchtring und Wert in der Mitte, LED-Tasten, dunkle Anzeigen; keine Emojis, kein „Schulklassen“-Look | ✅ | Viel besser; so lassen | 0.83.0 |
| 20.2 | Schlagzeuger: Stil wechseln, Intensität drehen | Das Schritt-Raster ändert sich sofort | ✅ | Ton verzerrt → 0.83.2 | 0.83.0 |
| 20.3 | Bassist / Gitarrist: Stil wechseln | Die Mini-Notenansicht ändert sich | ✅ | Ton verzerrt → 0.83.2 | 0.83.0 |
| 20.4 | Song-Generator: Genre wechseln, Tempo-Knopf drehen, ERSTELLEN | Melodie-Vorschau und Akkorde ändern sich; Song im Studio | ⚠️ | Wegen Verzerrung nicht testbar → 0.83.2 | 0.83.0 |
| 20.5 | Orchester: Instrument in der Liste wählen, RENDERN | Der Pegel-Balken zeigt den Fortschritt | ✅ | Erstellt eine Violinen-Spur | 0.83.0 |

## 21. Neu in 0.83.1: Grafikkarte in der Statusleiste

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 21.1 | App starten, ca. 10 Sekunden warten, unten in die Statusleiste schauen | „AMD Radeon R9 200 Series · CPU“ statt „none · CPU“ (Laptop: Intel-Grafik) | ✅ | | 0.83.1 |
| 21.2 | Einstellungen → KI-Engines | Oben steht „GPU: amd“ statt „GPU: none“ | ✅ | | 0.83.1 |

## 22. Neu in 0.83.2: kein verzerrter Ton mehr

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 22.1 | Song-Generator: Afro House → Song im Studio erstellen, abspielen | Klingt sauber, kein Knistern, keine Verzerrung | ✅ | | 0.83.2 |
| 22.2 | Während der Song spielt: die Violinen-Spur aus 19.4 mit abspielen | Auch die Violine klingt sauber | ⚠️ | Neuer Song landete am Projektende (außer Sicht, Spuren wirkten leer) → beginnt jetzt bei Takt 1 | 0.83.2 |
| 22.3 | Mitten im Song auf Stopp, an eine andere Stelle springen, wieder abspielen | Spielt sofort an der neuen Stelle, keine hängenden Töne | ✅ | | 0.83.2 |
| 22.4 | Loop über 4 Takte setzen, ein paar Durchgänge laufen lassen | Jeder Durchgang klingt gleich, keine Lücken | ❓ | Wie setzt man einen Loop? | 0.83.2 |
| 22.5 | Song exportieren (WAV) | Geht in etwa einer halben Minute, die Datei klingt sauber | ✅ | | 0.83.2 |
| 22.6 | 20.2–20.4 nochmal anhören | Band und Song-Generator klingen sauber | ⚠️ | Klingt langweilig, wie 90er Synth-Pop: Klänge müssen viel besser werden | 0.83.2 |

## 23. Neu in 0.84.0: Klang-Paket (echte Instrumente)

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 23.1 | KI-Instrumente öffnen: oben „Klang-Paket: echte Instrumente“ → **Installieren (28 MB)** | Fortschrittsbalken, danach verschwindet die Karte | ✅ | | 0.84.0 |
| 23.2 | Song-Generator: **Funk** → Erstellen, im Studio abspielen | Startet bei Takt 1; Clavinet, Slap-Bass, Bläser und echtes Schlagzeug, kein Knistern | ✅ | | 0.84.0 |
| 23.3 | Dasselbe mit **Jazz**, **Ballade**, **Afro House** | Jedes Genre hat eigene Instrumente und klingt nicht mehr nach 90er-Synth | ✅ | | 0.84.0 |
| 23.4 | Eine Spur → **CH** → Instrument: unter „Klang-Paket: Orchester“ **Violine** wählen | Die Spur spielt Violine | ✅ | | 0.84.0 |
| 23.5 | Im Piano Roll Noten anklicken / mit MIDI-Keyboard spielen | Man hört das gewählte echte Instrument | ✅ | Mit Launchpad und Tastatur | 0.84.0 |
| 23.6 | Song exportieren (WAV) | Der Export klingt wie im Studio | ✅ | | 0.84.0 |
| 23.7 | Einstellungen → Audio → Klang-Paket | „Installiert“ mit **Entfernen**; nach Entfernen spielt wieder der Synthesizer | ✅ | | 0.84.0 |
| 23.8 | Song-Generator: alle fünf Spuren-Tasten aus | Kein Absturz, „Erstellen“ ist gesperrt | ✅ | Die Tasten wählen nur, welche Spuren erstellt werden | 0.84.0 |

## 24. Neu in 0.85.0: Mixer im Konsolen-Look

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 24.1 | Mixer öffnen (Song aus dem Song-Generator) | Dunkelblaugraue Kanalzüge wie dein Vorbild: Fader mit weißer Kappe und dB-Skala, zwei orange LED-Anzeigen, M/S-Tasten, Werte unten, Pan-Knopf | ⚠️ | Einen Tick zu breit → 0.85.1 schmaler | 0.85.0 |
| 24.2 | Abspielen | Die LEDs leuchten mit (orange, oben gelb/rot), unten steht der Spitzenwert in dB | ✅ | | 0.85.0 |
| 24.3 | Fader ziehen, mit Shift fein ziehen, Mausrad, Doppelklick | Lautstärke ändert sich; Doppelklick = 0 dB | ✅ | | 0.85.0 |
| 24.4 | Pan-Knopf ziehen, Doppelklick | Links/rechts, Doppelklick = Mitte | ❌ | Keine Veränderung → 0.85.1: Knopf dreht auch beim Ziehen nach links/rechts | 0.85.0 |
| 24.5 | Trennlinie zwischen Studio und Mixer verschieben | Die Fader werden länger/kürzer, nichts wird abgeschnitten | ✅ | Perfekt | 0.85.0 |

## 25. Neu in 0.85.1: Mixer schmaler, Pan seitlich

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 25.1 | Mixer öffnen | Die Kanalzüge sind etwas schmaler | ✅ | | 0.85.1 |
| 25.2 | Song abspielen, am Pan-Knopf einer Spur nach links und rechts ziehen | Der Knopf dreht sich, unten steht L.. / R.., die Spur wandert hörbar nach links / rechts | ✅ | | 0.85.1 |

## 26. Neu in 0.86.0: Russisch, lesbare Spurnamen, Clips nicht mehr über der Spur-Leiste

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 26.1 | Einstellungen → Allgemein → Sprache: **Русский** | Die ganze App ist russisch (Menü, Studio, Einstellungen, KI-Instrumente, Mixer) | ✅ | | 0.86.0 |
| 26.2 | Wieder **Deutsch** wählen | Alles wieder deutsch | ✅ | | 0.86.0 |
| 26.3 | Song-Generator: Afro House → Studio | Die Namen „Melodie (Afro House, Am)“ usw. sind ganz lesbar; M S FX KA A × stehen in der Zeile darunter | ✅ | | 0.86.0 |
| 26.4 | Im Studio nach rechts scrollen, einen MIDI- oder Audio-Clip anklicken | Der Clip beginnt rechts von der Spur-Leiste, nichts scheint durch die Leiste | ✅ | | 0.86.0 |
| 26.5 | KA (Kanal) einer Spur öffnen, Pan nach links und rechts ziehen | Der Regler bewegt sich, die Spur wandert hörbar; hat die Spur eine Pan-Automation, steht ein gelber Hinweis da | ✅ | | 0.86.0 |

## 27. Neu in 0.90.0: MIDI-Effekte (Arpeggiator, Sequencer)

Vorher: in Einstellungen → Plugins → Kostenlose Plugins → MIDI einen MIDI-Effekt installieren, z. B. **Stochas** (Installieren-Knopf) oder **BlueArp** (Download-Seite), dann **Nach Plugins suchen**.

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 27.1 | Neue MIDI-Spur → **KA** → Instrument: **Surge XT** oder **Dexed** | Das Instrument spielt die Noten | ✅ | | 0.90.0 |
| 27.2 | Darunter **MIDI-Effekte → + MIDI-Effekt…** → BlueArp (oder Stochas) | Das Plugin-Fenster öffnet sich; es steht in der Liste mit ⏻ ▲ ▼ × | ✅ | Geht mit Dexed als Instrument und BlueArp/Stochas als MIDI-Effekt | 0.90.0 |
| 27.3 | Einen Akkord (3 Noten, 4 Takte) in die Spur schreiben, abspielen | Der Arpeggiator spielt die Akkordtöne nacheinander, im Takt des Songs | ✅ | | 0.90.0 |
| 27.4 | Tempo oben ändern (z. B. 90 → 140), wieder abspielen | Der Arpeggiator folgt dem neuen Tempo | ✅ | | 0.90.0 |
| 27.5 | Im Piano Roll Noten anklicken / am MIDI-Keyboard spielen | Man hört die Noten durch den MIDI-Effekt | ✅ | | 0.90.0 |
| 27.6 | ⏻ beim MIDI-Effekt aus | Das Instrument spielt die Noten wieder direkt | ✅ | | 0.90.0 |
| 27.7 | Song exportieren (WAV) | Im Export ist der Arpeggiator zu hören | ✅ | | 0.90.0 |
| 27.8 | Projekt speichern, App schließen, Projekt öffnen | Der MIDI-Effekt ist mit seinen Einstellungen wieder da | ✅ | | 0.90.0 |
| 27.9 | 15 oder mehr Spuren, Mixer öffnen; Mausrad über den Kanälen drehen | Die Kanäle scrollen nach rechts / links (unten eine sichtbare Leiste), MASTER bleibt rechts stehen | ✅ | | 0.90.0 |

## 28. Neu in 0.90.1: Anzeige der MIDI-Effekte

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 28.1 | Spur mit Dexed/Surge + BlueArp: lange Akkordnoten schreiben, **abspielen**, KA offen lassen | Unter den MIDI-Effekten steht „MIDI: X Ereignisse in die Effekte → Y ans Instrument · Song läuft bei … BPM“. Bitte X und Y notieren | ✅ | Geht mit Dexed als Instrument und BlueArp/Stochas als MIDI-Effekt | 0.90.1 |
| 28.2 | Dasselbe mit Stochas: im Stochas-Fenster ein paar Felder im Raster anklicken (das Muster ist am Anfang leer), abspielen | Stochas spielt sein Muster; Y wird größer | ✅ | Geht mit Dexed als Instrument und BlueArp/Stochas als MIDI-Effekt | 0.90.1 |

## 29. Neu in 0.91.0: MCP-Werkzeuge für das offene Projekt

Nur in einer Claude-Sitzung **auf diesem PC** (Claude-Desktop-App → Code → Ordner `ai-music-studio`). Einmal einrichten: `claude mcp add --transport http --scope user ai-music-studio http://127.0.0.1:38765/mcp`. AI Music Studio muss laufen.

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 29.1 | Claude fragen: „Welche Plugins hat AI Music Studio gefunden?“ | Claude listet Dexed, Surge XT, BlueArp, Stochas … | | | 0.91.0 |
| 29.2 | „Mach eine MIDI-Spur mit Dexed, setz BlueArp davor und schreib einen A-Moll-Akkord über 4 Takte.“ | Die Spur erscheint im Studio mit Dexed und BlueArp, der Akkord liegt im Clip; Abspielen klingt arpeggiert | | | 0.91.0 |
| 29.3 | „Stell das Tempo auf 100 und spiel ab.“ / „Stopp.“ | Tempo 100, die App spielt / stoppt | | | 0.91.0 |
| 29.4 | Spur → KA: als Instrument BlueArp wählen | Gelber Hinweis: MIDI-Plugin, kein Ton | | | 0.91.0 |

## 30. Neu in 0.92.0: mehr Klang-Pakete

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 30.1 | Einstellungen → Audio → Klang-Pakete | 4 Pakete mit Größe; GeneralUser ist schon installiert (grüner Punkt) | ✅ | | 0.92.0 |
| 30.2 | **Salamander Grand Piano** installieren | Fortschritt, dann grüner Punkt | ✅ | | 0.92.0 |
| 30.3 | **MuseScore General** und **VSCO-2 Orchestra** installieren (Orchester: ca. 330 MB, dauert etwas) | Beide grün | ✅ | | 0.92.0 |
| 30.4 | Song-Generator: **Ballade** → Studio, abspielen | Flügel und Streicher klingen echt (Salamander, VSCO) | ✅ | | 0.92.0 |
| 30.5 | Spur → KA → Instrument-Liste | Hinter den Instrumenten steht, welches Paket spielt (z. B. „Flügel · Salamander“, „Streicher · VSCO-2“) | ✅ | | 0.92.0 |
| 30.6 | Ein Paket entfernen | Das nächste installierte Paket spielt dieses Instrument | ✅ | | 0.92.0 |

## 31. Neu in 0.93.0: alles im Studio per MCP

In einer Claude-Sitzung mit MCP-Verbindung zur App (oder im KI-Chat der App) eingeben:

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 31.1 | „Leg ein neues Projekt an und schreib einen Funk-Song in E-Moll mit 104 BPM.“ | Neues Projekt, 5 MIDI-Spuren mit Markern (Intro, Verse …), Tempo 104 | ✅ | wie 32.1 | 0.93.0 |
| 31.2 | „Setz einen Kompressor auf den Bass und einen Hall-Return, schick die Melodie mit 30 % hin.“ | Bass: Kompressor im FX-Bereich; Return „Hall“; Send der Melodie 0.3 | ✅ |  | 0.93.0 |
| 31.3 | „Lass die Melodie von Takt 1 bis 9 lauter werden.“ | Volume-Automation auf der Melodie-Spur, Linie steigt | ⏸ | Claude Code hat den Aufruf blockiert (Berechtigung), nicht die App; in 0.93.3 Berechtigungsregel im Wiki | 0.93.0 |
| 31.4 | „Transponiere die Melodie eine Oktave runter und quantisiere sie auf Achtel.“ | Noten im Piano Roll eine Oktave tiefer, auf dem Raster | ✅ |  | 0.93.0 |
| 31.5 | „Spiel die Bass-Spur mit Dexed und öffne sein Fenster.“ | Dexed als Instrument, Plugin-Fenster geht auf | ✅ |  | 0.93.0 |
| 31.6 | „Speichere das Projekt als Funk.ams in Musik und exportiere es als MP3 daneben.“ | Beide Dateien liegen im Ordner, MP3 klingt wie das Projekt | ❌ | Export lief ins Zeitlimit; behoben in 0.93.3 (Test 34.1) | 0.93.0 |
| 31.7 | KI-Chat der App: „Mach einen Schlagzeuger im Rock-Stil für 8 Takte.“ | Neue Spur „Drummer (Rock)“ im Studio | ❌ | KI-Chat startete die KI-Aufnahme; behoben in 0.93.3 (Test 34.2) | 0.93.0 |
| 31.8 | Song-Generator: Ballade, Tonart A-Moll | Akkorde klingen nach Moll (Am, C, Dm, E), nicht nach A-Dur | | | 0.93.0 |

## 32. Neu in 0.93.1: Fortschritt und richtige Werkzeugwahl

Nach dem Update: Claude-Sitzung neu starten (oder `/mcp` → neu verbinden), damit sie die neue Werkzeugliste lädt.

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 32.1 | Claude: „Leg ein neues Projekt an und schreib einen Funk-Song in E-Moll mit 104 BPM.“ | Neues Projekt, nach wenigen Sekunden 5 MIDI-Spuren im Studio (kein KI-Audio-Job) | ✅ | | 0.93.1 |
| 32.2 | Claude: „Lass die Musik-KI einen kurzen Song mit Gesang aufnehmen (30 s).“ | Claude sagt, dass es dauert; unten in der Statusleiste erscheint „Generating music … %“ | ✅ | | 0.93.1 |
| 32.3 | Auf die Anzeige in der Statusleiste klicken | Seite „Create music“ mit Fortschritt; ✕ bricht ab | ✅ | | 0.93.1 |

## 33. Neu in 0.93.2: Eingabefelder nehmen wieder Text an

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 33.1 | Musik erstellen: in **Stil** klicken und tippen | Der Text erscheint | ✅ | | 0.93.2 |
| 33.2 | Studio: ein VST-Plugin-Fenster öffnen, wieder schließen, dann Musik erstellen → Stil tippen | Der Text erscheint | ✅ | | 0.93.2 |
| 33.3 | Datei → Öffnen bei ungespeicherten Änderungen (Rückfrage erscheint) → Abbrechen, dann in ein Textfeld tippen | Der Text erscheint | ✅ | | 0.93.2 |

## 34. Neu in 0.93.3: Export im Hintergrund, KI-Chat macht MIDI

Claude-Sitzung nach dem Update neu starten.

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 34.1 | Funk.ams öffnen lassen, dann Claude: „Exportiere das Projekt als MP3 in meinen Musik-Ordner.“ | Claude sagt, der Export läuft, fragt nach und meldet dann die fertige Datei; Funk.mp3 liegt im Ordner | | | 0.93.3 |
| 34.2 | KI-Chat der App: „Mach einen Schlagzeuger im Rock-Stil für 8 Takte.“ | Nach Sekunden neue Spur „Drummer (Rock)“ im Studio, keine KI-Aufnahme | | | 0.93.3 |

## 35. Neu in 0.94.0: Audio → MIDI für ganze Songs

Voraussetzung: Einstellungen → KI-Engines → „Audio → MIDI (basic-pitch)“ und „Demucs“ installiert.

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 35.1 | Bibliothek: bei einem KI-Song **→ MIDI** | Seite „Audio → MIDI“ öffnet sich mit dem Song | ✅ | | 0.94.0 |
| 35.2 | **In MIDI umwandeln** (Instrumente trennen an) | Fortschritt: Trennen, Tempo/Tonart, dann jedes Instrument; danach Tempo, Tonart, Akkorde und pro Instrument Noten, Sicherheit, Vorschau | ✅ | in 0.94.1 (in 0.94.0 hing die Anzeige bei 60 %) | 0.94.0 |
| 35.3 | Bei einer Spur ▶ drücken | Der getrennte Stem spielt | ✅ | | 0.94.0 |
| 35.4 | Instrumente wählen (z. B. Bass → Slap-Bass), **… Spuren ins Studio** | Im Studio: Original (stumm) + MIDI-Spuren, Tempo übernommen | ✅ | | 0.94.0 |
| 35.5 | Studio: abspielen, Original kurz einschalten | MIDI-Spuren laufen im Takt mit dem Original; Schlagzeug, Bass und Melodie erkennbar | ✅ | | 0.94.0 |
| 35.6 | Stem Splitter: Song trennen, **Alle Stems → MIDI** | Seite öffnet sich mit den Stems, Umwandeln geht ohne erneutes Trennen | ✅ | | 0.94.0 |
| 35.7 | Claude: „Wandle den Song … in MIDI um.“ | Claude startet app_audio_to_midi, fragt nach, meldet Spuren, Tempo, Tonart | ✅ | | 0.94.0 |
| 35.8 | Wie klingt das Ergebnis bei deinen eigenen KI-Songs? Was fehlt, was ist falsch? | (Rückmeldung für die nächste Verbesserung) | | | 0.94.0 |

## 36. Neu in 0.94.1: Audio → MIDI bleibt nicht mehr hängen

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 36.1 | Links im Menü: Symbole ansehen | Piano Roll 🎹, Audio → MIDI ♪ | ✅ | | 0.94.1 |
| 36.2 | Bibliothek → **→ MIDI** → **In MIDI umwandeln** | Text mit Sekunden zählt hoch, Prozent steigen bis zum Ergebnis (Trennen: einige Minuten) | ✅ | | 0.94.1 |
| 36.3 | Während es läuft: auf Studio wechseln und zurück | Fortschritt läuft weiter, Ergebnis erscheint | ✅ | | 0.94.1 |
| 36.4 | Falls es wieder stehen bleibt: Feedback → Log kopieren | Im Log stehen Zeilen „[audio-to-midi] …“ mit jedem Schritt: bitte schicken | | | 0.94.1 |

## 37. Neu in 0.95.0: Vocal Editor (Melodie wird gesungen)

Vorbereitung: eine DiffSinger-Stimme im OpenUtau-Format herunterladen, z. B. **Nishiren** (github.com/Gardanana/Nishiren-AI-Diffsinger → Releases; Bedingungen lesen). Englisch, Deutsch und Spanisch gehen damit.

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 37.1 | Links **Vocal Editor** öffnen | Seite mit Sänger, Melodie, Text, Klang | | | 0.95.0 |
| 37.2 | **Stimme importieren…** → die heruntergeladene .zip | Stimme erscheint in der Liste, mit Sprachen und Modellen | | | 0.95.0 |
| 37.3 | Falls „braucht den Vocoder“: **Vocoder installieren** | Download läuft, danach verschwindet der Hinweis | | | 0.95.0 |
| 37.4 | Im Piano Roll eine kurze Melodie (8–16 Noten) schreiben, zurück zum Vocal Editor | Unter „Noten und Silben“ stehen die Noten | | | 0.95.0 |
| 37.5 | Sprache **Englisch**, Text „Hello world, tonight we sing“, **Text auf die Noten verteilen** | Wörter auf den Noten, „+“ für zweite Silben; im Piano Roll sichtbar | | | 0.95.0 |
| 37.6 | **Singen** | Nach Sekunden neue Spur „Gesang – …“ im Studio; singt genau die Melodie im Takt | | | 0.95.0 |
| 37.7 | Dasselbe auf **Deutsch** und **Spanisch** | Aussprache verständlich | | | 0.95.0 |
| 37.8 | Eine Silbe von Hand ändern, nochmal singen | Die neue Silbe wird gesungen | | | 0.95.0 |
| 37.9 | **KI-Sänger (ACE-Step)**, Text schreiben, Singen | Fortschritt (einige Minuten), dann Gesangs-Spur ab der ersten Note | | | 0.95.0 |

## 38. Neu in 0.95.1: eigener Gesang → MIDI-Melodie

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 38.1 | Studio: Audio-Spur, eine kurze Melodie einsingen (z. B. auf „la“), Clip anklicken | Clip ist gewählt | | | 0.95.1 |
| 38.2 | Vocal Editor → **Mein Gesang (Studio-Clip) → MIDI** | Nach Sekunden neue Spur „Meine Melodie (MIDI)“ ab der Stelle des Clips | | | 0.95.1 |
| 38.3 | Im Piano Roll ansehen / abspielen | Die Noten folgen deinem Gesang (einzelne Noten nachbessern) | | | 0.95.1 |

## 39. Neu in 0.96.0: eingebaute Stimmen, Stile und Rap

Vorbereitung: eine MIDI-Spur mit einer kurzen Melodie (8–16 Noten), Text „Hello world, tonight we sing“ mit **Text auf die Noten verteilen** daraufgelegt.

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 39.1 | Vocal Editor → **Eingebaute Stimmen** → **Sänger installieren** | Fortschritt; nach einigen Minuten verschwindet der Hinweis | | | 0.96.0 |
| 39.2 | Stimmen ansehen: **Alle / Frauen / Männer**, Gruppen Klar / Mit Vibrato / Kraftvoll | 39 Stimmen, nach Gruppe sortiert | | | 0.96.0 |
| 39.3 | Eine Stimme wählen, **… anhören** | Kurze Hörprobe der Stimme | | | 0.96.0 |
| 39.4 | Stil **Pop**, **Singen** | Fortschritt mit Restzeit; neue Spur „Gesang – Sängerin … (Pop)“ mit Effekten (Filter, Kompressor, EQ, Delay, Hall) | | | 0.96.0 |
| 39.5 | Dieselbe Stimme mit **Rock**, **Ballade**, **Soul** | Hörbar anders: Rock hart und angezerrt, Ballade mit viel Vibrato und Hall, Soul mit Verzierungen | | | 0.96.0 |
| 39.6 | Haken **Effekte des Stils** aus, Singen | Neue Spur ohne Effekte | | | 0.96.0 |
| 39.7 | Stil **Rap** (eine Männerstimme), Singen | KI-Sänger rappt den Text im Tempo des Songs (einige Minuten), neue Spur „Gesang – Rap“ ab der ersten Note | | | 0.96.0 |
| 39.8 | Allgemein: Klingen die Stile typisch genug? | Eindruck notieren | | | 0.96.0 |


## 40. Neu in 0.96.1: Sänger-Installation mit Fortschritt

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 40.1 | Vocal Editor → Eingebaute Stimmen → **Sänger installieren** | Schritte 1/4 bis 4/4 mit steigendem Prozentwert; das KI-Backend bleibt online | | | 0.96.1 |
| 40.2 | Am Ende | Hinweis verschwindet, 39 Stimmen sichtbar; danach 39.2 bis 39.8 testen | | | 0.96.1 |

## 41. Neu in 0.96.2: Namen und Hörproben der Stimmen

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 41.1 | Vocal Editor → Eingebaute Stimmen | Stimmen mit Namen (Anna, Bella … Adam, Ben …) | | | 0.96.2 |
| 41.2 | Auf eine Stimme klicken | Sofort eine Hörprobe (etwa 16 s), ■ am Namen | | | 0.96.2 |
| 41.3 | Nochmal klicken / eine andere Stimme klicken | Stoppt / die andere spielt sofort | | | 0.96.2 |
| 41.4 | Neue Melodie ohne Silben, Text ins Feld schreiben | Nach einem Moment stehen die Silben unter „Noten und Silben“; einzelne Silbe ändern geht | | | 0.96.2 |
| 41.5 | Melodie ohne Silben, Text geschrieben, gleich **Singen** | Singt ohne Meldung „Verteile zuerst den Text“ | | | 0.96.2 |
| 41.6 | Bibliothek: Suche „Nur Name“ / „Nur Tags“, Tags in der Tag-Leiste anklicken | Treffer passen, Anzahl wird gezeigt | | | 0.96.2 |
| 41.7 | KI-Instrumente: auf ein Instrument klicken | Sofort kurze Melodie, ■ am Namen; nochmal klicken stoppt | | | 0.96.2 |
| 41.8 | Studio: zwei Audio-Spuren, ganz hineinzoomen (bis 16×), Clip ziehen | Rastet nur nahe einer Rasterlinie ein, dazwischen stufenlos; Wellenform scharf | | | 0.96.2 |
| 41.9 | 🧲 **Raster aus** (gelb), Clip anwählen, ← / → | Clip bewegt sich je Tastendruck um ein Pixel | | | 0.96.2 |
| 41.10 | App schließen, nach 10 s wieder starten (mehrmals) | Fenster öffnet jedes Mal; Task-Manager zeigt nach dem Schließen keine App mehr | | | 0.96.2 |
| 41.11 | Einstellungen → Plugins → **Plugins suchen** | Keine rote Meldung „null (reading 'name')“; gefundene VST erscheinen, auch im Studio | | | 0.96.2 |

## 42. Neu in 0.96.3: Werkzeuge im Studio, Vocal Editor beim Start

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 42.1 | Studio: oben rechts neben **Exportieren** der Kasten **Werkzeuge** | ↖ Zeiger, ✂ Schere, 🧲 Raster an/aus | | | 0.96.3 |
| 42.2 | ✂ wählen, auf einen Audio-Clip klicken | Clip wird an der Stelle geschnitten (im Raster); Mauszeiger ist ein Kreuz | | | 0.96.3 |
| 42.3 | Mit ✂ und **Alt** klicken | Schnitt genau an der Klickstelle | | | 0.96.3 |
| 42.4 | **Esc** | Zurück zum Zeiger ↖ | | | 0.96.3 |
| 42.5 | App neu starten, sofort den Vocal Editor öffnen | „Das KI-Backend startet …“, dann erscheinen die Stimmen; kein „Sänger installieren“ | | | 0.96.3 |
| 42.6 | Ohne Melodie in den Vocal Editor | Unter „Singen“ steht, warum es grau ist | | | 0.96.3 |
| 42.7 | Alle 39 Stimmen anklicken | Jede hat eine Hörprobe von etwa 16 s | | | 0.96.3 |

## 43. Neu in 0.96.4: Schere für Bereiche, Gesang → MIDI per Rechtsklick

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 43.1 | ✂ wählen, über einen Teil eines Audio-Clips ziehen, loslassen | Der Bereich ist ein eigener Clip und ausgewählt; der Zeiger ↖ ist wieder aktiv | | | 0.96.4 |
| 43.2 | ✂ über zwei Spuren hinweg ziehen | Auf beiden Spuren wird der Bereich herausgeschnitten | | | 0.96.4 |
| 43.3 | ✂ einmal klicken (ohne Ziehen) | Schnitt an der Stelle, danach wieder Zeiger | | | 0.96.4 |
| 43.4 | Rechtsklick auf eine Gesangsaufnahme → **Mein Gesang → MIDI-Melodie (Vocal Editor)** | Vocal Editor öffnet sich, nach Sekunden neue Spur „Meine Melodie (MIDI)“ | | | 0.96.4 |
| 43.5 | Stil **Rap**: die Rap-Beispiele anklicken | Jedes Beispiel spielt sofort | | | 0.96.4 |
| 43.6 | App schließen, gleich wieder per Doppelklick starten (Desktop und an die Taskleiste angeheftet), mehrmals | Ein Klick reicht, das Fenster erscheint jedes Mal | | | 0.96.4 |

## 44. Neu in 0.96.5: PyTorch / torchaudio passen zusammen

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 44.1 | Einstellungen → KI-Engines → „Stem separation (Demucs)“ ankreuzen → Ausgewählte installieren | Im Log steht am Ende „PyTorch check: …“ mit den Versionen | | | 0.96.5 |
| 44.2 | Stem Splitter: einen Song teilen | Stems kommen ohne Fehler | | | 0.96.5 |

## 45. Neu in 0.96.6: Schere deutlicher, ganzer Song beim Herauszoomen

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 45.1 | ✂ über einen Teil eines Audio-Clips ziehen | Beim Ziehen ein gelber Bereich über die ganze Spurhöhe, genau dort, wo geschnitten wird | | | 0.96.6 |
| 45.2 | Loslassen | Leiste „Herausgeschnitten … Löschen / Behalten“; **Löschen** entfernt genau den gelben Teil | | | 0.96.6 |
| 45.3 | Nochmal schneiden, dann **Entf** drücken | Der herausgeschnittene Teil wird gelöscht | | | 0.96.6 |
| 45.4 | Ganz herauszoomen (Regler ganz links) oder **⤢** | Der ganze Song ist zu sehen und ein paar Takte danach; Taktzahlen überlappen nicht | | | 0.96.6 |

## 46. Neu in 0.97.0: Album-Mastering

Vorbereitung: 3–4 Songs (WAV/MP3), am besten unterschiedlich laut (z. B. ein leiser, ein lauter).

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 46.1 | Mastering → oben **💿 Album** | Album-Ansicht mit Titel, Künstler, Ziel-Lautheit | | | 0.97.0 |
| 46.2 | **+ Songs hinzufügen…**, 3–4 Songs wählen, mit ▲ ▼ ordnen | Songs nummeriert 01, 02 …; Reihenfolge ändert sich | | | 0.97.0 |
| 46.3 | **Messen** | Je Song ein grauer (vorher) und ein farbiger Balken (nachher), Linie für das Ziel, LUFS und Länge | | | 0.97.0 |
| 46.4 | **Album angleichen** | Fortschritt; danach liegen alle Songs am Ziel (grün), ein leiser etwas darunter | | | 0.97.0 |
| 46.5 | Auf einen Songnamen klicken | Der Song öffnet sich einzeln mit seiner (angepassten) Kette | | | 0.97.0 |
| 46.6 | Pause auf 3 s, **▶ Übergang anhören** | Ende des Songs, 3 s Stille, Anfang des nächsten | | | 0.97.0 |
| 46.7 | **Album exportieren…**, Ordner wählen, „ganzes Album als eine Datei“ an | „01 - Titel“ usw. im Ordner, plus „… (ganzes Album)“; Tags mit Album und Tracknummer | | | 0.97.0 |

## 47. Neu in 0.97.1: Prompt und Text in der Bibliothek

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 47.1 | Bibliothek → bei einem erzeugten Song **📝 Prompt & Text** | Prompt (Stil) und Liedtext klappen auf, mit Modell, Seed, BPM | | | 0.97.1 |
| 47.2 | **Kopieren** beim Text, in einen Editor einfügen | Der ganze Text ist da | | | 0.97.1 |
| 47.3 | **In Create music wiederverwenden** | Create music öffnet sich, Prompt und Text sind eingetragen | | | 0.97.1 |

## 48. Neu in 0.97.2: Album anhören, Pause am Übergang

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 48.1 | Album: bei „↓ Pause“ zwischen zwei Songs 3 s wählen | Alle Übergänge zeigen 3 s | | | 0.97.2 |
| 48.2 | **▶ Übergang anhören** (auch bei langen Songs) | Startet nach wenigen Sekunden: Ende, 3 s Stille, Anfang des nächsten | | | 0.97.2 |
| 48.3 | **▶ Album anhören** | Song 1 spielt (mit seiner Kette), danach Pause, dann Song 2 …; am laufenden Song steht ♪ | | | 0.97.2 |
| 48.4 | Auf die Nummer eines Songs klicken (z. B. 03) | Album spielt ab diesem Song | | | 0.97.2 |
| 48.5 | **Messen** | Knopf ist bedienbar, Balken erscheinen; nach Wechsel zu „Ein Song“ und zurück sind sie noch da | | | 0.97.2 |

## 49. Neu in 0.97.3: Album-Player mit Zeitleiste

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 49.1 | Album: **▶ Album anhören** | Zeitleiste mit allen Songs und Pausen, weiße Abspiellinie läuft, Zeit läuft mit | | | 0.97.3 |
| 49.2 | In die Zeitleiste klicken (z. B. Mitte von Song 3) | Spielt sofort ab dort | | | 0.97.3 |
| 49.3 | Gelbes **⇄** zwischen zwei Songs klicken | Spielt ab 8 s vor dem Ende, durch die Pause in den nächsten Song | | | 0.97.3 |
| 49.4 | **⏮ / ⏭** | Springt zum vorherigen / nächsten Song | | | 0.97.3 |

## 50. Neu in 0.97.4: Stil-Vorschau je Stimme

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 50.1 | Vocal Editor → Eingebaute Stimmen → eine Stimme wählen | Unter den Stilen „{Name} in jedem Stil: ▶ Pop ▶ Rock ▶ Ballade ▶ Soul“ | | | 0.97.4 |
| 50.2 | Die vier nacheinander anklicken | Dieselbe Zeile, hörbar anders gesungen und mit anderem Klang | | | 0.97.4 |
| 50.3 | Mastering → **♪ Beispiel-Song** | Ein leiser, ungemasterter Song öffnet sich; Presets laden, Vorher / Nachher vergleichen | | | 0.97.4 |
| 50.4 | Album: neuer Player | Zeitlineal, Wellenform je Song, laufender Song farbig; Maus über eine Pause: „Übergang anhören“, Klick spielt ihn | | | 0.97.4 |
| 50.5 | Album-Player: ▶, dann gleich ■ | ▶ zeigt sofort einen drehenden Kreis und „Wird vorbereitet …“; ■ stoppt sofort; der Ton kommt nach wenigen Sekunden | | | 0.97.5 |
| 50.6 | App neu starten, Album öffnen, sofort ▶ | Ton nach wenigen Sekunden (nicht 20); Wellenformen erscheinen nach und nach, beim nächsten Öffnen sofort | | | 0.97.6 |

## 51. Neu in 0.97.7: Songs ins Album ziehen

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 51.1 | Album-Ansicht | Oben nur „Mastering · Ein Song / Album“, keine Song-Reiter mehr | | | 0.97.7 |
| 51.2 | Audiodateien aus dem Explorer auf die Album-Ansicht ziehen | „Loslassen, um die Songs zum Album hinzuzufügen“; danach am Ende der Liste | | | 0.97.7 |
| 51.3 | Einen Song an den ⋮⋮ fassen und an eine andere Stelle ziehen | Lila Linie zeigt die Stelle; Reihenfolge und Zeitleiste ändern sich | | | 0.97.7 |
| 51.4 | Unten „4 Songs · …“ | Zeigt die richtige Gesamtlänge (z. B. 24:53) | | | 0.97.7 |

## 52. Neu in 0.98.0: einfache Erstinstallation (Release Candidate)

Auf dem zweiten PC: den Installer 0.98.3 (oder neuer) von GitHub laden und von Hand ausführen (nicht über „Nach Updates suchen“). Ab 0.98.3 öffnet jede neue Installation, auch eine Installation über eine vorhandene Version und eine Installation „für alle Benutzer“, beim ersten Start den Einrichtungs-Assistenten, auch wenn noch alte KI-Engines auf dem PC sind. Ein Update in der App öffnet ihn nicht. Für einen ganz frischen Test vorher deinstallieren und bei der Frage „Auch die KI-Engines … entfernen?“ **Ja** wählen (der Deinstaller ab 0.98.1 fragt das).

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 52.1 | Installer ausführen, App starten | Statt Willkommensfenster: **Einrichtung** mit Schritten links (Dein Computer · Paket · Installation · Fertig) | ✅ | 0.98.3 | 0.98.0 |
| 52.2 | Schritt „Dein Computer“ | Grafikkarte, Prozessor, Arbeitsspeicher, freier Speicher und Python stimmen | ✅ | 0.98.3 | 0.98.0 |
| 52.3 | **Weiter** → Pakete | Drei Karten: Empfohlen (Bester Start), Alles, Nur Studio, je mit Größe | ✅ | 0.98.3 | 0.98.0 |
| 52.4 | **Empfohlen** → **Jetzt installieren** | Fortschritt in %, „Schritt x von y“, Zeit und Restzeit; bei fehlendem Python zuerst „Python (für die App)“ | ✅ | 0.98.3 | 0.98.0 |
| 52.5 | **Details anzeigen** | Das Log läuft mit | ✅ | 0.98.3 | 0.98.0 |
| 52.6 | Warten bis fertig | „Fertig“ mit Häkchen; danach unten „KI-Backend bereit“ | ✅ | 0.98.3 | 0.98.0 |
| 52.7 | Stem Splitter: einen Song teilen | Stems kommen (auf der NVIDIA-Karte schnell) | ✅ | 0.98.3 | 0.98.0 |
| 52.8 | Einstellungen → KI-Engines → **Einrichtungs-Assistent** | Der Assistent öffnet sich wieder | ✅ | 0.98.3 | 0.98.0 |
| 52.9 | Optional: Paket **Alles** | Musik-KI, Sänger, KI-Instrumente werden installiert (auch ohne Git) | ✅ | | 0.98.0 |
| 52.10 | Deinstallieren (Version 0.98.3 oder neuer; auch bei Installation „für alle Benutzer“) | Frage „Auch die KI-Engines … entfernen?“ (Englisch und Deutsch); „Ja“ entfernt sie, „Nein“ lässt sie | ✅ | 0.98.3 | 0.98.1 |

## 53. Neu in 0.98.4: Aufnahme im Studio (Feedback eines Users)

Mit Mikrofon oder Audio-Interface und MIDI-Keyboard.

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 53.1 | Studio: Audio-Spur, im Spurkopf den roten **●** klicken | Der Knopf wird rot gefüllt, die Spur bekommt einen roten Rahmen; nur eine Spur ist scharf | ✅ | „Permission denied by system“: Windows sperrt das Mikrofon; ab 0.98.6 öffnet die App die Windows-Einstellung | 0.98.4 |
| 53.2 | Eine andere Spur auswählen, Aufnahme (● oben oder Strg+R) | Aufgenommen wird auf der scharfen Spur, nicht auf der ausgewählten | ✅ | | 0.98.4 |
| 53.3 | Während der Aufnahme schauen | Auf der Spur wächst ein roter Clip „Aufnahme…“ mit der Wellenform des Eingangs | ✅ | | 0.98.4 |
| 53.4 | Neben dem Lautstärke-Regler **In 1** wählen (Mikro an Eingang 1), aufnehmen | Die Aufnahme ist mono und klingt in der Mitte, nicht nur links oder rechts | ✅ | | 0.98.4 |
| 53.5 | **In 2** (Mikro/Gitarre an Eingang 2) | Wie 53.4, mit Eingang 2 | ✅ | | 0.98.4 |
| 53.6 | **In 1+2** | Stereo wie bisher | ✅ | | 0.98.4 |
| 53.7 | MIDI-Spur scharf machen, mit dem MIDI-Keyboard aufnehmen (Puffer 256 oder 512) | Keine Aussetzer und kein Knacken beim Spielen; die Noten erscheinen im Clip | | User testet | 0.98.4 |
| 53.8 | MIDI-Aufnahme in einer Loop | Ab dem nächsten Durchlauf hört man die eben gespielten Noten | | User testet | 0.98.4 |
| 53.9 | Audio-Spur: die Eingangsliste neben dem Lautstärke-Regler öffnen | Oben „Settings → Audio (…)“, darunter jedes Eingangsgerät (Mikrofon, Line-In, Interface, USB) mit In 1+2 / In 1 / In 2; ein gewähltes Gerät hat einen farbigen Rahmen und gilt nur für diese Spur | ✅ | | 0.98.5 |
| 53.10 | Ein Gerät wählen, aufnehmen | Aufgenommen wird von diesem Gerät, auch wenn in Settings → Audio kein Eingang oder ein anderer gewählt ist | ✅ | | 0.98.5 |
| 53.11 | Windows: Datenschutz → Mikrofon → „Desktop-Apps Zugriff erlauben“ aus, dann aufnehmen | Meldung auf Deutsch, die Windows-Seite „Mikrofon“ öffnet sich; nach dem Einschalten klappt die Aufnahme | ✅ | | 0.98.6 |

## 54. Neu in 0.98.7: ältere NVIDIA-Karten (Feedback eines Users, GTX 980)

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 54.1 | Create: Musikmodell ACE-Step | Darunter die Auswahl **Genauigkeit**: automatisch / bf16 / fp32 | ✅ | | 0.98.7 |
| 54.2 | Auf deiner NVIDIA-Karte einen Song mit „automatisch“ erzeugen | Läuft wie bisher | | User testet (Owner hat keine NVIDIA-Karte) | 0.98.7 |
| 54.3 | Mit „fp32“ einen Song erzeugen | Läuft (braucht mehr Speicher, evtl. langsamer) | | User testet (Owner hat keine NVIDIA-Karte) | 0.98.7 |
| 54.4 | User mit GTX 980: einen Song erzeugen (Einfach und Studio) | Kein CUBLAS- oder „unable to find an engine“-Fehler mehr; der Song wird fertig | | User testet (Owner hat keine NVIDIA-Karte) | 0.98.7 |

## 55. Neu in 0.98.8: Sänger-Installation unter Windows (WinError 1314)

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 55.1 | PC mit schon installiertem Sänger: nach dem Update Vocal Editor öffnen | Der Sänger ist da, keine neue Installation nötig; Singen geht | ✅ | | 0.98.8 |
| 55.2 | Laptop, wo die Sänger-Installation mit „failed: singer“ endete: Einstellungen → KI-Engines → Sänger installieren | Läuft durch bis „models ready“; das 2,8-GB-Modell wird nicht nochmal geladen | ✅ | | 0.98.8 |
| 55.3 | Danach im Vocal Editor singen lassen | Die Stimme singt | ✅ | | 0.98.8 |

## 56. Neu in 0.98.9: Songs mit den Stimmen aus dem Vocal Editor

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 56.1 | Create (Studio-Modus), nicht instrumental | Eigene Auswahlliste **Sänger (Vocal Editor)** unter Männlich / Weiblich; ohne Installation: „Nicht installiert: Einstellungen → KI-Engines → Stimmumwandlung“ | ✅ | | 0.98.9 |
| 56.2 | Einstellungen → KI-Engines → **Stimmumwandlung** installieren | Läuft durch (Pakete, Seed-VC, Modelle etwa 2,4 GB); ist der Sänger nicht da, wird er zuerst installiert | ✅ | | 0.98.9 |
| 56.3 | Create neu öffnen, Liste aufklappen | „Keiner: das Musikmodell singt“, darunter Gruppen Frauen und Männer mit allen Stimmen | ✅ | | 0.98.9 |
| 56.4 | Eine Frau (z. B. Anna) wählen, Song mit Text erzeugen | Nach dem Rendern: „Anna sings: Separating the vocals … / Changing the voice …“; am Ende singt Anna, Text und Melodie wie vom Musikmodell | ✅ | | 0.98.9 |
| 56.5 | Einen Mann (z. B. Carlos) wählen, Song erzeugen | Das Musikmodell singt mit Männerstimme, danach klingt es nach Carlos (natürlich, nicht künstlich) | ✅ | | 0.98.9 |
| 56.6 | Instrumentaler Song mit gewählter Stimme | Kein Fehler: der Song bleibt instrumental | ✅ | | 0.98.9 |
| 56.7 | Setup-Assistent → Paket **Alles** | Zeigt „Songs, gesungen von den eingebauten Stimmen“, etwa 25 GB | ✅ | | 0.98.9 |

## 57. Neu in 0.99.0: Create im neuen Layout

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 57.1 | Create öffnen | Oben „Create“, Modell mit Statuspunkt, rechts Simple / Studio; links „Song“, rechts „Parameter“, unten „Takes“ und der Render-Balken mit dem großen Erstellen-Knopf | OK | | 0.99.0 |
| 57.2 | Text eingeben | Zeilennummern links, [Verse] / [Chorus] farbig; die Knöpfe unten fügen Abschnitte an der Cursorstelle ein | OK | | 0.99.0 |
| 57.3 | Mit Musik / Instrumental / A cappella umschalten | Instrumental blendet den Text aus; A cappella wie bisher | OK | | 0.99.0 |
| 57.4 | Parameter: Länge, Tempo, Tonart, Stimme, Sänger, Loop, Schritte, Takes, Seed | Alles kompakt rechts; „Erweitert ▾“ öffnet LoRA, Quelle/Referenz, Feineinstellungen, Ausgabe | OK | | 0.99.0 |
| 57.5 | Einen Song erzeugen | Oben in den Takes eine Zeile „Neuer Take“ mit Stufen, Prozent und Restzeit; unten der Fortschrittsbalken; der Knopf wird zu „Stopp“ | OK | KI-Text getestet; 95-s-Song in 16:25 min auf der CPU, klingt sehr gut | 0.99.0 |
| 57.6 | Fertigen Take anhören | Wellenform erscheint; Play / Pause; Klick in die Wellenform spielt ab dort; Name umbenennen geht | OK | | 0.99.0 |
| 57.7 | → Studio, Mastern, Stems, → MIDI, ⋯ | Funktionieren wie bisher (⋯ öffnet die Datei) | OK | | 0.99.0 |
| 57.8 | Simple-Modus | Nur Modell, Loop, Schritte; Text und Stil links bleiben | OK | | 0.99.0 |
| 57.9 | Alle Looks (Rack, Dunkel, Hell, Swiss, Konsole) | Sieht in jedem Look sauber aus | OK | | 0.99.0 |

## 58. Neu in 0.99.1: Loops als eigener Modus in Create

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 58.1 | Create: oben rechts **Einfach / Studio / ⟳ Loops** | Drei Modi; Loops ist sofort sichtbar | OK | | 0.99.1 |
| 58.2 | **⟳ Loops** wählen | Text steht auf Instrumental; rechts **Loop-Länge** 1/2/4/8/16 Takte, Tempo (120), Tonart, Takt, Schritte, Takes, Seed, Erweitert; der Knopf heißt „Loop erzeugen“ | OK | | 0.99.1 |
| 58.3 | Einen 4-Takt-Loop erzeugen und ins Studio legen, Strg+D | Genau 4 Takte, beginnt auf Schlag 1, wiederholt sich ohne Lücke | OK | 8-Takt-Loop in 8 min auf der CPU, Tempo stimmt, loopt sauber | 0.99.1 |
| 58.4 | Zurück zu **Studio** | Normale Songs (kein Loop mehr); Länge statt Loop-Länge | OK | | 0.99.1 |

## 59. Neu in 0.99.2: alle Sprachen vollständig

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 59.1 | Einstellungen → Allgemein → Sprache | Nur noch English, Deutsch, Français, Español, Italiano, Português, 中文, Русский (kein Japanisch, kein Koreanisch) | OK | | 0.99.2 |
| 59.2 | Sprache auf Español (oder Français) stellen, Create, Stem Splitter, Album, Vocal Editor, Setup-Assistent öffnen | Alles in der Sprache, kein Englisch mehr außer Namen und Einheiten | OK | | 0.99.2 |
| 59.3 | Zurück auf Deutsch | Alles wieder Deutsch | OK | | 0.99.2 |

## 60. Neu in 0.99.3: Quell- und Referenz-Track hineinziehen

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 60.1 | Create → Studio → Erweitert ▾: eine Audiodatei aus dem Explorer auf **Quell-Track** ziehen | Beim Darüberziehen ein gestrichelter Rahmen und „Hier ablegen“; danach steht der Dateiname im Feld | OK | | 0.99.3 |
| 60.2 | Das Gleiche bei **Klang-Referenz** | Wie 60.1 | OK | | 0.99.3 |
| 60.3 | Einen fertigen Take unten aus „Takes“ auf Quell-Track oder Klang-Referenz ziehen | Der Take wird übernommen (zum Covern oder als Referenz) | OK | | 0.99.3 |
| 60.4 | Eine Nicht-Audio-Datei (z. B. .txt) hineinziehen | Rote Meldung „Audiodateien hier ablegen …“, das Feld bleibt wie es war | OK | | 0.99.3 |
| 60.5 | Klick auf das Feld | Öffnet wie bisher den Dateidialog | OK | | 0.99.3 |

## 61. Neu in 0.99.4: Studio im neuen Layout

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 61.1 | Studio öffnen | Eine Werkzeugleiste in Gruppen: + Spur ▾, Audio importieren, ↖ ✂ 🧲, Raster/Quantisieren, ⟳ Loop, Punch-in/-out, ♩ Einzähler, + Marker, Tempo, Zoom − + ⤢, Master-FX, Exportieren, ⋯ | OK | | 0.99.4 |
| 61.2 | **+ Spur ▾**: Audiospur, MIDI-Spur, Return-Spur Hall / Delay | Jeweils die richtige Spur kommt dazu | OK | | 0.99.4 |
| 61.3 | **⋯** oben rechts: Kanal, Alle synchronisieren, Beat-Match | Kanal-Ansicht geht auf/zu; Sync und Beat-Match wie bisher | OK | | 0.99.4 |
| 61.4 | Spurkopf: ● M S klicken | ● rot = scharf, M orange = stumm, S blau = solo | OK | | 0.99.4 |
| 61.5 | Fader ziehen, Doppelklick | Wert in dB daneben; Doppelklick = −1,9 dB | OK | | 0.99.4 |
| 61.6 | Pan-Regler nach oben/unten ziehen, Doppelklick | Panorama ändert sich hörbar; Doppelklick = Mitte | OK | | 0.99.4 |
| 61.7 | **⋯** im Spurkopf | Menü mit Umbenennen, Effekte, Kanal, Automation, (Takes), Farbe, Löschen | OK | | 0.99.4 |
| 61.8 | Clips ansehen | Titelleiste in Spurfarbe, darunter Noten bzw. Wellenform | OK | | 0.99.4 |
| 61.9 | Audio-Clip, stark hineinzoomen (Strg + Mausrad, mehrmals +) | Die Wellenform bleibt fein wie im Mastering, bis zu einzelnen Schwingungen; keine Blöcke | OK | | 0.99.4 |
| 61.10 | Detailbereich unten: MIDI-Clip anklicken | Seit 0.99.7: die Piano-Roll (siehe 64); links Instrument, Ausgang, Farbe, Effekte | OK | | 0.99.4 |
| 61.11 | Detailbereich: Audio-Clip anklicken | Mitte Gain, Tempo, SYNC, MASTER, Fades, WARP und die Wellenform | OK | | 0.99.4 |
| 61.12 | Detailbereich rechts: + Effekt…, ein/aus, × | Effekt kommt dazu, lässt sich umgehen und löschen | OK | | 0.99.4 |
| 61.13 | ▾ im Detailbereich, dann ▴ Details | Klappt zu und wieder auf, bleibt nach Neustart so | OK | | 0.99.4 |
| 61.14 | Piano-Roll oder Mixer unten öffnen | Statt des Detailbereichs das gewohnte Fenster; Audio-Clip-Werkzeuge oben | OK | | 0.99.4 |
| 61.15 | Alle Looks | Sieht in Rack, Dunkel, Hell, Swiss, Konsole sauber aus | OK | | 0.99.4 |

## 62. Neu in 0.99.5: Wellenformen sofort da

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 62.1 | Projekt mit einem Song laden (oder App mit Song im Projekt starten), Studio öffnen, **nicht** Play drücken | Kurz „Audiodateien werden gelesen…“ im Clip, dann erscheint die Wellenform von selbst | OK | | 0.99.5 |

## 63. Neu in 0.99.6: Abspielposition zurückziehen, Tempo beim Abspielen

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 63.1 | Studio etwas nach rechts gescrollt, die lila Abspielposition nach links über den Rand ziehen (bis ins Menü) und halten | Die Ansicht scrollt mit nach links, die Position wandert zurück bis zum Anfang | OK | | 0.99.6 |
| 63.2 | Das Gleiche nach rechts über den Rand | Die Ansicht scrollt mit nach rechts | OK | | 0.99.6 |
| 63.3 | Beides während der Song läuft | Beim Loslassen spielt er an der neuen Stelle weiter | OK | | 0.99.6 |
| 63.4 | AUTO SYNC an, Song mit Audio läuft, oben BPM ändern (tippen + Enter, oder Mausrad) | Im Studio „Neues Tempo wird angepasst…“, danach läuft der Song im neuen Tempo weiter, ohne Stop/Play | OK | Dauer ohne NVIDIA notieren | 0.99.6 |

## 64. Neu in 0.99.7: Piano-Roll im Studio

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 64.1 | Studio, eine MIDI-Spur / einen MIDI-Clip anklicken | Unten erscheint die Piano-Roll des Clips; links Instrument, Ausgang, Farbe und Effekte | OK | | 0.99.7 |
| 64.2 | In dieser Piano-Roll Noten zeichnen, verschieben, löschen | Wirkt sofort, der Clip oben zeigt die Noten | OK | | 0.99.7 |
| 64.3 | ● Rec in der Piano-Roll unten | Aufnahme wie in der großen Piano-Roll | OK | | 0.99.7 |
| 64.4 | Den oberen Rand des Detailbereichs nach oben/unten ziehen, Doppelklick | Höhe ändert sich, bleibt nach Neustart; Doppelklick = normale Höhe | OK | | 0.99.7 |
| 64.5 | Eine Audiospur anklicken | Wieder Clip-Werkzeuge mit Wellenform und rechts die Effekte | OK | | 0.99.7 |

## 65. Neu in 0.99.8: Piano-Roll mit Tastatur unten

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 65.1 | Piano-Roll öffnen, oben rechts **🎹 Tasten unten** | Tastatur waagrecht unten wie ein Klavier, die Noten stehen darüber und laufen von oben auf die Tasten zu; Taktanfang unten | OK | | 0.99.8 |
| 65.2 | Mit Zeichnen klicken, eine Note oben am Rand länger ziehen, Noten verschieben (hoch/runter = Zeit, seitlich = Tonhöhe) | Wirkt wie in der normalen Ansicht | OK | | 0.99.8 |
| 65.3 | Auswählen: Rahmen ziehen; Löschen-Werkzeug | Rahmen wählt die Noten darin; Löschen entfernt Noten | OK | | 0.99.8 |
| 65.4 | Auf die Tasten unten klicken; ● Rec und auf den Tasten spielen | Man hört die Töne; bei der Aufnahme werden sie Noten | OK | | 0.99.8 |
| 65.5 | Abspielen | Die Abspiellinie läuft nach oben, gespielte Noten leuchten auf den Tasten | OK | | 0.99.8 |
| 65.6 | Zurück auf **Tasten links**, App neu starten | Normale Ansicht; die gewählte Ansicht bleibt nach Neustart | OK | | 0.99.8 |
| 65.7 | Studio: MIDI-Spur anklicken, unten in der Piano-Roll umschalten | Geht dort genauso | OK | | 0.99.8 |

## 66. Neu in 0.99.9: Vocal Editor im neuen Layout

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 66.1 | Vocal Editor öffnen | Oben Titel, Status „Sänger bereit“, rechts Melodie und Sänger; darunter das Display (z. B. ANNA · POP) und die Stil-Knöpfe | OK | | 0.99.9 |
| 66.2 | Stimmen als Kacheln, Filter Weiblich / Männlich und Klar / Mit Vibrato / Kraftvoll | Die Kacheln passen zum Filter | OK | | 0.99.9 |
| 66.3 | Eine Kachel anklicken, nochmal anklicken | Stimme gewählt, Hörprobe spielt (Pegel im Display bewegt sich), zweiter Klick stoppt | | Pegel lief dauernd (weil gleichzeitig gesungen wurde) → 0.99.10, Test 67.1 | 0.99.9 |
| 66.4 | Stil wechseln, „▶ … in jedem Stil“ | Display zeigt den Stil; die Hörprobe im Stil spielt | | | 0.99.9 |
| 66.5 | Text ins Textfeld schreiben | Nach einem Moment stehen die Silben auf den Notenblöcken | OK | | 0.99.9 |
| 66.6 | Eine Silbe direkt auf einem Notenblock ändern | Wird übernommen (auch in der Piano-Roll sichtbar) | | Note ließ sich nicht festhalten → 0.99.10, Test 67.2 | 0.99.9 |
| 66.7 | Singen | Fortschritt rechts, dann neue Gesangsspur im Studio | | | 0.99.9 |
| 66.8 | Sänger oben auf DiffSinger / KI-Sänger umstellen | Rechts neben dem Display die passenden Einstellungen; Singen geht | | Import grau, weil gleichzeitig gesungen wurde (so gewollt) | 0.99.9 |
| 66.9 | Mein Gesang → MIDI, Piano Roll ↗ | Wie bisher | OK | | 0.99.9 |
| 66.10 | Alle Looks | Sieht sauber aus | OK | | 0.99.9 |

## 67. Neu in 0.99.10: Vocal Editor – Noten ziehen, echter Pegel

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 67.1 | Eine Stimmen-Kachel anklicken (es wird gerade nicht gesungen) | Der Pegel im Display folgt dem Ton der Hörprobe (laut = hoch, Pausen = tief), stoppt mit der Hörprobe | OK | | 0.99.10 |
| 67.2 | Während gesungen wird | Im Display läuft ein ruhiges lila Licht hin und her (kein Pegel) | OK | OK – Stopp fehlte → 0.99.12 | 0.99.10 |
| 67.3 | Einen Notenblock festhalten und seitlich ziehen | Note wandert in der Zeit, im Raster; mit Alt frei | | | 0.99.10 |
| 67.4 | Einen Notenblock hoch / runter ziehen | Tonhöhe ändert sich, man hört die neue Note | OK | | 0.99.10 |
| 67.5 | Am rechten Rand eines Blocks ziehen | Note wird länger / kürzer | OK | | 0.99.10 |
| 67.6 | Einen Block nur anklicken, Silbe ändern, Enter | Silbe ist geändert (auch in der Piano-Roll) | OK | | 0.99.10 |
| 67.7 | DiffSinger: „Stimme importieren…“ wenn gerade **nicht** gesungen wird | Knopf ist bedienbar, Dateidialog öffnet sich | OK | | 0.99.10 |
| 67.8 | Singen drücken, gleich ins Studio wechseln, warten | Wenn fertig: neue Gesangsspur im Studio, oben im Studio die Meldung „Neue Gesangsspur …“; zurück im Vocal Editor sieht man den Fortschritt, solange es läuft | OK | | 0.99.10 |

## 68. Neu in 0.99.11: KI-Instrumente auf der Bühne, Klang-Paket „Band“, KI-Rendern

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 68.1 | KI-Instrumente öffnen | Bühne mit Komponist, Schlagzeuger, Bassist, Gitarrist, Orchester, KI-Solist; wer schon im Song ist, leuchtet | | | 0.99.11 |
| 68.2 | Einen Musiker anklicken | Unten links: wer er ist und was jeder Regler macht (ⓘ); Mitte sein Gerät; rechts die Knöpfe | | | 0.99.11 |
| 68.3 | Einstellungen → Audio → Klang-Pakete: **Band** installieren | Lädt etwa 47 MB, danach installiert | | | 0.99.11 |
| 68.4 | Schlagzeuger / Bassist / Gitarrist: **▶ Vorhören** | Die ersten 4 Takte sind zu hören (mit „Band“: echtes Schlagzeug, E-Bass, Gitarre); nochmal klicken stoppt | | kein Ton → 0.99.12 | 0.99.11 |
| 68.5 | **▶ Die ganze Band** | Alle drei zusammen | | Knopf nicht gesehen → 0.99.12 (Knöpfe oben) | 0.99.11 |
| 68.6 | **✦ 3 Ideen**, je ▶ anhören, **Nehmen** | Drei andere Spielweisen; Nehmen stellt das Gerät so ein | | nicht gesehen → 0.99.12 | 0.99.11 |
| 68.7 | **+ In den Song einfügen** | Neue MIDI-Spur im Studio, der Musiker leuchtet auf der Bühne | | nicht gesehen → 0.99.12 | 0.99.11 |
| 68.8 | **✦ Einfügen und KI-Rendern (echter Klang)** | Fortschritt unter den Knöpfen; am Ende neue Audiospur „… (AI)“, die MIDI-Spur ist stumm | | nichts im Studio → 0.99.12 | 0.99.11 |
| 68.9 | Komponist: ▶ Vorhören, ✦ 3 Ideen, Song im Studio anlegen | Refrain zu hören; Ideen anhören und nehmen; Song kommt ins Studio | | | 0.99.11 |
| 68.10 | Orchester: ▶ Vorhören, ✦ 3 Ideen, Auf neue Spur rendern | Hörprobe des Instruments; Ideen; Rendern wie bisher | | | 0.99.11 |
| 68.11 | KI-Solist: ▶ Noten anhören, ✦ 3 Ideen, Rendern | Noten der Spur zu hören; Ideen setzen das Textfeld; Rendern wie bisher | | | 0.99.11 |
| 68.12 | Zwischen Musikern wechseln | Einstellungen bleiben erhalten | | | 0.99.11 |

## 69. Neu in 0.99.12: Vorhören mit Ton, Knöpfe oben, Stopp im Vocal Editor

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 69.1 | KI-Instrumente, Schlagzeuger anklicken | Gleich unter der Bühne: links die Erklärung, rechts die Knöpfe Vorhören, Die ganze Band, 3 Ideen, In den Song einfügen, Einfügen und KI-Rendern; das Gerät darunter | OK | | 0.99.12 |
| 69.2 | Schlagzeuger / Bassist / Gitarrist: ▶ Vorhören | Man hört die ersten 4 Takte (mit dem Paket „Band“: echtes Schlagzeug, Bass, Gitarre) | OK | | 0.99.12 |
| 69.3 | ▶ Die ganze Band | Alle drei zusammen | OK | | 0.99.12 |
| 69.4 | ✦ 3 Ideen, ▶ anhören, Nehmen | Drei Spielweisen, Nehmen stellt das Gerät so ein | OK | | 0.99.12 |
| 69.5 | + In den Song einfügen | Neue MIDI-Spur im Studio | OK | | 0.99.12 |
| 69.6 | ✦ Einfügen und KI-Rendern | Fortschritt unter den Knöpfen, am Ende neue Audiospur „… (AI)“ | OK | Dauer notieren; Knopf grau = ACE-Step nicht installiert | 0.99.12 |
| 69.7 | Vocal Editor: Singen, dann ■ Stopp | Hört auf, Meldung „Gestoppt.“, keine neue Spur | OK | | 0.99.12 |
| 69.8 | KI-Solist: ▶ Noten anhören | Man hört die Noten der Spur | OK | | 0.99.12 |

## 70. Neu in 0.99.13: neuer Mixer mit Mix-Assistent

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 70.1 | Mixer öffnen (Projekt mit mehreren Spuren) | Eine eigene Seite: Karten für jede Spur, daneben der Master, rechts Lautheit, Mix-Assistent, Returns | OK | | 0.99.13 |
| 70.2 | Auf einer Karte: Fader ziehen, Pan drehen, M und S | Wie bisher, beim Abspielen sofort zu hören; Pegel läuft | OK | | 0.99.13 |
| 70.3 | Sends: den Regler „Hall A“ einer Spur aufdrehen | Der Hall dieser Spur wird lauter | OK | | 0.99.13 |
| 70.4 | **FX**-Knopf einer Spur | Öffnet die Effekte der Spur im Studio | OK | | 0.99.13 |
| 70.5 | Returns rechts: Pegel, M, **+ Hall**, **+ Delay**, × | Funktioniert; neuer Return erscheint auch bei den Karten als Send | OK | | 0.99.13 |
| 70.6 | **✦ Meinen Mix messen** (Song mit Gesang, Schlagzeug, Bass, Instrumenten) | Fortschritt „… wird gemessen“, danach LUFS-Anzeige und Vorschläge mit Begründung | OK | Dauer notieren | 0.99.13 |
| 70.7 | Bei einem Vorschlag **Machen** | Fader / Pan ändert sich wie beschrieben; Strg+Z nimmt es zurück | OK | | 0.99.13 |
| 70.8 | **✦ Ganzen Mix ausbalancieren** | Alle Vorschläge werden übernommen, die ⚠-Hinweise auf den Karten verschwinden | OK | | 0.99.13 |
| 70.9 | Abspielen vor und nach dem Ausbalancieren | Der Mix klingt ausgewogener (Gesang obenauf, Bass und Schlagzeug im Verhältnis) | OK | Eindruck notieren | 0.99.13 |
| 70.10 | Ziel-Lautheit umstellen | Die Marke auf dem Balken wandert | OK | | 0.99.13 |
| 70.11 | Alle Looks | Sieht sauber aus | OK | | 0.99.13 |

## 71. Neu in 0.99.14: neuer Stem-Splitter (Spuren unter dem Song)

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 71.1 | Stem-Trenner ohne Song öffnen | Große Ablagefläche mit kurzer Erklärung; Song hineinziehen oder anklicken | | | 0.99.14 |
| 71.2 | Song laden | Oben die Wellenform des Originals, Name und Länge in der Kopfzeile, Hinweis „✦ Empfohlen: Ausgewogen · 4 Stems“, darunter Modell und Stems | | | 0.99.14 |
| 71.3 | Anderen Song auf die Seite ziehen oder **Song wechseln** | Der neue Song ersetzt den alten, alte Ergebnisse verschwinden | | | 0.99.14 |
| 71.4 | **✂ Stems trennen** | Fortschrittsbalken mit Prozent, Text und Restzeit; **✕ Abbrechen** oben rechts bricht ab | | Dauer notieren | 0.99.14 |
| 71.5 | Nach dem Trennen | Unter dem Original eine Spur pro Stem mit Farbe, Name, M, S, Wellenform, Lautstärke, ▶ und ⋯ | | | 0.99.14 |
| 71.6 | **▶ Alles abspielen**, in eine Wellenform klicken / ziehen | Alle Stems laufen zusammen; die weiße Linie läuft durch alle Spuren; Klick springt | | | 0.99.14 |
| 71.7 | M, S und Lautstärke einer Spur | Hörbar wie bisher; stumme Spur wird blass | | | 0.99.14 |
| 71.8 | ▶ an einer Spur | Nur dieser Stem ist zu hören; nochmal drücken stoppt | | | 0.99.14 |
| 71.9 | ⋯ an einer Spur: → MIDI, → Studio, Mastering, Als Datei speichern | Jeder Punkt funktioniert wie vorher | | | 0.99.14 |
| 71.10 | Unten: Alle Stems ins Studio, Alle Stems → MIDI, Remix exportieren | Wie bisher | | | 0.99.14 |
| 71.11 | Name, Tags, **In der Bibliothek speichern**, **Stems exportieren…** | Wie bisher | | | 0.99.14 |
| 71.12 | Alle Looks | Sieht sauber aus | | | 0.99.14 |

## 72. Neu in 0.99.15: neues Audio → MIDI (Ziel zuerst, Ergebnis als Tabelle)

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 72.1 | Audio → MIDI ohne Song öffnen | Große Ablagefläche mit Erklärung, „Datei wählen…“ und „Gewählter Studio-Clip“; Song hineinziehen geht | | | 0.99.15 |
| 72.2 | Song laden | Frage „Was soll zu MIDI werden?“ mit 5 Karten: Ganzer Song (empfohlen), Melodie, Basslinie, Drum-Muster, Teile wählen | | | 0.99.15 |
| 72.3 | Karte anklicken | Sie wird hervorgehoben, der Knopf heißt „Umwandeln: …“; bei „Teile wählen“ erscheinen die Instrumente zum Ankreuzen | | | 0.99.15 |
| 72.4 | Umwandeln (ganzer Song) | Fortschrittsbalken mit Text und Prozent, „Abbrechen“ bricht ab | | Dauer notieren | 0.99.15 |
| 72.5 | Ergebnis | Tempo, Tonart, Länge, erster Takt, Akkorde; darunter eine Tabelle mit einer Zeile pro Teil (Noten, Vorschau, Instrument, Sicher, Anhören, Studio-Haken) | | | 0.99.15 |
| 72.6 | Nur „Melodie“, „Basslinie“, „Drum-Muster“ umwandeln | Es erscheint nur dieser Teil | | | 0.99.15 |
| 72.7 | ▶ / ■ in einer Zeile, Instrument wechseln, Haken entfernen | Hört den Stem; Instrument gilt im Studio; abgehakter Teil kommt nicht mit | | | 0.99.15 |
| 72.8 | Mehr Optionen (Tempo-Hinweis, „Zuerst in Instrumente trennen“) | Wie bisher | | | 0.99.15 |
| 72.9 | Ins Studio: Optionen und „… Spuren ins Studio übernehmen“ | Spuren, Tempo, Akkordspur, Marker wie bisher | | | 0.99.15 |
| 72.10 | Aus dem Stem-Trenner „Alle Stems → MIDI“ | Seite öffnet mit den Stems, Umwandeln geht | | | 0.99.15 |
| 72.11 | Song wechseln, ein neuer Song auf die Seite ziehen | Ersetzt den alten, altes Ergebnis weg | | | 0.99.15 |
| 72.12 | Alle Looks | Sieht sauber aus | | | 0.99.15 |

## 73. Neu in 1.0.1: ACE-Step speichern ohne TorchCodec, Create startet auf installiertem Modell

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 73.1 | Create: ACE-Step v1 (3.5B) wählen, einen kurzen Song erzeugen (NVIDIA, neue PyTorch-Version) | Der Song wird fertig und liegt in den Takes; kein Fehler „TorchCodec is required“ | | Braucht einen PC mit ACE-Step v1 (Nutzer aus Issue #171) | 1.0.1 |
| 73.2 | Nur ACE-Step 1.5 installiert (ohne v1): Create zum ersten Mal öffnen | Das Modell steht auf ACE-Step 1.5, nicht auf „Engine not installed“ | | | 1.0.1 |

## 74. Neu in 1.0.2: Problem auf GitHub melden, Absturz-Abfrage

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 74.1 | Unten rechts **Feedback**: Es gibt jetzt **Auf GitHub melden** (blau) neben **Bericht kopieren** | Beide Knöpfe da, Layout sauber | ✅ | | 1.0.2 |
| 74.2 | Etwas in das Textfeld schreiben, **Auf GitHub melden** | Der Browser öffnet „New issue“ von pierrecinema/ai-music-studio mit Titel = erste Zeile, Text mit Systemdaten, Engine-Status, Fehlerzeilen; grüner Hinweis in der App; **nichts** wird ohne „Submit“ gesendet | ✅ | | 1.0.2 |
| 74.3 | In GitHub **Strg+V** in das Textfeld (vorher leeren) | Der ganze Bericht ist da (Zwischenablage) | ✅ | | 1.0.2 |
| 74.4 | Im Bericht nach dem Windows-Benutzernamen suchen (`C:\Users\…`) | Überall `C:\Users\<user>`, kein echter Name | ✅ | | 1.0.2 |
| 74.5 | Ohne Text im Feld melden | Titel „Problem report (v1.0.2)“ | ✅ | | 1.0.2 |
| 74.6 | App im Task-Manager beenden (Task beenden), neu starten | Frage „Die App wurde beim letzten Mal unerwartet beendet“ mit **Bericht vorbereiten**, **Jetzt nicht**, „Nicht mehr fragen“ | ✅ | Nur installierte App | 1.0.2 |
| 74.7 | **Bericht vorbereiten** | Browser öffnet das vorbereitete Issue (Titel „Crash report (v1.0.2)“), Hinweis „GitHub ist geöffnet…“, **Schließen** | ✅ | | 1.0.2 |
| 74.8 | Normal beenden und neu starten | Keine Frage | ✅ | | 1.0.2 |
| 74.9 | Wieder abbrechen (74.6), **Nicht mehr fragen** anhaken, **Jetzt nicht**; noch einmal abbrechen und neu starten | Die Frage kommt nicht mehr | ✅ | | 1.0.2 |
| 74.10 | Update-Neustart (neue Version) | Danach keine Absturz-Frage | ✅ | | 1.0.2 |
| 74.11 | Alle Sprachen: Texte des Dialogs | Übersetzt | ✅ | | 1.0.2 |
| 74.12 | Report auf GitHub: Abschnitt „Errors of the app (last 7 days)“ | Nur Fehler der letzten 7 Tage; ältere werden als „(n older errors hidden)“ gezählt | ✅ | | 1.0.3 |
| 74.13 | Der Text im Browser (kompakt) | Kurz: System, Engines „installed / missing“, Fehler, die letzten 25 Zeilen des Backend-Logs ohne Fortschrittsbalken; **Strg+V** zeigt den vollen Bericht | ✅ | | 1.0.3 |

## 75. Neu in 1.0.4: AI Chat nicht mehr im linken Menü

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 75.1 | Linkes Menü ansehen (alle Looks, auch Swiss mit Leiste unten) | Kein Eintrag „AI Chat“ mehr; sonst alles wie vorher | ✅ | | 1.0.4 |
| 75.2 | Rechts das Panel „AI Assistant“ | Ist da und funktioniert (Frage stellen, Antwort) | ✅ | | 1.0.4 |
| 75.3 | Panel mit dem × schließen | Oben in der Leiste erscheint **✦ AI assistant** | ✅ | | 1.0.4 |
| 75.4 | **✦ AI assistant** drücken | Das Panel ist wieder da | ✅ | | 1.0.4 |
| 75.5 | App neu starten | Panel ist wieder offen (wie bisher) | ✅ | | 1.0.4 |

## 76. Neu in 1.0.5: Warnung bei zu wenig Speicherplatz vor der PyTorch-Installation

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 76.1 | Normale Installation / „Install selected“ mit genug freiem Platz (über 10 GB) | Wie bisher, kein Hinweis | ✅ | | 1.0.5 |
| 76.2 | PC mit wenig freiem Platz (unter 8 GB auf dem Laufwerk der App-Daten) und kaputtem oder fehlendem PyTorch: „Install selected“ (Demucs) | Das Log zeigt „Not enough free disk space for installing PyTorch: x GB free, about 8 GB needed …“; es wird nichts verändert; unten „Done, but these packages failed: torch“ | ✅ | Schwer zu testen; geht mit einer kleinen virtuellen Platte | 1.0.5 |
| 76.3 | Nach dem Platz schaffen (über 10 GB) noch einmal „Install selected“ | PyTorch wird installiert / repariert, Stem Splitter geht | ✅ | | 1.0.5 |


## 77. Neu in 1.0.6: Regler ohne Verzerren, Album-Fader, Takes mit Namen

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 77.1 | Mastering: Song laufen lassen, in der Kette (Equalizer, Compressor, Multiband, Stereo) an Reglern drehen, auch schnell | Kein kurzes Verzerren oder Knacken mehr beim Drehen | ✅ | Kopfhörer | 1.0.6 |
| 77.2 | Den „Louder“-Regler und den Master-Fader während des Abspielens ziehen | Die Lautstärke gleitet, kein Sprung, kein Knacken | ✅ | | 1.0.6 |
| 77.3 | Multiband / Stereo: Frequenzen und Breite ändern | Kein Knacken | ✅ | | 1.0.6 |
| 77.4 | Album: Songs hineinziehen, **Measure**, dann den Balken eines Songs nach rechts oder links ziehen | Der Balken folgt der Maus, nach dem Loslassen („Setting the level…“) steht die neue Lautstärke (LUFS) da; der Song hat ein neues „Louder“ auf seiner Seite | ✅ | | 1.0.6 |
| 77.5 | Album: Balken ziehen, ohne vorher zu messen | Nichts passiert (Hinweis „Not measured yet“) | ✅ | | 1.0.6 |
| 77.6 | Album: eine Zeile am Griff ⋮⋮ ziehen | Sortieren geht weiter wie bisher (der Balken stört nicht) | ✅ | | 1.0.6 |
| 77.7 | Create, Modus Studio: **Takes** | Drei Zähler mit den Namen **Songs**, **Versions**, **Queue** | ✅ | | 1.0.6 |
| 77.8 | Create, Modus Simple: **Takes** | **Songs** und **Versions** sind da (keine Queue); 2 × 2 erstellt vier Takes | ✅ | | 1.0.6 |
| 77.9 | Alle Sprachen: die Beschriftungen | Übersetzt | ✅ | | 1.0.6 |

## 78. Version 1.0.7: Source Track und Turbo-Steps

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 78.1 | Create, Studio, Advanced: **Source Track** eine WAV- oder FLAC-Datei geben, Create | Der Song wird erzeugt, kein Fehler „Failed to create AudioDecoder“ | ✅ | | 1.0.7 |
| 78.2 | Dasselbe mit einer MP3 oder M4A | Läuft ebenfalls | ✅ | | 1.0.7 |
| 78.3 | Create, Modell **ACE-Step 1.5 Turbo**: Zeile **Steps** | Regler ausgegraut, zeigt 8; Tooltip „The Turbo model always renders with 8 steps.“ | ✅ | | 1.0.7 |
| 78.4 | Modell auf **ACE-Step v1** stellen | Regler ist wieder bedienbar (Wert wie vorher) | ✅ | | 1.0.7 |
| 78.5 | **Takes**: Songs 2, Versions 2 | Hinweis „4 takes will be made: Songs × Versions × Queue.“ | ✅ | | 1.0.7 |
| 78.6 | Alle Sprachen: der neue Tooltip | Übersetzt | ✅ | | 1.0.7 |

## 79. Version 1.0.8: Bibliothek, Song in Create mit allen Einstellungen öffnen

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 79.1 | Create, Studio: Modell, Länge, Tempo, Tonart, Sprache, Stimme und eine LoRA einstellen, einen Song erstellen | Der Song erscheint in der Bibliothek | ✅ | | 1.0.8 |
| 79.2 | Bibliothek: bei dem Song **📝 Prompt & lyrics** aufklappen | Unten die Zeile **Settings** mit Modell, Tempo, Tonart, Sprache, LoRA | ✅ | | 1.0.8 |
| 79.3 | **Open in Create with all settings** | Create öffnet im Studio-Modus mit allen Einstellungen, Prompt, Lyrics und dem Seed des Songs (Seed **Fixed**); Songs/Versions/Queue = 1 | ✅ | | 1.0.8 |
| 79.4 | Eine Einstellung ändern (z. B. Tonart) und Create | Ein neuer Song mit der Änderung, sonst gleich | ✅ | | 1.0.8 |
| 79.5 | Einen Loop erstellen, in der Bibliothek öffnen | Create öffnet im Modus **Loops** mit den Einstellungen | ✅ | | 1.0.8 |
| 79.6 | Einen alten Song (vor 1.0.8) öffnen | Der alte Knopf **Use again in Create music** (nur Prompt, Lyrics, Seed) | ✅ | | 1.0.8 |
| 79.7 | LoRA oder Source Track des Songs vorher löschen/verschieben, dann öffnen | Create öffnet trotzdem, die fehlende LoRA / Source Track muss neu gewählt werden | ✅ | | 1.0.8 |
| 79.8 | Alle Sprachen: Knopf und Tooltip | Übersetzt | ✅ | | 1.0.8 |
| 79.9 | Create, Song: leeres Prompt-Feld, ✨ beim Prompt (Gemini/Claude/ChatGPT/Ollama) | Ein ausführlicher Prompt (Genre, Gesang, Drums, Bass, Instrumente, Stimmung, Mix, BPM, „original, no direct imitation …“) ohne Künstlernamen | ✅ | | 1.0.8 |
| 79.10 | ✨ bei den Lyrics | Kurze, singbare Zeilen, Refrain wiederholt sich; mit „rap“ im Prompt: rhythmische Verse mit gesungenem Refrain | ✅ | | 1.0.8 |

## 80. Version 1.0.9: Stem-Trennung, Git-Hinweis, Python für ACE-Step 1.5

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 80.1 | Stem Splitter: ein Song, Voreinstellung **Balanced (4 Stems)** (Grafikkarte mit über 8,5 GB) | Läuft durch, 4 Stems, kein Fehler „shape … is invalid“ | ✅ | | 1.0.9 |
| 80.2 | Dasselbe mit **6 Stems** | Läuft durch | ✅ | | 1.0.9 |
| 80.3 | **2 Stems** (Vocals + Instrumental) | Wie bisher | ✅ | | 1.0.9 |
| 80.4 | Create, Stimme tauschen (Voice exchange) / Vocal Editor: Gesang isolieren | Läuft wie bisher | ✅ | | 1.0.9 |
| 80.5 | PC **ohne Git**: Settings → AI Engines, „Music generator (ACE-Step)“ ankreuzen, Install selected | Im Log: „Git is not installed. ACE-Step v1 is fetched from GitHub with Git: install Git for Windows …“, die anderen Pakete werden trotzdem installiert | ✅ | | 1.0.9 |
| 80.6 | PC mit **nur Python 3.10**: „Music generator (ACE-Step 1.5)“ ankreuzen, Install selected | Die App richtet ihr eigenes Python 3.11 ein (Log: „Python 3.11.9 is ready“) und installiert ACE-Step 1.5 ohne Fehler | ✅ | | 1.0.9 |
| 80.7 | Normaler PC (Python 3.11 oder 3.12): Install selected | Wie bisher, kein zusätzliches Python | ✅ | | 1.0.9 |

## 81. Version 1.0.10: Stems aus dem Studio in die Bibliothek

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 81.1 | Studio: einen Song hineinziehen, Rechtsklick auf den Clip → **Split into stems (Demucs)** | Fortschritt, dann neue Spuren in der Gruppe „… stems“; die Meldung nennt auch „They are also in Library → Stems.“ | ✅ | | 1.0.10 |
| 81.2 | **Library → Stems** | Ein neuer Satz mit dem Namen des Songs und seinen Stems (Vocals, Drums, Bass, …), mit Tempo | ✅ | | 1.0.10 |
| 81.3 | Studio: die Stem-Spuren abspielen, Solo auf einem Stem | Ton kommt, wie vorher | ✅ | | 1.0.10 |
| 81.4 | Die temporären Dateien sind weg (App neu starten), das Projekt speichern und wieder öffnen | Die Stem-Spuren spielen noch (sie nutzen die Kopien in der Bibliothek) | ✅ | | 1.0.10 |
| 81.5 | Stem Splitter-Seite: trennen, **Save to library** | Wie bisher (kein doppelter Satz durch die Studio-Funktion) | ✅ | | 1.0.10 |

## 82. Version 1.0.11: Zeit im Lineal, Stop-Taste

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 82.1 | Studio mit einem Song: auf das **Lineal** (Taktzahlen) schauen | Neben den Taktzahlen stehen kleine graue Zeiten (0:00, 0:02, …); bei 120 BPM ist Takt 33 bei 1:04 | ✅ | | 1.0.11 |
| 82.2 | Heraus- und hineinzoomen | Weit herausgezoomt bleiben nur die Taktzahlen, nichts läuft ineinander | ✅ | | 1.0.11 |
| 82.3 | Ein Tempowechsel im Tempo-Track, dann das Lineal ansehen | Die Zeiten nach dem Wechsel stimmen (schneller Tempo = kleinere Abstände) | ✅ | | 1.0.11 |
| 82.4 | **Stop** drücken (wie bisher) | Zurück zum Anfang | ✅ | | 1.0.11 |
| 82.5 | **Rechtsklick auf Stop** → *Stop: stay where it is*, Song abspielen, Stop | Bleibt an der Stelle stehen; zweiter Druck auf Stop springt zum Anfang | ✅ | | 1.0.11 |
| 82.6 | App neu starten, Rechtsklick auf Stop | Die Wahl ist noch gesetzt (Haken); zurück auf *back to the start* geht auch | ✅ | | 1.0.11 |
| 82.7 | Die Looks Swiss und Console ansehen (Lineal, Stop-Menü) | Nichts verdeckt, Menü lesbar | ✅ | | 1.0.11 |

## 83. Version 1.0.12: Datum und Uhrzeit bei den Stems in der Bibliothek

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 83.1 | **Library → Stems**: ein Stem-Satz | Hinter dem Namen steht Datum **und Uhrzeit** (z. B. 30.11.2026, 18:42:10), nicht nur das Datum | ✅ | | 1.0.12 |
| 83.2 | Library → Songs | Datum und Uhrzeit stehen wie bisher in der Detailzeile | ✅ | | 1.0.12 |

## 84. Version 1.0.13: „?“ mit Erklärung in Create

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 84.1 | **Create**: neben Song, Lyrics, Model, Length, Tempo · Key, Time, Language, Voice, Steps, Takes, Seed steht ein kleines **?** | Klick öffnet eine Erklärung direkt neben dem ?; Klick daneben oder Esc schließt sie | ✅ | erst nach Neustart der App sichtbar (Update brauchte Neustart) | 1.0.13 |
| 84.2 | **Advanced** aufklappen: LoRA, Source track, Task, Timbre reference, Temperature, CFG scale, Top-P, Top-K, Guidance, Shift, Solver, Schedule, DCW, Retake, Latent shift/scale, MP3 bitrate, Output format, Fade in/out | Jedes hat ein **?** mit passender Erklärung | ✅ | | 1.0.13 |
| 84.3 | Ein **?** am rechten oder unteren Rand des Fensters anklicken | Die Erklärung bleibt im sichtbaren Bereich | ✅ | | 1.0.13 |
| 84.4 | Sprache wechseln (Deutsch, Français, Español, Italiano, Português, 中文, Русский), ein paar **?** anklicken | Erklärung in der gewählten Sprache | ✅ | | 1.0.13 |
| 84.5 | Die Looks Swiss und Console, Modus Simple und Loops ansehen | Die **?** stören nichts und sind lesbar | ✅ | | 1.0.13 |
| 84.6 | Stimmen die Erklärungen? Bitte lesen und Fehler oder Unklares melden | Texte sind richtig und verständlich | ✅ | | 1.0.13 |

## 85. Version 1.0.14: Instrumental ohne Stimmen

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 85.1 | Create, Lyrics: **Instrumental** wählen, Stil „acid house, rave, 132 bpm, squelchy acid bassline“ (ohne LoRA), eine Minute | Rein instrumental, keine Stimme, kein Chor, keine Vocal-Schnipsel | ✅ | | 1.0.14 |
| 85.2 | Dasselbe mit dem LoRA techno-acesteps 1.5v1 | Weiterhin ohne Stimme (oder deutlich weniger als vorher) | ✅ | | 1.0.14 |
| 85.3 | Instrumental mit **ACE-Step v1** und mit **MusicGen** | Läuft wie bisher, instrumental | ✅ | | 1.0.14 |
| 85.4 | Ein normaler Song **mit Lyrics** (Mit Musik) | Wie bisher mit Gesang; der Prompt enthält kein „no vocals“ | ✅ | | 1.0.14 |
| 85.5 | Library: der Instrumental-Song, „Open in Create with all settings“ | Instrumental ist wieder gewählt; der Prompt im Feld ist **dein** Text, ohne „no vocals“-Zusatz | ✅ | | 1.0.14 |

## 86. Version 1.0.15: Backend offline behoben

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 86.1 | Update auf 1.0.15 installieren, **App neu starten**, Create öffnen | Oben „ACE-Step · …“ ohne „Backend offline“, kein roter Hinweis; die Zeilen **Model** und **Compute** sind da, ein Modell lässt sich wählen | ✅ | | 1.0.15 |
| 86.2 | Settings → AI Engines | Die Python-Umgebung und die installierten Engines (Kern-Backend, ACE-Step 1.5, Stems …) stehen als installiert, nicht alle als „nicht installiert“ | ✅ | | 1.0.15 |
| 86.3 | Settings → Hardware | Hardware und Engines werden angezeigt, „Engines“ ist nicht null | ✅ | | 1.0.15 |
| 86.4 | Ein kurzer Song (Instrumental, 30 s) | Läuft durch (Punkt 85) | | | 1.0.15 |
| 86.5 | Windows-Installer-Änderungen aus #204/#206: schnelle Stimmtrennung installieren und trennen; Seed-VC installieren; AI Instruments mit Python 3.12 als Standard und daneben 3.11 | Läuft wie vorher | | | 1.0.15 |

## 87. Version 1.0.16: Drum-Maschinen 808 / 909 und JC-303

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 87.1 | Studio: MIDI-Spur, **Channel → Instrument** | In der Liste stehen **Drum machine 808** und **Drum machine 909** | ✅ | | 1.0.16 |
| 87.2 | Den **Drummer** (AI Instruments) eine Spur machen lassen, Instrument auf *Drum machine 909* stellen, abspielen | Die Grooves spielen mit 909-Klang: Kick, Snare, Hi-Hats, Clap, kein Schlag fehlt | ✅ | | 1.0.16 |
| 87.3 | Dasselbe mit *Drum machine 808* (z. B. mit einem Trap-Groove) | Lange tiefe Kick, weiche Snare, metallische Hi-Hats, Cowbell | ✅ | | 1.0.16 |
| 87.4 | Pegel: Kick, Snare, Clap und Hi-Hats gegeneinander | Ausgewogen, nichts viel zu leise oder übersteuert | ✅ | | 1.0.16 |
| 87.5 | Projekt mit einer 808/909-Spur speichern, schließen, öffnen; Export als WAV | Das Instrument ist noch gewählt; der Export klingt wie die Wiedergabe | ✅ | | 1.0.16 |
| 87.6 | Song-Generator (Composer) einen Song erzeugen, dann die Drum-Spur auf 909 umstellen | Geht, die Noten bleiben | ✅ | | 1.0.16 |
| 87.7 | **Settings → Plugins → Free instruments → JC-303** → *Install* | Download, entpackt; nach der Plugin-Suche steht **JC303** (VST3) in der Liste; kein LV2/CLAP-Eintrag, keine Fehlermeldung | ✅ | | 1.0.16 |
| 87.8 | JC-303 auf eine MIDI-Spur legen, ein 16tel-Muster mit ein paar Slides schreiben | Quäkender, gleitender Acid-Bass | ✅ | | 1.0.16 |
| 87.9 | Jeweils auf Deutsch stellen | Instrumentnamen und JC-303-Beschreibung sind übersetzt | ✅ | | 1.0.16 |

## 88. Version 1.0.17: Genre Acid / Rave

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 88.1 | **AI Instruments** → Composer: Genre **Acid / Rave** wählen | Tempo 132, Tonart Moll; die Teile Melody, Keys, Bass, Drums stehen da | ✅ | | 1.0.17 |
| 88.2 | **▶ Preview** | Eine Kick auf jedem Schlag, Claps, Hi-Hats auf den Offbeats; ein gleitender, quäkender Bass in 16teln; Stabs | ✅ | | 1.0.17 |
| 88.3 | **Make the song in the Studio** | Vier MIDI-Spuren; Instrumente: *Drum machine 909*, *Acid bass (303 style)*, *Rave synth* | ✅ | | 1.0.17 |
| 88.4 | Studio abspielen | Der Bass hat **Slides** (gleitet zwischen Tönen) und laute **Accents**; dieselbe Bass-Figur kehrt in jedem Takt wieder | ✅ | | 1.0.17 |
| 88.5 | **🎲 Take** ein paar Mal | Jedes Mal ein anderes Bass-Muster | ✅ | | 1.0.17 |
| 88.6 | Mix: Kick, Bass, Stabs gegeneinander; Export als WAV | Ausgewogen, nichts übersteuert; der Export klingt wie die Wiedergabe | ✅ | | 1.0.17 |
| 88.7 | Mit installiertem **JC-303** (1.0.16): die Bass-Spur auf *Channel → Instrument → JC303* stellen | Echter 303-Sound mit denselben Noten (Slides kommen durch überlappende Noten) | ✅ | | 1.0.17 |
| 88.8 | Bass-Spur mit installierten Sound-Packs (Settings → Audio) | Bleibt der Acid-Synth, kein Klavier-/Bass-Sample | ✅ | | 1.0.17 |
| 88.9 | Sprachen umstellen | Genre- und Instrumentnamen übersetzt | ✅ | | 1.0.17 |

## 89. Version 1.0.18: Linux-Grundlage, Plugins, DiffRhythm

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 89.1 | Anwendung starten, **Settings → Plugins** | Die Seite öffnet ohne Fehler; die Plugin-Ordner (VST3) stehen in der Liste | ✅ | 1.0.18 |
| 89.2 | **Scan plugins** (Plugins suchen) | Die Suche läuft durch, bisherige Plugins (z. B. JC303, falls installiert) stehen wieder in der Liste, kein Absturz des Plugin-Hosts | ✅ | 1.0.18 |
| 89.3 | Ein VST-Instrument auf eine MIDI-Spur legen, abspielen | Klingt wie vorher | ✅ | 1.0.18 |
| 89.4 | **Settings → Plugins → Free instruments** (z. B. JC-303) ansehen, ggf. *Install* | Beschreibung und Download funktionieren wie bisher | ✅ | 1.0.18 |
| 89.5 | Create → Modell **DiffRhythm** mit Text erzeugen (nur mit NVIDIA-Karte; auf der AMD-/Intel-Karte: nur die Meldung ansehen) | NVIDIA: läuft. Ohne NVIDIA: klare Meldung, dass die Karte nicht reicht, kein Absturz | | | Grafikkarte ohne NVIDIA: Feld grau, Hinweis „zu wenig Speicher“
| 89.6 | App schließen, im Task-Manager nach `python` / `uvicorn` / `ams-plugin-host` schauen | Nach dem Schließen läuft kein Backend-Prozess mehr | ✅ | Nach dem Schließen nur fremde Python-Prozesse (MCP-Server anderer Programme), keine von AI Music Studio
| 89.7 | App neu starten, **Create** öffnen | „Online“, kein „Backend offline“ | ✅ | 1.0.18 |
| 89.8 | **Stem Splitter → fast vocal separation** installieren und **einen** Split machen | Installation vollständig, Split läuft durch | ✅ | 1.0.18 |
| 89.9 | **Seed-VC** installieren (Voice Changer / Settings → AI Engines) | Installation vollständig bis zum Ende, Status grün | ✅ | 1.0.18 |
| 89.10 | **AI Instruments** mit **Python 3.12** als Standard: installieren, Composer-Song erzeugen | Läuft ohne Fehler | ✅ | 1.0.18 |
| 89.11 | Dasselbe mit **Python 3.11** (falls vorhanden) | Läuft ebenfalls | | | 1.0.18 |
| 89.12 | Auf Deutsch stellen, Settings → Plugins ansehen | Texte übersetzt | ✅ | 1.0.18 |

## 90. Version 1.0.19: Engines-Ordner

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 90.1 | **Settings → AI Engines** öffnen | Oben steht die Zeile **Engines folder** mit dem aktuellen Pfad (unter `…\AppData\Roaming\…\engines`) und dem freien Platz dieses Laufwerks; kein Button *Default* | ✅ | | 1.0.19 |
| 90.2 | Alle bisher installierten Engines | Stehen weiter als *installed*; Create ist online (nichts hat sich verschoben) | ✅ | | 1.0.19 |
| 90.3 | **Choose…** → einen leeren Ordner auf D wählen | Der Pfad ändert sich, freier Platz zeigt D, *Default* erscheint; das Backend startet neu | ✅ | | 1.0.19 |
| 90.4 | Eine kleine Engine dort installieren (z. B. *Fast vocal separation*) | Der Platz-Check meldet D, die Installation legt `venv-…` im neuen Ordner an, kein Hinweis auf Laufwerk C | ✅ | | 1.0.19 |
| 90.5 | **Default** | Zurück auf den alten Pfad; die früher installierten Engines sind wieder *installed* | ✅ | | 1.0.19 |
| 90.6 | Auf Deutsch stellen | Zeile und Erklärung sind übersetzt | ✅ | | 1.0.19 |

## 91. Version 1.0.20: ACE-Step fast (Vulkan)

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 91.1 | **Settings → AI Engines**: Zeile **ACE-Step fast (AMD / Intel / NVIDIA …)** ankreuzen, *Install selected* | Das Programm (ca. 17 MB) und die Modelle (ca. 7 GB) laden mit Fortschritt in den Modelle-Ordner (`…\acestep-cpp`) bzw. das Programm in den Engines-Ordner; am Ende „installed“, kein Python nötig | | | 1.0.20 |
| 91.2 | Create öffnen | Als Modell ist **ACE-Step 1.5 XL Turbo, fast** vorgewählt; oben „Engine ready“, kein roter Hinweis; Steps-Regler steht fest auf 8 | | | 1.0.20 |
| 91.3 | Prompt: *Techno rave track with acid sounds*, **Instrumental** an, Länge 60 s, **Create** | Der Song ist da (kein Leerlauf am Anfang, keine Stimme), in der Größenordnung von unter einer Minute; Fortschritt zeigt „planning the song“ und „making the music“ | | | 1.0.20 |
| 91.4 | Dasselbe mit **3 Versionen** und danach 2 Songs nacheinander | Alle Versionen kommen an; stürzt die Grafikkarte ab („device lost“), meldet die App einen Hinweis, startet die Engine neu und liefert die Version trotzdem | | | 1.0.20 |
| 91.5 | Modell **ACE-Step 1.5 Turbo, fast** wählen und einen Song mit Gesang und eigenem Text erzeugen | Es wird gesungen, der Text ist erkennbar | | | 1.0.20 |
| 91.6 | Eine LoRA wählen (XL-LoRA beim XL-Modell, sonst beim Turbo-Modell) | Die passende LoRA ist wählbar, die unpassende grau mit Grund; der Song klingt nach der LoRA | | | 1.0.20 |
| 91.7 | Song in die Library, Eigenschaften ansehen | Modell steht als „ACE-Step 1.5 XL Turbo (fast)“; abspielen geht | | | 1.0.20 |
| 91.8 | Im Task-Manager nach dem Song | `ace-server.exe` läuft nicht mehr | | | 1.0.20 |
| 91.9 | Auf Deutsch stellen, Settings → AI Engines ansehen | Texte übersetzt | | | 1.0.20 |

## 92. Version 1.0.21: ACE-Step fast ohne Planungsschritt

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 92.1 | Update auf 1.0.21, Create: **XL Turbo, fast**, Prompt *techno rave track mit acid sounds*, Instrumental, 60 s, **Create** | Kein „list index out of range“; im Fortschritt nur „making the music“; die Grafikkarte rechnet; der Song kommt in etwa so schnell wie in ACE Step Studio an | | | 1.0.21 |
| 92.2 | Den Song anhören | Von Anfang an Musik (kein Leerlauf), Techno mit Acid, keine Stimme | | | 1.0.21 |
| 92.3 | Dieselbe Eingabe mit **3 Versionen** | Alle drei Versionen kommen an, auch wenn die Karte einmal ausfällt (dann ein Hinweis) | | | 1.0.21 |
| 92.4 | Dasselbe mit **Turbo, fast** und einmal mit Gesang und eigenem Text | Es wird gesungen; der Text ist erkennbar | | | 1.0.21 |

## 93. Version 1.0.22: ACE-Step fast mit kleinen Stücken im letzten Schritt

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 93.1 | Update auf 1.0.22, Create: **XL Turbo, fast**, *Techno rave track mit acid sounds*, Instrumental, 60 s, **Create** | Der Song wird fertig (kein „no audio part“); nach den 8 Schritten kommt das Umwandeln in Klang ohne Speicherfehler | | | 1.0.22 |
| 93.2 | Den Song anhören und in der Library ansehen | Von Anfang an Musik, Techno mit Acid, keine Stimme; Länge stimmt | | | 1.0.22 |
| 93.3 | Settings → Hardware → *Show backend log file*, nach „VAE tiles of“ suchen | Dort steht „VAE tiles of 256 frames“ (4-GB-Karte); keine „FATAL“-Zeile | | | 1.0.22 |
| 93.4 | Dasselbe mit **3 Versionen** | Alle drei Versionen kommen an; die Gesamtzeit passt zu etwa 2 Minuten pro Version | | | 1.0.22 |

## 94. Version 1.0.23: ACE-Step fast, Zusatzschalter

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 94.1 | Update auf 1.0.24, **Settings → AI Engines**: Bereich *ACE-Step fast: advanced* ansehen | Feld *Extra switches* und Knopf *Save and restart the engine* (der Planungsschritt ist Create's „Let the model think“) | | | 1.0.23 |
| 94.2 | In *Extra switches* `--no-fa` eintragen, **Save and restart the engine**; Create: **XL Turbo, fast**, *Techno rave track mit acid sounds*, Instrumental, 60 s | Das Backend startet neu; im Backend-Log steht „extra switches: --no-fa“; der Song klingt nach Techno (nicht nach Ballade). Dauer und Klang notieren (mit und ohne `--no-fa`) | | | 1.0.23 |
| 94.3 | Dasselbe mit **Turbo, fast** (kleines Modell) | Klingt nach dem Prompt (nicht „nach nichts“) | | | 1.0.23 |
| 94.4 | In Create **Let the model think** an, neuer Song | Entweder ein besserer Song oder der Hinweis „The planning step gave no usable result“; kein Absturz | | | 1.0.23 |
| 94.5 | Unsinn ins Feld schreiben (z. B. `--foo`), speichern, Song erzeugen | Der Unsinn wird ignoriert, die Engine startet normal | | | 1.0.23 |

## 95. Version 1.0.25: ACE-Step fast mit Planungsschritt (0,6B)

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 95.1 | Update auf 1.0.25; Create mit **XL Turbo, fast**, Song erzeugen, **vor** der Nachinstallation | Der Song kommt wie vorher; ein Hinweis nennt das fehlende kleine Sprachmodell und wo man es installiert | | | 1.0.25 |
| 95.2 | **Settings → AI Engines**: *ACE-Step fast* ankreuzen, **Install selected** | Es lädt nur das kleine Sprachmodell (ca. 0,7 GB) nach; am Ende „installed“; das Feld mit den Zusatzschaltern gibt es nicht mehr | | | 1.0.25 |
| 95.3 | Create: *techno, acid, 303 bassline, driving four on the floor kick, hypnotic, dark club, 132 bpm, instrumental*, Instrumental an, 60 s, XL Turbo, fast | Im Fortschritt erst „planning the song“, dann „making the music“; im Log eine sinnvolle `caption:`-Zeile (kein Kauderwelsch); der Song klingt nach Techno mit Acid | | | 1.0.25 |
| 95.4 | Dasselbe mit **Turbo, fast** | Klingt ebenfalls nach dem Stil (nicht „nach nichts“) | | | 1.0.25 |
| 95.5 | *Let the model think* bei einem schnellen Modell ansehen | Steht auf „an“ und lässt sich nicht ausschalten; bei anderen Modellen wie vorher | | | 1.0.25 |

## 96. Version 1.0.26: Mastering, 12-Band-EQ und Hardware-Module

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 96.1 | **Mastering**, einen Song öffnen (oder *Example song*) | Oben steht der **Equalizer (12 bands)** als große Frontplatte, darunter Kacheln für Compressor, Multiband, Stereo, Master; Compressor ist geöffnet | | | 1.0.26 |
| 96.2 | EQ: einen Fader nach oben ziehen (bis +11) | Die Leuchtleiter wird grün, ab etwa +5 gelb, am Maximum rot; die Kurve darüber folgt sofort; beim Abspielen hört man die Änderung | | | 1.0.26 |
| 96.3 | Auf der Kurve einen Punkt oder eine Stelle der Linie ziehen | Der Punkt folgt der Maus, die Nachbarn ein Stück mit (Umschalt: nur ein Band); die Fader folgen; Doppelklick setzt das Band auf 0 | | | 1.0.26 |
| 96.4 | Voreinstellungen **Flat / Warm / Bright / Techno / Vocal**, **Output** und **Width (Q)** | Die Kurve ändert sich passend; Output ändert die Gesamtlautstärke des EQ | | | 1.0.26 |
| 96.5 | **Before / After** umschalten | In „Before“ zeigt der EQ die Nulllinie und alle Regler ihre Ausgangswerte (nur lesbar); „After“ zeigt die Einstellungen, bewegte Regler sind markiert | | | 1.0.26 |
| 96.6 | Kachel **Compressor (glue)** öffnen, Song abspielen | Beleuchtete Drehregler; das Zeigerinstrument in der Mitte schlägt mit der Absenkung aus; Glue / Punch / Gentle / Loud setzen passende Werte | | | 1.0.26 |
| 96.7 | **Multiband compressor** einschalten und öffnen | Drei Bänder in eigenen Farben mit Lichtleiste; Zeiger zeigt die größte Absenkung; die zwei weißen Griffe verschieben die Trennfrequenzen | | | 1.0.26 |
| 96.8 | Kachel **Master · loudness** öffnen, Ziel wählen, **REACH … LUFS** | Louder, Ceiling, Release lassen sich drehen; die Pegelanzeige läuft beim Abspielen; „Reach“ stellt Louder so ein, dass das Ziel erreicht wird | | | 1.0.26 |
| 96.9 | **Analyse & Vorschläge** des Assistenten anwenden | Die Tonvorschläge (Bass, Präsenz, Höhen) verändern die Fader des 12-Band-EQ in die passende Richtung | | | 1.0.26 |
| 96.10 | Ein **altes Projekt** oder eine eigene Voreinstellung mit dem früheren 7-Filter-EQ öffnen | Es öffnet sich wie vorher (Equalizer 7 filters), nichts ist verloren | | | 1.0.26 |
| 96.11 | Export als WAV | Der Export klingt wie die Wiedergabe (auch mit dem 12-Band-EQ) | | | 1.0.26 |
| 96.12 | Auf Deutsch stellen | Titel, Voreinstellungen und Hinweise unter den Reglern sind übersetzt | | | 1.0.26 |
| 96.13 | Auf den Titel oder den Pfeil (▾) eines Geräts klicken (EQ, Compressor, Multiband, Master, ein Stereo-/VST-Modul) | Das Gerät klappt auf die Titelleiste zusammen (▸), ein weiterer Klick öffnet es wieder; auch ein Klick auf die Kachel klappt es zu | | | 1.0.27 |
| 96.14 | Ein Stereo- und ein Saturation-Modul in der Kette | Beide im Hardware-Design (beleuchtete Regler), nebeneinander in einer Reihe, je halb so breit; beide klappen per Klick auf den Titel zu und zeigen dann ihre Einstellung in der Titelleiste | | | 1.0.28 |

## 97. Version 1.0.29: ACE-Step fast, Stil bleibt erhalten

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 97.1 | Update auf 1.0.29; Create: **XL Turbo, fast**, *techno, acid, 303 bassline, driving four on the floor kick, hypnotic, dark club, 132 bpm*, Instrumental, 60 s | Der Track klingt nach Techno: durchgehender Vierviertel-Kick, Acid-Bass, Offbeat-Hi-Hats, Tempo um 132; keine Stimme | | | 1.0.29 |
| 97.2 | Im Backend-Log nach „caption“ und „bpm“ suchen | Die Zeile des Sprachmodells zeigt deinen Stil unverändert (kein umgeschriebener Text), bpm 132 | | | 1.0.29 |
| 97.3 | Dasselbe mit **Turbo, fast** | Ebenfalls Techno, nicht „nach nichts“ | | | 1.0.29 |

## 98. Version 1.0.30: ACE-Step fast, Planung auf dem Prozessor, LoRA

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 98.1 | Update auf 1.0.30; Create: **XL Turbo, fast**, Techno-Stil, Instrumental, ohne LoRA | Der Fortschritt zeigt „planning the song“; liefert die Grafikkarte nur Unsinn, steht dort „planning the song on the processor“ und ein Hinweis; der Song klingt nach Techno (nicht Synth-Pop) | | | 1.0.30 |
| 98.2 | Im Backend-Log: die Zeile „caption:“ der Planung | Ein sinnvoller Stil-Text statt Kauderwelsch, und „codes“ größer als 0 | | | 1.0.30 |
| 98.3 | Einen zweiten Song nacheinander | Die Planung geht gleich auf den Prozessor (kein zweiter Versuch auf der Grafikkarte) | | | 1.0.30 |
| 98.4 | Eine **LoRA** (z. B. die EDM-LoRA) wählen und erzeugen | Kein Absturz: ein Hinweis sagt, dass die LoRA mit dem 4-Bit-Modell auf dieser Karte nicht geht; der Song wird ohne sie fertig | | | 1.0.30 |

## 99. Version 1.0.31: ACE-Step fast, Genre-Zusatz

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 99.1 | Update auf 1.0.31; Create: **XL Turbo, fast**, Stil nur *techno, acid, 132 bpm*, Instrumental, 60 s | Der Track klingt nach Techno (Vierviertel-Kick, Acid-Bass, Offbeat-Hi-Hats), nicht nach Synth-Pop | | | 1.0.31 |
| 99.2 | Dasselbe mit einem anderen Genre (z. B. *house*, *drum and bass*, *ambient*) | Der Track passt zum Genre | | | 1.0.31 |
| 99.3 | Einen Stil ohne bekanntes Genre (*sad piano ballad*) | Wird unverändert an das Modell gegeben, klingt wie bisher | | | 1.0.31 |

## 100. Version 1.0.32: ACE-Step fast, Länge der Planung

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 100.1 | Update auf 1.0.32; Create: **XL Turbo, fast**, Stil *techno, acid*, Instrumental, 60 s | Der Track ist **60 Sekunden** lang (kein Schnipsel von 4 Sekunden); im Log steht „max audio codes“ um 300, oder die Planung lief auf dem Prozessor / wurde übersprungen | | | 1.0.32 |
| 100.2 | Den Track anhören | Klingt nach Techno (Kick, Acid-Bass, Hi-Hats) | | | 1.0.32 |

## 101. Version 1.0.33: ACE-Step fast, Flash-Attention automatisch

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 101.1 | Update auf 1.0.33, ACE Step Studio geschlossen; Create: **XL Turbo, fast**, Stil *techno, acid, 132 bpm*, Instrumental, 60 s, ohne LoRA | Im Log: Hinweis „flash attention … switched off“, danach „max audio codes“ um 300; der Track ist 60 s lang | | | 1.0.33 |
| 101.2 | Den Track anhören | Klingt nach Techno, kein Kauderwelsch | | | 1.0.33 |
| 101.3 | Zweiten Song erzeugen | Kein erneuter Neustart wegen Flash Attention (wird gemerkt) | | | 1.0.33 |

## 102. Version 1.0.34: ACE-Step fast, Bassline

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 102.1 | Update auf 1.0.34; Create: **XL Turbo, fast**, Stil *techno, acid, 132 bpm*, Instrumental, 60 s | Techno mit hörbarer Bassline (Acid-/Sub-Bass) | | | 1.0.34 |

## 103. Version 1.0.35: ACE-Step fast, Planung auf dem Prozessor bei alten Karten

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 103.1 | Update auf 1.0.35; Create: **XL Turbo, fast**, Stil *techno, acid, 132 bpm*, Instrumental, 60 s, ACE Step Studio geschlossen | Im Log: „fp16: 0 … planning step is done on the processor“, dann eine Zeile `plan: …`; kein Kauderwelsch | | | 1.0.35 |
| 103.2 | Zweiten Track erzeugen | Planung wieder auf dem Prozessor, ohne erneuten Neustart | | | 1.0.35 |

## 104. Version 1.0.36: Genres, härterer Techno

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 104.1 | Create: unter dem Stil-Feld auf „Neue Vorschläge“ klicken | Unter den Vorschlägen kommen rock, pop, edm, soul, jazz, metal, country, latin vor | | | 1.0.36 |
| 104.2 | XL Turbo schnell, *techno, acid, 132 bpm*, Instrumental | Dunkler, härterer Techno (kein Tech House) | | | 1.0.36 |
| 104.3 | Je ein Track mit *jazz*, *country*, *edm* | Klingt nach dem Genre | | | 1.0.36 |

## 105. Version 1.0.37: ACE-Step fast, keine erfundenen Vocals

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 105.1 | Update auf 1.0.37; Create: XL Turbo schnell, Stil *techno, acid, 132 bpm*, **Instrumental NICHT angehakt**, keine Lyrics | Im Log kein „[robotic voice]“, keine Gesangszeilen; reiner Techno-Track | | | 1.0.37 |
| 105.2 | Stil *pop song*, keine Lyrics | Wie bisher: Das Modell erfindet Lyrics und singt | | | 1.0.37 |

## 106. Version 1.0.38: ACE-Step fast, Schritte

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 106.1 | Create: XL Turbo schnell; Regler **Schritte** auf 32 stellen, *techno, acid, 132 bpm* | Im Log „steps=32“; die Musik braucht etwa 4× so lange wie mit 8 | | | 1.0.38 |
| 106.2 | Klingt der Track mit 32 besser/mehr nach Techno als mit 8? | Notieren | | | 1.0.38 |
| 106.3 | Engine ACE-Step 1.5 wählen | Regler bleibt auf 8 gesperrt | | | 1.0.38 |

## 107. Version 1.0.39: Genre-Chips, Planung abschaltbar

| Nr. | Schritt | Erwartet | Ergebnis | Notiz | Version |
|---|---|---|---|---|---|
| 107.1 | Create: unter dem Stil-Feld ansehen | Immer da: techno, rock, pop, edm, soul, jazz, metal, country, latin (+ 3 wechselnde); Pfeil zeigt andere | | | 1.0.39 |
| 107.2 | Klick auf ein Chip | Das Genre wird an den Stil angehängt | | | 1.0.39 |
| 107.3 | XL Turbo schnell; Parameter → „Let the model think“ **aus**; *techno, acid, 132 bpm* | Im Log kein `/lm`, nur Synth; schneller; Beat vorhanden? Notieren | | | 1.0.39 |
| 107.4 | Dasselbe mit „think“ **an** | Wie 1.0.37 | | | 1.0.39 |

## 108. Version 1.0.40: ACE-Step fast allein installieren

- [ ] Einstellungen → KI-Engines: nur „ACE-Step fast" ankreuzen, auf einem PC ohne Python-Umgebung (frische Installation oder Engines-Ordner leer): Installation läuft, danach zeigt Create den schnellen Engine als bereit, ohne ACE-Step v1 zu installieren.
- [ ] Auf einem PC mit vorhandener Umgebung: „ACE-Step fast" allein installiert wie bisher ohne Python-Schritte.

## 109. Version 1.0.41: Hardware-Anzeige

- [ ] Create: Song erzeugen, im Fortschrittsfeld erscheinen vier Karten GPU, VRAM, CPU, RAM; Werte ändern sich alle 2 s, Balken färben sich grün/gelb/orange/rot.
- [ ] Menü „Cloud Rendering": unter „Coming soon" steht „This computer right now" mit den vier Karten.
- [ ] AMD- oder Intel-Karte: GPU und VRAM zeigen Werte (Windows-Zähler); sonst „–".
- [ ] NVIDIA-Karte: Werte stimmen ungefähr mit dem Task-Manager überein.

## 110. Version 1.0.42: große Dateien im Mastering

- [ ] Mastering: WAV von 1,26 GB öffnen: Fortschrittsbalken mit Prozent, danach Wellenform, Messwerte erscheinen (Minuten statt „leer"), App bleibt bedienbar.
- [ ] WAV von 1,96 GB öffnen: kein „Array buffer allocation failed" mehr.
- [ ] Abspielen, Bereich ausschneiden, Export des langen Songs funktionieren.
- [ ] Kurzer Song (3 min WAV und MP3): wie vorher, Werte unverändert.
- [ ] Einstellungen → Hardware: die vier Karten oben.

## 111. Version 1.0.43: Songs von 2 bis 3 Stunden

- [ ] Mastering: WAV von 3,4 Stunden (2,1 GB) öffnen: lädt mit Balken und zeigt die Wellenform; sonst Meldung mit dem Speicherbedarf (kein Absturz).
- [ ] 1,26-GB-Datei wie in 1.0.42.

## 112. Version 1.0.44: Mastering von beliebig langen Songs

- [ ] WAV von 3,4 Stunden (2,1 GB) ins Mastering ziehen: Balken mit Prozent, danach Wellenform, Lautheitswerte, Hinweistext (kein Schneiden); App bleibt bedienbar.
- [ ] Abspielen: startet, Position läuft, Sprung in der Wellenform und Loop funktionieren, Before/After wechselt.
- [ ] Hineinzoomen: Wellenform wird nach kurzer Zeit fein.
- [ ] Kette ändern (Lauter, Limiter): „Nachher"-Werte erscheinen nach einigen Sekunden.
- [ ] Export (WAV 24 bit + MP3): Fortschritt „Rendering the master… N %", danach Dateien in voller Länge; Anfang, Mitte, Ende und Nahtstellen alle 5 Minuten anhören (keine Knackser, kein Pegelsprung).
- [ ] Datei unter ca. 2 Stunden: wie bisher, mit Schneiden/Bearbeiten.

## 113. Version 1.0.45: Engine-Hinweis in Create

- [ ] Nur ACE-Step 1.5 installiert, Create auf „ACE-Step 1.5 turbo": kein Hinweis „ACE-Step is not installed", Status „Engine ready".
- [ ] Engine ohne Installation wählen (z. B. ACE-Step fast ohne Install): Hinweis nennt diesen Engine und wo man ihn installiert.

## 114. Version 1.0.46: schnelleres Öffnen langer Songs

- [ ] Mastering: 2,7-GB-WAV öffnen: Balken läuft gleichmäßig, in etwa 2 bis 4 Minuten fertig (vorher 12+). Lautheitswerte plausibel.
- [ ] Normaler 3-Minuten-Song: Werte (Integrated, True Peak) wie vorher.

## 115. Version 1.0.47: Hardware-Anzeige im Menü

- [ ] Linkes Menü unten über „Einstellungen": Name der Grafikkarte, darunter GPU, VRAM, RAM, CPU mit dünnen Balken (grün bis rot), Werte ändern sich alle 2 s.
- [ ] Menü eingeklappt (»): die Anzeige ist ausgeblendet.
- [ ] Cloud-Rendering-Seite: nur „Coming soon", keine Karten mehr.

## 116. Version 1.0.48: parallele Messung langer Songs

- [ ] Mastering: 2,7-GB-WAV öffnen: Balken läuft schneller als mit 1.0.46 (Zeit notieren). Werte (Integrated, True Peak, Spitze) wie vorher.
- [ ] Während des Öffnens bleibt die App bedienbar (Prozessor-Last verteilt sich auf mehrere Kerne).

## 117. Version 1.0.49: EQ-Punkte auf der Kurve

- [ ] Mastering: „+ Add…" → Equalizer (7 filters): Kurve mit 7 farbigen Punkten, keine Drehregler mehr.
- [ ] Punkt ziehen ändert Frequenz und Gain, die Kurve folgt, der Klang ändert sich beim Abspielen. Ein Feld neben dem Punkt zeigt die Werte.
- [ ] Mausrad auf einem Glocken-Punkt ändert die Breite (Q). Doppelklick auf einen Punkt setzt ihn zurück.
- [ ] Klick auf die Linie holt ein freies Band dorthin (Geisterpunkt zeigt die Stelle). Low-/High-Cut ganz an den Rand ziehen schaltet sie aus (Punkt hohl).
- [ ] „Before"-Ansicht: Punkte lassen sich nicht ziehen.

## 118. Version 1.0.50: Create ohne Hardware-Karten

- [ ] Song erstellen: im Fortschrittsfeld keine GPU/VRAM/CPU/RAM-Karten mehr; die Anzeige links unten im Menü läuft weiter.

## 119. Version 1.0.51: Linux-Updater

- [ ] Release enthält `latest-linux.yml` neben der AppImage.
- [ ] Linux, AppImage 1.0.50 oder neuer gestartet: Einstellungen → Nach Updates suchen findet die nächste Version, Herunterladen und Installieren startet die neue AppImage.

## 120. Version 1.0.52: [Instrumental Break]

- [ ] Create: unter dem Songtext gibt es den Button [Instrumental Break] vor [Outro]; Klick fügt den Abschnitt an der Cursorposition ein.

## 121. Version 1.0.53: Lead + Backing

- [ ] Stem-Splitter: Modell „Vocals + Instrumental" oder „4 Stems auf der Grafikkarte", Button „Lead + Backing" einschalten, Song trennen: statt „Vocals" erscheinen die Spuren „Lead" und „Backing" (beim ersten Mal lädt ein kleines Modell, ca. 50 MB).
- [ ] Hörprobe: Lead hat die Hauptstimme, Backing die Begleitstimmen (Qualität bewerten); Instrumental/Drums/Bass wie vorher.
- [ ] Ohne Häkchen läuft alles wie bisher. Mit Demucs-Modellen ohne „Fast vocal separation" kommt eine verständliche Meldung.

## 122. Version 1.0.54: Lead + Backing korrigiert

- [ ] Stem-Splitter, „Lead + Backing" an: es erscheinen Lead (Hauptstimme, deutlich hörbar), Backing (Begleit-/Chorstimmen) und Instrumental. Lead ist nicht mehr fast stumm.
- [ ] ▶-Knopf der Spuren: das Dreieck sitzt mittig im Kreis, beim Abspielen ein Quadrat.

## 123. Version 1.0.55: eigene SoundFonts

- [ ] Einstellungen → Audio → Sound packs: unten der Button „Eigenen SoundFont hinzufügen…“.
- [ ] Eine .sf2- oder .sf3-Datei wählen (z. B. Timbres Of Heaven): sie erscheint in der Liste mit Name und Größe, grüner Punkt, Knopf „Löschen“.
- [ ] Auf einer MIDI-Spur (Studio) ein GM-Instrument spielen: es klingt nach dem eigenen SoundFont (nach dem Hinzufügen kurz warten, bis „Loading the instruments…“ weg ist).
- [ ] Löschen: der Eintrag verschwindet, die Instrumente spielen wieder aus den anderen Packs.
- [ ] Eine falsche Datei (z. B. .txt umbenannt in .sf2) und eine Datei über 1,2 GB: verständliche Fehlermeldung, nichts wird kopiert.
- [ ] Das RAM-Verhalten bei einem großen SoundFont (mehrere hundert MB) beobachten; App bleibt bedienbar.

## 124. Version 1.0.56: Lead/Backing im selben Ordner

- [ ] Stem-Splitter mit „Lead + Backing": Lead, Backing und die übrigen Spuren (Instrumental/Schlagzeug/Bass) liegen im selben Ordner (z. B. beim Speichern in die Bibliothek oder beim Öffnen des Ordners); alle Spuren spielen im Mixer.

## 125. Version 1.0.57: Leertaste, „Stems“, Light-Generatoren

- [ ] Stems (Seitenleiste heißt jetzt „Stems“): ein Lied trennen, Leertaste startet und stoppt die Wiedergabe; in einem Textfeld getippt löst sie nichts aus.
- [ ] Einstellungen → KI-Engines: „Light music generators“ steht nur auf „installiert“, wenn sie wirklich installiert wurden (Test mit nur ACE-Step 1.5: „nicht installiert“).

## 126. Version 1.0.58: AI statt KI, Temp-Aufräumen

- [ ] Oberfläche auf Deutsch: überall „AI“ statt „KI“ (z. B. „AI-Engines“, „AI-Chat“); auf Russisch „AI“ statt „ИИ“.
- [ ] Einen Song erzeugen und in die Bibliothek speichern, App und Server beenden, die Datei in `%TEMP%\ams_music` auf älter als einen Tag setzen (Änderungsdatum), App starten: die Kopie im Temp-Ordner ist weg, der Song in der Bibliothek bleibt.
- [ ] Eine nicht gespeicherte, alte Datei in `%TEMP%\ams_music` bleibt liegen.

## 127. Version 1.0.59: Temp-Aufräumen mit Prüfsumme

- [ ] Wie Abschnitt 126: eine identische, alte Kopie in `%TEMP%\ams_music` ist nach dem Start weg.
- [ ] Eine alte Datei in `%TEMP%\ams_music`, die genauso groß ist wie ein Song der Bibliothek, aber anderen Inhalt hat (z. B. andere Datei umbenennen und auf gleiche Größe bringen), bleibt liegen.

## 128. Version 1.0.60: nicht installierte Engines in Create

- [ ] Nur ACE-Step 1.5 installiert: im Create-Dropdown stehen MusicGen (small/medium/large), AudioLDM 2 und MusicLDM als „nicht installiert“ und sind nicht wählbar.
- [ ] Nach „Light music generators“ installieren (Einstellungen → AI-Engines) sind sie wählbar.

## 129. Version 1.0.61: ACE-Step v1 in Create

- [ ] Nur ACE-Step 1.5 installiert: „ACE-Step v1 (3.5B)“ steht im Create-Dropdown als „nicht installiert“ und ist ausgegraut; die Kopfzeile zeigt nicht „Engine bereit“, wenn so eine Engine gewählt wäre.

## 130. Version 1.0.62: Create → Remix

- [ ] Create hat rechts von Loops den Tab „⇄ Remix“: vier Schritte (Was möchtest du? / Song wählen / Welcher Stil? / Remix erstellen). Mashup und „Gleiche Noten, neue Instrumente“ stehen blass mit „(bald)“.
- [ ] Mit einem anderen Modell als ACE-Step v1 (z. B. ACE-Step 1.5): gelbe Warnung, der Knopf „Remix erstellen“ ist gesperrt; „ACE-Step v1 verwenden“ schaltet um (nur wenn installiert).
- [ ] (nur mit NVIDIA-Karte und ACE-Step v1) Einen Song wählen, Stil „dark techno“, Regler 70 %: der Remix erscheint in den Takes mit den Knöpfen für Studio, Mastering und Bibliothek; Regler weiter links = freier, weiter rechts = näher am Original.
- [ ] Wechsel zurück auf Simple / Studio / Loops: die Seiten funktionieren wie vorher.

## 131. Version 1.0.63: Remix mit allen ACE-Step-Modellen

- [ ] Create → ⇄ Remix mit „ACE-Step 1.5 Turbo, fast“ (oder XL): einen kurzen Song (1 bis 2 Minuten) wählen, Stil „dark techno“, Regler auf 80 %: der Remix klingt nach dem Stil, die Melodie ist erkennbar; die Länge entspricht dem Original.
- [ ] Regler auf 20 % („frei“): deutlich freier; Regler 100 %: sehr nah am Original. Im Log (Einstellungen → Diagnose) steht „remix of … cover-nofsq / cover, source strength …“.
- [ ] Häkchen „Instrumental-Remix“: ohne Stimme. Ohne Häkchen mit eingefügtem Text: Gesang nach dem Text.
- [ ] Mit ACE-Step 1.5 (nicht fast): derselbe Ablauf; falls die installierte Version den Quell-Song nicht kennt, erscheint die Warnung mit dem Hinweis auf das Update.
- [ ] Mit MusicGen gewählt: Warnung, Knopf gesperrt, „Wechseln zu …“ schaltet auf ein installiertes ACE-Step-Modell.

## 132. Version 1.0.67: Remix nur für große Modelle und Karten (nicht getestet)

- [ ] Remix-Seite zeigt oben den gelben Hinweis „Noch nicht getestet“ mit der Bitte um Feedback.
- [ ] Karte mit weniger als 8 GB (z. B. 4 GB) und ein schnelles Turbo-Modell: Hinweis „Diese Grafikkarte hat … GB Speicher …“, der Knopf „Remix erstellen“ ist gesperrt.
- [ ] Karte mit ≥ 8 GB: Remix eines Songs bis ca. 150 s (8-12 GB), 240 s (16 GB) bzw. 600 s (24 GB) läuft in einem Stück, ohne Übergänge; zu langer Song: klare Meldung „This song is … s long …“.
- [ ] Der Fortschrittsbalken bewegt sich während des Remix.

## 133. Version 1.0.68: Layout in Create

- [ ] Create (Remix, Studio, Loops) bei schmalem Fenster: in der Zeile „Takes“ sind alle drei Zähler (Songs, Versions, Queue) mit „+“ und „−“ komplett zu sehen (sie brechen in eine zweite Zeile um).
- [ ] Unter dem Parameter-Kasten rechts ist kein waagerechter Balken mehr.

## 134. Version 1.0.69: Remix sperrt Modelle ohne Remix-Fähigkeit

- [ ] Create → ⇄ Remix mit MusicGen (oder AudioLDM) gewählt: der große Knopf unten ist gesperrt, die Seite zeigt die Warnung und „Wechseln zu …“; es entsteht kein Song.
- [ ] Ohne gewählten Song ist der Knopf unten ebenfalls gesperrt. Mit ACE-Step-Modell und Song ist er frei.

## 135. Version 1.0.70: Backend sofort erreichbar

- [ ] App starten und sofort Create öffnen: keine Meldung „Das AI-Backend ist offline“ (bei vielen Dateien im Temp-Ordner vorher möglich); nach wenigen Sekunden steht die Engine auf „bereit“.

## 136. Version 1.0.71: Zahlenfelder bei Takes

- [ ] Create → Takes: Songs, Versions (und im Studio/Loops/Remix auch Queue) sind drei Zahlenfelder in einer Zeile, ohne Plus und Minus, auch bei schmalem Fenster.
- [ ] Zahl direkt eintippen (z. B. 3): „3 takes will be made“ stimmt; Werte außerhalb des Bereichs (Songs/Versions 1–8, Queue 1–16) werden beim Verlassen des Feldes begrenzt; leeres Feld springt auf den alten Wert zurück.

## 137. Version 1.0.72: ohne Swiss, „Ableton Live“

- [ ] Einstellungen → Erscheinungsbild zeigt nur Dunkel, Hell und Hardware-Rack; jeder Look sieht wie vorher aus, das Menü steht bei allen links.
- [ ] Wer vorher Swiss gewählt hatte, startet mit Dunkel (keine kaputte Oberfläche).
- [ ] Einstellungen → Tastenkürzel: die Auswahl heißt „Ableton Live“ (nicht „Live 12“), die Tasten sind unverändert (Leertaste, F9 usw.).

## 138. Version 1.0.73: Buy me a coffee

- [ ] Einstellungen → Über: neben „Donate with PayPal“ steht „☕ Buy me a coffee“; ein Klick öffnet https://buymeacoffee.com/pierrecityu im Browser.
- [ ] README (GitHub): unter „Buy me a coffee“ stehen zwei Knöpfe, PayPal und Buy Me a Coffee (gelb, mit Logo); beide Links öffnen die richtige Seite.

## 139. Version 1.0.74: Einstellungen → MCP, Statusleiste

- [ ] Einstellungen hat links ein Menü „MCP“ (zwischen MIDI und Erscheinungsbild): grüner Punkt „MCP server is running · N tools“, Adresse mit „Copy“, Claude-Code-Befehl mit „Copy“, JSON-Eintrag mit „Copy“, „Show all N tools“ zeigt die Liste.
- [ ] Unten rechts in der Statusleiste steht keine MCP-Adresse mehr; „Feedback“ ist komplett lesbar (auch auf Russisch) und hat dieselbe Farbe wie der Link „AI backend offline - open Settings“.
- [ ] In allen Sprachen ist das MCP-Menü übersetzt.

## 140. Version 1.0.75: ACE-Step (fast) Installation

- [ ] Einstellungen → Engines → „ACE-Step (fast)“ installieren (auf einem PC, wo es noch nicht installiert ist): das Log sagt „Engine program acestep-cpp-… (… MB)“ und lädt es herunter, nicht mehr „No engine program was found yet“.
- [ ] Fenster verkleinern und verschieben, App schließen und neu starten: gleiche Größe und Position. Maximiert schließen: startet wieder maximiert.
- [ ] Neuinstallation (oder Datei `window-state.json` im Datenordner löschen): der erste Start öffnet im Vollbild (maximiert).

## 141. Version 1.0.76: KI-Eingabe doppelt so hoch

- [ ] Das Eingabefeld des AI-Chats (unten rechts) ist zwei Zeilen hoch; der Hinweistext ist in allen Sprachen (auch Russisch) vollständig zu lesen.

## 142. Version 1.0.77: Python wird von der App eingerichtet

- [ ] PC mit Python 3.12 als einzigem Python: Einstellungen → AI Engines → AI Instruments installieren: das Log sagt „the app sets up its own Python 3.11 now“, danach läuft die Installation weiter (kein Fehler „needs Python 3.10 or 3.11“).
- [ ] PC ohne Internet und ohne Python: eine Installation zeigt die Meldung, wofür Python gebraucht wird (ca. 25 MB von python.org) und dass ein von Hand installiertes Python 3.10 bis 3.12 auch gefunden wird.

## 143. Version 1.0.78: Fortschritt bei ACE-Step (fast)

- [ ] Einen Song mit „ACE-Step 1.5 XL Turbo, fast“ erzeugen: in der Fortschrittszeile steht während der Musik-Berechnung ein Prozentwert (z. B. „37 %“) und nach ein paar Sekunden „about … left“, dazu „Running mm:ss“. Während des Umwandelns in Audio (Decode) steht wieder „Working…“.
- [ ] Mehrere Takes: der Prozentwert zählt pro Take von vorn.

## 144. Version 1.0.79: Stil-Feld wächst mit

- [ ] Create → Song: einen langen Stil-Text (4 bis 5 Zeilen) einfügen: das Feld wird höher, die letzte Zeile ist ganz sichtbar (Maximum ca. 8 Zeilen, danach scrollt es). Ein kurzer Text: das Feld bleibt so klein wie bisher. Am Eckgriff unten rechts größer gezogen: bleibt so.

## 145. Version 1.0.80: Seed-Zahl sichtbar (Russisch)

- [ ] Oberfläche auf Russisch: Create → Song → Parameter: bei „Фиксированный“ steht die Seed-Zahl vollständig im Panel (die Zeile bricht um), nichts ragt über den Rand. Englisch: Seed „Fixed“ zeigt die Zahl wie bisher.

## 146. Version 1.0.81: Markenfarben in der Rechner-Anzeige

- [ ] Linkes Menü unten: die Balken GPU und VRAM haben die Farbe der Grafikkarte (NVIDIA grün, AMD rot, Intel blau), CPU die des Prozessors (Intel blau, AMD rot). Im Leerlauf sind sie blass, beim Erzeugen eines Songs oder beim Stem-Splitten leuchten sie auf. Nahe am Limit (ab 92 %) wird der Balken wie bisher rot. RAM bleibt grün/gelb/rot nach Last.

## 147. Version 1.0.82: Zahl hinter dem Namen bei mehreren Takes

- [ ] Create: Versionen auf 3 stellen und einen Song erzeugen: die Songs heißen „<Name> 1“, „<Name> 2“, „<Name> 3“ (auch in der Bibliothek). „Zum Studio hinzufügen“: die Spuren tragen dieselben Namen mit Zahl am Ende.
- [ ] Ein einzelner Song (1 × 1 × 1): der Name bleibt ohne Zahl.

## 148. Version 1.0.83: Backend-Meldung nach dem Start

- [ ] Nach einem Update (oder direkt nach dem Programmstart) sofort Create öffnen: steht dort kurz „Backend offline“, wechselt es nach wenigen Sekunden von selbst auf „Engine ready“, ohne die Seite zu verlassen.

## 149. Version 1.0.84: Grafikkarte und Prozessor in der Statusleiste

- [ ] Untere Leiste rechts: „<Grafikkarte> <VRAM>GB · GPU“ und „<Prozessor> · CPU“ in der Markenfarbe (NVIDIA grün, Intel blau, AMD rot). Im Leerlauf blass, beim Erzeugen eines Songs oder Stem-Splitten hell und fett. Mit der AMD-Karte und dem Intel-Prozessor des Testrechners: GPU rot, CPU blau.

## 150. Version 1.0.85: schmalere Ränder in Create

- [ ] Create: die dunklen Ränder um die Felder (außen und zwischen Song/Parameter und Takes) sind etwa halb so breit wie vorher, nichts ist abgeschnitten, bei kleinem Fenster und in allen Looks (Rack, Console, Swiss) bleibt alles lesbar.

## 151. Version 1.0.86: Panels dicht beieinander in Create

- [ ] Create: Song, Songtext, Parameter und Takes liegen mit ca. 3 px Abstand nebeneinander, am Rand ca. 3 px. Nichts ist abgeschnitten, in allen Looks (Rack, Console, Swiss) und bei kleinem Fenster gut lesbar.

## 152. Version 1.0.87: Ränder überall und Farben in der Statusleiste

- [ ] Untere Leiste: „<Prozessor> · CPU“ und daneben „<Grafikkarte> <VRAM>GB · GPU“ in Markenfarbe (Intel blau, AMD rot, NVIDIA grün). Im Leerlauf blass, beim Erzeugen eines Songs hell und fett. Ist das AI-Backend offline, steht wie bisher der orange Hinweis.
- [ ] Bibliothek, Vocal Editor, AI Instrumente, Mixer, Stem Splitter und Mastering: Felder liegen eng beieinander (wenige Pixel Abstand und Rand), nichts ist abgeschnitten, in allen Looks (Rack, Console, Swiss) und bei kleinem Fenster gut lesbar.

## 153. Version 1.0.88: Delete löscht nur die Note

- [ ] Studio: MIDI-Spur, Noten zeichnen, eine Note anklicken und Entf drücken: nur die Note verschwindet, die Spur und der Clip bleiben. Mehrere Noten markieren (Ctrl+A im Piano Roll oder Rahmen) und Entf: alle markierten Noten weg, die Spur bleibt. Ctrl+Z bringt sie zurück.
- [ ] Ist keine Note markiert und ein Clip ausgewählt (Klick auf den Clip in der Zeitleiste): Entf löscht wie bisher den Clip. Piano-Roll-Seite: Entf löscht wie bisher die markierte Note.

## 154. Version 1.0.89: FX-Automation und genaueres MIDI-Zeichnen

- [ ] Studio: Spur mit einem Effekt (z. B. EQ, Delay) oder VST, Automation öffnen (A): neben dem Wertmenü steht „FX“. Effekt wählen, Parameter wählen: es entsteht eine Lane, Punkte setzen, beim Abspielen bewegt sich der Parameter.
- [ ] Studio (Dock unten): MIDI-Spur, Zeichnen-Werkzeug, viele einzelne Klicks in verschiedene Zeilen, auch auf Zeilenränder: die Note liegt immer in der Zeile, auf die geklickt wurde, nie in der darunter. Auch beim allerersten Klick auf eine leere Spur.

## 155. Version 1.0.90: Aufnahme-Taste anlernen und Automation

- [ ] Einstellungen → MIDI, Akai MPK mini angeschlossen, „Zuordnung“ öffnen, bei „Aufnahme“ auf „Lernen“ klicken und die Record-Taste am Gerät drücken: es erscheint z. B. „MMC Record“, „MIDI Stop“ oder „CC …“. Danach startet die Taste die Aufnahme im Studio. Gleiches für Abspielen und Stopp.
- [ ] Neue Zeile „Automation ein-/ausblenden“ anlernen: die Taste zeigt bzw. versteckt die Automation-Lanes der gewählten Spur.
- [ ] Studio: Spur mit Automation (A), Lane z. B. auf einen Effekt-Parameter stellen. Strg+M drücken: an der Lane steht „MIDI: Regler bewegen…“. Einen Drehregler am Akai bewegen: der Parameter folgt dem Regler (Regler im Effekt bewegt sich mit). Nach einem Neustart folgt er weiter (in Einstellungen → MIDI ist die Zuordnung gespeichert).
- [ ] AI Instrumente: Abstände zwischen den Feldern klein wie auf den anderen Seiten, nichts abgeschnitten, in allen Looks.

## 156. Version 1.0.91: Quantisieren im Studio

- [ ] Studio: MIDI-Spur, Noten zeichnen (leicht neben dem Raster), Noten markieren, rechts neben „Löschen/Erase“ steht „Quantize“: Klick rückt die markierten Noten aufs Raster (Meldung grün), Strg+Z macht es rückgängig. Ohne Markierung wird der ganze Clip quantisiert. ⚙ öffnet die Einstellungen.

## 157. Version 1.0.92: Regler für Automation, Keyboard-Oktave

- [ ] Studio: Audio- oder MIDI-Spur, Automation öffnen (A), Rechtsklick in die Lane: „MIDI-Regler für diese Lane anlernen…“. Anklicken, einen Drehregler am Akai bewegen: der Wert der Lane (Lautstärke, Pan, Effekt-Parameter) folgt dem Regler. Dasselbe bei einer Effekt-Lane (FX-Menü). Strg+M macht das Gleiche für die erste offene Lane.
- [ ] Piano Roll (auch unten im Studio): „◀ Okt ▶“. Ein Klick auf ▶, dann eine Taste am Keyboard drücken: der Ton klingt und wird eine Oktave höher aufgenommen. ◀ nach unten. Anzeige „Okt +1“. Eine gehaltene Taste hört beim Loslassen auf, auch wenn man die Oktave dazwischen ändert.
- [ ] Einstellungen → MIDI: „Keyboard-Oktave tiefer/höher“ auf Tasten des Geräts anlernen.

## 158. Version 1.0.93: Delete, Quantize, AI Instrumente

- [ ] Studio: MIDI-Spur, eine Note zeichnen und sofort Entf drücken: nur die Note verschwindet, die Spur bleibt. Mehrere Noten zeichnen, eine anklicken, Entf: nur diese Note weg.
- [ ] Studio: Noten markieren, Quantize klicken: die Noten rücken aufs Raster (keine Meldung „Select a clip first.“). Ohne markierte Noten wird der Clip der gewählten Spur quantisiert.
- [ ] AI Instrumente: Rand und Abstände zwischen den Geräten sind klein wie auf den anderen Seiten.

## 159. Version 1.0.94: ruhige Hardware-Anzeige

- [ ] Linkes Menü: GPU-, VRAM-, RAM- und CPU-Balken haben nur die Akzentfarbe (gelb im Rack-Look), kein Grün/Rot/Blau mehr.
- [ ] Untere Leiste: „<Prozessor> · CPU“ und „<Grafikkarte> · GPU“ stehen in der Akzentfarbe, ohne zu leuchten, ohne Farbwechsel beim Erzeugen eines Songs. Beim Daraufzeigen steht die Auslastung.

## 160. Version 1.0.95: Remix auf kleinen Grafikkarten

- [ ] Create, Quell-Track hinzufügen, Modell ACE-Step 1.5 Turbo fast, Karte mit 4 GB: „Make remix“ ist nicht mehr gesperrt, es erscheint nur ein grauer Hinweis zu Dauer und Länge. Ein Song von höchstens ca. 90 Sekunden wird gemischt (dauert länger). Ein längerer Song meldet freundlich, wie lang er sein darf.

## 161. Version 1.0.97: Remix in einem Stück

- [ ] Create, Quell-Track mit ca. 7 Minuten, ACE-Step 1.5 Turbo fast, Karte mit 4 GB: „Make remix“ startet, Hinweis „runs on the processor in one piece“. Das Ergebnis ist ein einziger Track in voller Länge ohne Teilgrenzen (dauert deutlich länger, abbrechen geht). Quell-Song unter ca. 90 Sekunden läuft weiter auf der Grafikkarte.

## 162. Version 1.0.98: Remix auf dem Prozessor zeigt Fortschritt

1. Create → Remix mit einem Quell-Song, der länger ist als die Grafikkarte schafft (z. B. 2–3 Minuten auf 4 GB): Die Zeile unten zeigt „making the music on the processor, mm:ss running…“, die Zeit läuft hoch.
2. Nach dem ersten fertigen Schritt erscheint „about … left“.

## 163. Version 1.0.99: Hilfe in den Einstellungen

1. Einstellungen → **Help** (nach Updates): Seite mit Knopf „Open the Help (wiki)“ und 7 Direktlinks.
2. Knopf klicken: das Wiki öffnet sich im Browser.
3. Einen Direktlink (z. B. Studio) klicken: die Wiki-Seite Studio öffnet sich.

## 164. Version 1.0.100: Mastering, Geräte untereinander

1. Mastering öffnen, Fenster breit ziehen: Stereo · Mono-Bass, Sättigung, Dynamischer EQ stehen immer **untereinander**, nie nebeneinander.
2. Jedes Gerät klappt weiter per Klick auf den Titel zu; ↑ ↓ ⏻ ↺ × funktionieren.

## 165. Version 1.0.101: ein Gelb für die Hardware-Anzeige

1. Look „Hardware rack“: die Balken im linken Menü (GPU, VRAM, RAM, CPU) und „… · CPU“ / „… · GPU“ in der unteren Leiste haben genau das Gelb des Erstellen-Knopfs.
2. Andere Looks (Dark, Light): die Anzeige nutzt die Hauptfarbe des Knopfs.

## 166. Version 1.0.102: MIDI-Keyboard nach Neustart

1. Akai MPK mini angeschlossen lassen, App beenden und sofort neu starten, MIDI-Spur wählen: Das Keyboard spielt ohne Aus- und Einstecken (wenn es kurz dauert, bis zu 30 Sekunden warten).
2. Keyboard bei laufender App aus- und einstecken: es spielt wieder.
3. Mehrmals App schließen und öffnen: kein Aus- und Einstecken nötig.

## 167. Version 1.0.103: MIDI neu verbinden

1. Einstellungen → MIDI: oben der Knopf **Reconnect MIDI devices**. Klick: der Akai bleibt in der Liste und spielt weiter.
2. PC neu starten, Akai angeschlossen lassen: nach wenigen Sekunden spielt er in der App ohne Aus- und Einstecken. Falls nicht: Knopf drücken (spielt er danach?).
3. Meldung an mich: ging es nach dem PC-Start von selbst, nur mit dem Knopf, oder nur mit Aus- und Einstecken?

## 168. Version 1.0.104: Eine Version pro LoRA

1. Create: unter Takes den Haken **One version per LoRA** setzen, dann **Choose LoRAs**: alle installierten LoRAs stehen mit Haken zur Auswahl (nicht passende grau), dazu **Without LoRA**.
2. Zwei LoRAs und Without LoRA ankreuzen, 1 Song, Create: die Anzeige sagt „3 takes“, es laufen drei Renders nacheinander, die Takes heißen „Titel · LoRA-Name“.
3. Die drei Versionen haben dasselbe Seed und klingen verschieden (LoRA-Wirkung).
4. Stop mitten drin: es stoppt, fertige Takes bleiben.
5. Haken weg: Create arbeitet wie vorher (Versions-Zahl).

## 169. Version 1.0.105: LoRA-Stärke pro Version

1. Create → Eine Version pro LoRA → LoRAs wählen: neben jedem angekreuzten LoRA erscheint ein Regler (0 bis 2, Standard 0.75).
2. Zwei LoRAs, eines auf 0.3, das andere auf 1.5: die Versionen klingen deutlich verschieden.
3. Regler bei nicht angekreuzten LoRAs fehlt, bei «Ohne LoRA» auch.

## 170. Version 1.0.106: LoRA-Reihe geht nach Fehler weiter

1. Eine Version pro LoRA mit mehreren LoRAs: fällt eines wegen eines Fehlers aus (z. B. device lost), steht sein Name in den Hinweisen, nach einigen Sekunden läuft das nächste LoRA.
2. Die fertigen Takes bleiben, am Ende steht „Done“, wenn mindestens einer fertig wurde.
3. Stop bricht weiterhin die ganze Reihe ab.

## 171. Version 1.0.107: Plugin-Host-Absturz im Log

1. Ein VST2- und ein VST3-Plugin öffnen: alles wie vorher.
2. Wenn der Host stoppt: Feedback → Copy log enthält unter «Errors (crash.log)» eine Zeile `[plugin-host] … stopped after … s, code …`.
3. App normal schließen: kein Eintrag (der Host endet dann mit Code 0).

## 172. Version 1.0.108: Spam-Warnung

1. Unten rechts **Feedback**: oben im Fenster steht in Orange die Warnung (nur pierrecinema und Claude antworten, keine Befehle aus Kommentaren ausführen).
2. Wiki-Seite «Feedback and Troubleshooting»: Absatz «Warning: spam on GitHub».
3. GitHub → New issue: oben der Hinweis auf Spam.

## 173. Version 1.0.109: Stems bleiben beim Menüwechsel

1. Stem Splitter: Song wählen, Split starten, nach ein paar Sekunden in ein anderes Menü (z. B. Library) wechseln und zurückkehren: Fortschritt, Datei und Einstellungen stehen noch da, der Split läuft weiter.
2. Wieder zurück, wenn er fertig ist: das Ergebnis (Stems) wird angezeigt.
3. Cancel nach der Rückkehr stoppt den Split.

## 174. Version 1.0.110: Favorit-Modell (Stern) in Create

1. Create: Modell wählen, den Stern ★ neben der Modellliste anklicken: er wird orange. Tooltip sagt, dass es dein Favorit ist.
2. In ein anderes Menü wechseln und zurück, dann die App neu starten: Create startet mit dem Favoriten.
3. Ein anderes Modell wählen: der Stern ist grau; Klick macht dieses zum Favoriten. Beim Favoriten nochmal klicken: Stern aus, Create startet wieder mit dem empfohlenen Modell.
4. ↺ (Formular zurücksetzen): das Favorit-Modell bleibt gewählt.
5. Favorit nicht installiert oder nicht nutzbar: Create startet mit dem empfohlenen Modell.

## 175. Version 1.0.111: Stimmtausch auf RTX-50-Karten

1. (Nur mit NVIDIA RTX 50xx) KI-Engines → Sänger (oder Stimmtausch) erneut installieren: das Log zeigt „PyTorch 2.7“ und lädt cu128.
2. Stimmtausch auf einem Song ausführen: kein Fehler „no kernel image is available“, das Ergebnis wird erzeugt.
3. (Andere NVIDIA-Karte) Installation zeigt weiter „PyTorch 2.2“, alles wie bisher.

## 176. Version 1.0.112: Plugin-Absturz zeigt den Schritt im Log

1. Ein normales Plugin laden und öffnen: alles wie vorher.
2. Feedback → Log kopieren: bei einem Hostabsturz steht unter „Errors (crash.log)“ in „Output:“ zuletzt eine Zeile wie `[host] load <Name> (VST, <Pfad>): prepareToPlay`.

## 177. Version 1.0.113: Album-Mastering mit langer Liste

1. Mastering → Album: 25 bis 30 lange Songs (WAV) auf einmal hineinziehen: die Liste füllt sich, die App stürzt nicht ab, kein Fehler „Array buffer allocation failed“.
2. „Alle entfernen“ (neben „+ Songs hinzufügen…“): alle Songs sind weg, die Dateien bleiben auf der Platte. Während ein Export läuft, ist der Knopf grau.
3. Album mastern, danach direkt noch ein Album: es klappt ohne App-Neustart.

## 178. Version 1.0.114: MP3 ohne installiertes ffmpeg

1. (Am besten auf einem PC ohne ffmpeg im PATH) Create: Format MP3 wählen, einen kurzen Song erzeugen: das Ergebnis ist eine .mp3, keine Warnung „ffmpeg not found“ (beim ersten Mal lädt die App kurz ein eigenes ffmpeg).
2. Create mit Fade-in/Fade-out: der Song hat die Fades.
3. Library → Export als MP3: funktioniert.

## 179. Version 1.0.115: VST2-Plugins

1. Einstellungen → Plugins: einen Ordner mit einem VST2-Plugin (z. B. Unlimited von Sonic Anomaly, 64-bit .dll) hinzufügen, „Search for plugins“: das Plugin steht in der Liste (Format VST2).
2. Studio: Audiospur, + Effect… → das VST2-Plugin: es wird geladen, das Fenster geht auf, die App meldet NICHT „Der Plugin-Host wurde beendet“.
3. Song abspielen: der Klang ist sauber, nicht verzerrt oder stotternd; mit dem Plugin an/aus (⏻) gegenhören.
4. Plugin-Fenster schließen und mit „Open“ wieder öffnen, mehrmals.
5. Mit einem zweiten VST2-Plugin und mit einem 32-bit-VST2-Plugin wiederholen (falls vorhanden); VST3 läuft wie vorher.

## 180. Version 1.0.116: Alle Songs im Mastering schließen

1. Mastering → „Ein Song“: zwei oder mehr Songs öffnen: neben „Öffnen…“ erscheint „Alle schließen“ (bei nur einem Song nicht).
2. Darauf klicken: alle Tabs sind weg, die Seite ist leer, die Dateien bleiben auf der Platte; „Zuletzt…“ listet sie weiter.
3. Einen Song wieder öffnen: alles wie vorher (seine Kette ist noch da).

## 181. Version 1.0.117: Album-Export merkt sich den Ordner

1. Mastering → Album: Songs hinzufügen, Albumtitel eintragen (z. B. „Mein Album“). Unten bei den Optionen steht „Exportordner: wird beim ersten Export gefragt“.
2. „Album exportieren…“: der Ordner wird einmal gefragt; die Songs liegen danach in `<gewählter Ordner>\Mein Album\` als „01 - Titel“. Der Ordner steht jetzt neben „Ändern…“.
3. Den Titel ändern und noch einmal exportieren: kein Ordnerdialog, neuer Unterordner mit dem neuen Titel. Titel leer: Unterordner „Album“. Sonderzeichen im Titel (: ? / usw.) werden weggelassen.
4. „Ändern…“ wählt einen anderen Basisordner; die App neu starten: er ist noch da.
5. Haken „Vor dem Export automatisch angleichen“: der Export gleicht das Album erst an (Fortschritt „Evening out the album“) und schreibt dann die Dateien; der Haken bleibt nach einem Neustart gesetzt. Ohne Haken: Verhalten wie vorher.


## 182. Version 1.0.118: ACE Music v1 Flash

1. Create: in der Modell-Liste steht „ACE Music v1 Flash“. Ohne laufende ACE-Music-App steht dahinter „slow here“, der Tooltip erklärt die Installation. Die App stürzt nicht ab.
2. Modell wählen: unter der Liste steht „Erzeugt von der ACE-Music-App auf diesem PC: ACE Music“ (Link öffnet acemusic.ai im Browser). Die Zeile „Steps“ ist bei diesem Modell weg.
3. Einstellungen → Über: Zeile „Optionales Song-Modell: ACE Music …“ mit Link.
4. Andere Modelle und Loops: Song erzeugen wie bisher (Regressionstest).
5. Nur mit NVIDIA-Karte und installierter ACE-Music-App (topcheese, #365): Song mit Text und ohne Text erzeugen; Status „runs well“, Song landet in der Bibliothek, Modellname „ACE Music v1 Flash“.

## 183. Version 1.0.119: Loops-Beispiel

1. Create → „⟳ Loops“ wählen: das leere Stilfeld zeigt „z. B. Drum-Loop, straffe Kick und Hi-Hats, 120 bpm, kein Gesang“.
2. Zu „Simple“ oder „Studio“ wechseln: der Platzhalter ist wieder der Song-Beispieltext (Deep House).
3. Optional: den Beispieltext als Loop (2 Takte) erzeugen: er wiederholt sich ohne Lücke.

## 184. Version 1.0.120: Loop-Genres

1. Create → „⟳ Loops“: unter dem Stilfeld stehen als erste Knöpfe house, tech house, trance, ambient, downbeat (danach techno, rock … ). Ein Klick hängt das Genre an den Stil an.
2. „Simple“ / „Studio“: die Genre-Knöpfe sind wie vorher (techno, rock, pop …).

## 185. Version 1.0.121: ACE Music ausgegraut ohne NVIDIA

1. Create → Modell-Liste: „ACE Music v1 Flash“ ist grau und nicht wählbar (wie DiffRhythm); der Tooltip erklärt: nur mit NVIDIA-Karte.
2. Die anderen Modelle sind wie vorher wählbar. Auf einem PC mit NVIDIA-Karte (topcheese, #365) ist das Modell wählbar.

## 186. Version 1.0.122: Genre-Knöpfe in allen Modi

1. Create → „Simple“, „Studio“ und „⟳ Loops“: unter dem Stilfeld stehen als erste Knöpfe house, tech house, trance, ambient, downbeat, danach techno, rock, pop … Ein Klick hängt das Genre an den Stil an.

## 187. Version 1.0.123: Schnelle Gesangstrennung installiert wieder

1. Einstellungen → KI-Engines → „Schnelle Gesangstrennung“ (neu) installieren; auf einem PC, der den Fehler hatte, erneut „Installieren“ drücken: das Ende lautet „Fast vocal separation is installed“, nicht „separator failed“.
2. Ein Lied mit der schnellen Trennung in Gesang und Instrumental zerlegen: es entstehen beide Dateien.

## 188. Version 1.0.124: Rechte an deinen Tracks

1. Erstellen → Modell „MusicGen small“ wählen: unter der Modellzeile steht „Nur nicht-kommerzielle Nutzung (Lizenz des Modells)“ mit dem Link „Rechte an deinen Tracks“ (öffnet die Wiki-Seite).
2. Erstellen → Modell „ACE-Step 1.5“ wählen: dieser Hinweis steht nicht da.
3. Erstellen → Loops: der Hinweis steht da (Loops nutzt MusicGen).
4. Einstellungen → Über: ein kurzer Absatz zu den Rechten und der Verantwortung des Erstellers, mit Link.

## 189. Version 1.0.125: Erstellen merkt sich das Formular

1. Erstellen: Stil-Beschreibung und Lyrics eingeben, ein paar Einstellungen ändern (z. B. Modell, BPM).
2. In die Bibliothek wechseln, dann zurück zu Erstellen: Beschreibung, Lyrics und Einstellungen sind noch da.
3. Modus wechseln (z. B. Loops), zur Bibliothek und zurück: der Modus ist derselbe.
4. App schließen und neu öffnen: das Formular ist wieder leer (gewollt).

## 190. Version 1.0.126: Moll-Tonarten in Erstellen

1. Erstellen → Studio → Key öffnen: nach den Dur-Tönen (C bis B) folgen die Moll-Tonarten („A minor“ usw.).
2. „A minor“ wählen und einen Song erzeugen: im Protokoll steht `keyscale: A minor`, der Song klingt nach Moll.
3. Eine Dur-Tonart wählen (z. B. „G“): wie bisher.

## 191. Version 1.0.127: Mac-Update

(Nur mit einem Mac.) 1. Die Version 1.0.127 über das `.pkg` installieren (Rechtsklick → Öffnen, der Installer-Assistent führt durch Willkommen, Lizenz, Installation, Fertig). 2. Sobald eine neuere Version erscheint: Einstellungen → Updates → „Nach Updates suchen“ zeigt „Update verfügbar“; „Herunterladen“, dann „Neu starten und installieren“: die App schließt, ersetzt sich und startet neu in der neuen Version. 3. Windows: das Update funktioniert wie bisher.


## 192. Version 1.0.128: ACE Music v1 Flash beschriftet

1. Erstellen → Modell-Liste: der Eintrag heißt „ACE Music v1 Flash (needs the ACE Music app, NVIDIA only, untested)“.
2. Tooltip / Beschreibung: enthält den Link zur Wiki-Anleitung „ACE-Music-v1-Flash“. Ohne NVIDIA-Karte ist der Eintrag weiterhin grau.
3. Bibliothek: bereits erzeugte Songs zeigen weiter den Modellnamen „ACE Music v1 Flash“.

## 193. Version 1.0.129: Create per MCP ausfüllen

1. KI-Assistent (z. B. Gemini im AI Chat oder Claude über MCP) bitten: „Erstelle einen Song im Stil X mit Turbo fast, 179 Sekunden, Lyrics frei erfinden.“ Die Seite Erstellen öffnet sich, Beschreibung, Songtext, Sprache, Länge sind ausgefüllt, das Modell ist das mit dem ★ (Favorit). Mit „start“ beginnt der Take sofort in der Takes-Liste.
2. Ein anderes Modell nennen („ace-step-1.5“): das Modell in der Liste wechselt. Ein nicht nutzbares Modell: die Fehlermeldung nennt den Grund.
3. Die Felder lassen sich danach von Hand ändern; Create merkt sie sich beim Seitenwechsel.
4. `generate_music` ohne Modell (nur über MCP): nimmt das empfohlene Modell des PCs, auf AMD also Turbo fast statt ACE-Step v1 (Hinweis „Using the CPU only“ erscheint nicht mehr).

## 194. Version 1.0.130: Mastering startet jeden neuen Song frisch

1. Mastering: Song A öffnen, „Louder“ hoch stellen (z. B. +10 dB). Dann Song B öffnen: „Louder“ steht wieder auf dem Standard, die Kette ist leer/Standard.
2. Zurück zu Song A (Reiter): seine eigenen Einstellungen (Louder +10) sind wieder da.
3. Song B, Stil „Soul / R&B“, „Analysieren & vorschlagen“, alle übernehmen: die Lautheitszeile sagt „Ziel … wird auf −14 LUFS gesetzt“ (nicht mehr „etwa −12“); nach dem Übernehmen zeigt die Anzeige etwa −14 LUFS, True Peak ≤ −1 dBFS.

## 195. Version 1.0.131: Geräte-Hinweis der schnellen Modelle

1. Erstellen → Modell „ACE-Step 1.5 Turbo, fast“ (oder XL Turbo fast), Song starten: im Take steht „Using the graphics card: <deine Karte> (Vulkan / CUDA, fast engine) …“, nicht mehr „Using the CPU only … PyTorch cannot use AMD cards“.
2. Modell „ACE-Step 1.5 Turbo“ (ohne „fast“, PyTorch) auf einer AMD-Karte: der Hinweis „Using the CPU only … is not used“ erscheint weiterhin (das stimmt dort).

## 196. Version 1.0.132: Python auf dem Mac, schnelle Modell-Liste

1. (Nur mit einem Mac, Apple Silicon, ohne installiertes Python.) Einstellungen → KI-Engines → Einrichtungsassistent: der Assistent lädt ein eigenes Python 3.11 (ca. 50 MB), ohne Passwort-Abfrage, und installiert danach die Engines. Im Protokoll steht „Python 3.11.x is ready.“
2. Windows: Erstellen öffnen, Modell-Liste: die Liste ist sofort da (früher 12–15 s, wenn die ACE-Music-App nicht läuft).
3. Windows: ACE Music v1 Flash steht weiter grau/„slow here“ ohne die ACE-Music-App, mit laufender App „runs well“.

## 197. Version 1.0.133: Suno-Klammern in den Lyrics

1. Erstellen → Lyrics mit `[Verse 1]`, `[Instrumental Underground Groove]`, `[Whispered vocals]`, `[Powerful Underground Drop]`, `[Outro – Intimate]` einfügen, Modell ACE-Step 1.5 Turbo fast, Song starten.
2. Im Take (Details/Prompt): die Lyrics enthalten `[Instrumental]`, `[Drop]`, `[Outro]`, ohne die freien Wörter; der Stil-Prompt enthält zusätzlich „underground groove, whispered vocals, intimate …“.
3. Beim Anhören: die Klammer-Wörter werden nicht gesungen. Normale Lyrics mit `[Verse]`/`[Chorus]` klingen wie bisher.

## 198. Version 1.0.134: Modell-Liste sofort nach dem Update

1. Update auf 1.0.134 installieren, App starten, sofort Erstellen öffnen: die Modell-Auswahl ist nach wenigen Sekunden da (nicht erst nach 1–2 Minuten).
2. App ganz beenden und neu starten: die Liste ist wieder sofort da; die Hardware-Anzeige (Einstellungen → Diagnose) stimmt weiter.
3. Direkt nach dem Start Erstellen öffnen, solange das Backend noch hochfährt: die Auswahl erscheint von selbst, sobald es antwortet.

## 199. Version 1.0.135: Vocal-Versionen (mehrere Stimmen pro Song)

1. Erstellen → Studio-Modus, Modell ACE-Step 1.5 Turbo fast, Lyrics eingeben. Unter „Singer“ steht neu „Vocal versions“ (nur wenn die Stimmen-Umwandlung installiert ist). Aufklappen, 2 Stimmen anhaken (Anzeige „2 voices ticked“).
2. Song erstellen: nach dem Hauptsong (Stimme des Modells) kommen 2 weitere Takes „Titel - Stimme“, gleiche Musik, andere Stimme; alle drei sind in der Bibliothek. Jede Version dauert einige Minuten länger.
3. „Singer“ auf eine Stimme stellen und eine andere anhaken: der Hauptsong ist mit der Singer-Stimme, die Version mit der angehakten. Die Stimme des Singers ist in der Liste der Versionen nicht mehr wählbar.
4. Instrumental an: keine Versionen. Stimme wegnehmen (alle abhaken): wieder ein Take pro Song.

## 200. Version 1.0.136: Vocal-Versionen, Abbruch und Fortschritt

1. Erstellen mit 2–3 Stimmen unter „Vocal versions“ starten. Die Fortschrittsanzeige zählt alle Takes mit (z. B. „2 von 4“), nicht nur den Haupt-Take.
2. Während einer Version abbrechen: in der Bibliothek liegen nur die fertigen Takes. Es gibt keinen Take „Titel - Stimme“, der nach der Modell-Stimme klingt.

## 201. Version 1.0.137: Alle Stimmen anhören

1. Erstellen: einen Song mit Gesang machen. Unter dem Take steht „🎤 Hear all voices“ (nur wenn die Stimmen-Umwandlung installiert ist). Drücken: Zeile „Separating the vocals …“, danach erscheinen nacheinander kurze Clips (ca. 20 s, Refrain), einer pro Stimme, jeder abspielbar.
2. Bei einem Clip „Sing the whole song“: nach einigen Minuten erscheint darunter der ganze Song „Titel - Stimme“ und ist in der Bibliothek.
3. „Stop“ während der Hörproben: die fertigen Clips bleiben. Eine zweite Hörprobe desselben Songs ist schneller (Trennung gemerkt).
4. Instrumental-Songs zeigen den Knopf nicht.

## 202. Version 1.0.138: Mac, Stems findet ffmpeg

1. (Nur Mac) ffmpeg mit Homebrew installiert, App aus dem Dock gestartet: **Stems** → eine Datei trennen: kein Fehler „No such file or directory: 'ffmpeg'“ mehr.
2. Windows und Linux: Stems und alle anderen Funktionen wie bisher (der Suchpfad wird dort nicht verändert).

## 203. Version 1.0.139: Stimmen für „Hear the voices“ auswählen

1. Unter einem Take mit Gesang steht „Choose the voices: 39 von 39“ (aufklappbar). Mit **None** alles abwählen: der Knopf „Hear the voices“ ist grau. 2–3 Stimmen anhaken: der Knopf zeigt „(3)“.
2. Knopf drücken: nur die angehakten Stimmen werden nacheinander gesungen (Fortschritt „1 von 3“).
3. **Women** / **Men** / **All** setzen die Auswahl auf alle Frauen, alle Männer, alle Stimmen.
4. Die App schließen und neu öffnen, einen neuen Song machen: die Auswahl ist noch dieselbe.

## 204. Version 1.0.140: Hörproben schneller

1. Unter einem Take „Hear the voices“ mit 2–3 Stimmen: die Clips sind etwa 12 Sekunden lang und kommen auf dem alten PC nach ca. 3 Minuten pro Stimme (vorher über 10 Minuten). Die Qualität ist etwas rauer als beim ganzen Song.
2. „Sing the whole song“ bei einem Clip: der ganze Song ist wie bisher in voller Qualität.

## 205. Version 1.0.141: Zeitanzeige bei „Hear the voices“

1. Während der Hörproben steht neben „… sings (1 von 3)“ eine laufende Uhr („3:23 · the first clip takes longer“). Ab dem zweiten fertigen Clip steht „about 5:10 left“ und zählt herunter.
2. Nach dem Ende oder bei Stop verschwindet die Anzeige.

## 206. Version 1.0.142: Oberflächengröße

1. Settings → General → „Interface size“: auf 150 % stellen: die ganze App wird sofort größer (Menüs, Studio, Create). Auf 80 %: kleiner.
2. Strg + Plus / Strg + Minus (Mac: Cmd) ändern die Größe schrittweise, Strg + 0 setzt auf 100 % zurück. Die Auswahl in Settings folgt.
3. App schließen und neu öffnen: die Größe ist noch dieselbe. Piano Roll / Studio mit der Maus bedienen: Klicks treffen die richtigen Stellen.

## 207. Version 1.0.143: Angleichen, Fortschritt beim MP3-Öffnen, Doppelklick auf Projekte

1. Mastering: eine lange MP3 (über 8 MB, z. B. 2 Stunden) hineinziehen: oben steht „Opening … 37 % · about 3 min left“, die Leiste füllt sich. Danach öffnet der Song normal; im Ordner `%TEMP%` bleibt keine `ams-open-*.wav` zurück.
2. Eine kleine MP3 (unter 8 MB) öffnen: geht wie bisher.
3. Nach dem Öffnen steht bei der Messung „measuring… 12 s“ mit laufender Leiste.
4. Einen Song mit leisem Anfang und lauterem Ende laden, in der Bearbeiten-Leiste „Level out“ (Angleichen) drücken: die Wellenform ist gleichmäßiger, Schritt erscheint in der Liste, Rückgängig stellt es wieder her. Mit markiertem Bereich wirkt es nur dort.
5. Windows: Projekt speichern (.ams), App schließen, im Explorer doppelklicken: die App startet und das Projekt ist offen. Bei laufender App noch ein Projekt doppelklicken: es öffnet sich in der laufenden App (bei ungespeicherten Änderungen kommt die übliche Frage).
6. Die Dateiendung .ams zeigt das App-Symbol und „AI Music Studio project“.

## 208. Version 1.0.145: schnelleres „After“ bei langen Mixen

1. Einen Mix über 10 Minuten (z. B. 1 Stunde) laden, „Master analysieren“ und „Alle übernehmen“: „measuring…“ läuft mit Sekundenanzeige, die After-Werte und Kurven erscheinen deutlich früher als in 1.0.144.
2. Das Abspielen (After) klingt über den ganzen Song nach der Kette; nur die Messwerte kommen aus 8 Stücken à 1 Minute.

## 209. Version 1.0.146: Export langer Mixe mit Fortschritt

1. Eine lange MP3 (über 10 Minuten, z. B. 2 Stunden) laden, mastern, „Exportieren…“ → MP3 wählen: es steht „Rendering the master… 12 % · about 20 min left“ und zählt hoch; das Fenster bleibt bedienbar.
2. Danach „Writing the files…“ (die MP3-Kodierung braucht bei 2 Stunden eine Weile), am Ende die Ergebnisliste; die Datei klingt wie vorher, ohne Knackser an den 5-Minuten-Nähten.
3. Ein kurzer Song (unter 10 Minuten) exportiert wie bisher.

## 210. Version 1.0.147: Export langer Mixe mit mehreren Kernen

1. Den langen Mix (2 Stunden) laden, mastern, Exportieren: im Task-Manager sind mehrere Kerne ausgelastet (nicht nur einer); „Rendering the master… x %“ läuft deutlich schneller als in 1.0.146 (zum Vergleich: dort etwa 8 % nach 3 Minuten).
2. Die exportierte Datei: keine Knackser an den Nähten alle 5 Minuten, Lautstärke gleichmäßig (Nähte der parallel gerechneten Stücke).
3. Während des Exports bleibt das Fenster bedienbar; bei zu wenig Arbeitsspeicher (unter 8 GB frei) eventuell schließen anderer Programme.

## 211. Version 1.0.148: schnelle Mastering-Engine

1. Den langen Mix (2 Stunden, 150 MB MP3) laden, mastern, als MP3 exportieren: „Rendering the master… x %“ läuft viel schneller (Ziel: wenige Minuten statt 20 bis 40); im Task-Manager laufen mehrere Kerne.
2. Klang prüfen: der Export klingt wie die Wiedergabe im Programm (Equalizer, Kompressor, Stereo, Limiter); keine Knackser an den Nähten alle 5 Minuten; Spitzenwert nicht über dem eingestellten Ceiling.
3. „After“-Werte nach „Alle übernehmen“ erscheinen schnell; Album-Ansicht: „Reach target“ und Export laufen.
4. Eine Kette mit einem VST-Plugin exportieren: geht wie bisher (langsamer), ohne Fehler.

## 212. Version 1.0.149: langer Mix mit VST-Plugin

1. Den langen Mix laden, in die Mastering-Kette ein VST-Plugin (z. B. ZL Equalizer) einfügen und exportieren: der Export läuft ohne Fehler durch (langsamer als ohne Plugin), Klang wie die Wiedergabe.
2. Dieselbe Kette ohne Plugin: schnell wie in 1.0.148.

## 213. Version 1.0.150: schnellerer Export mit VST-Plugins

1. Ein Projekt mit einem VST-Plugin (Effekt) auf einer Spur exportieren: der Export ist deutlich schneller als in 1.0.149 und klingt wie die Wiedergabe (Plugin hörbar, nichts verschoben).
2. Ein VST-Instrument (Noten aus dem Piano Roll) exportieren: Töne an der richtigen Stelle, nichts fehlt.
3. Mastering: ZL Equalizer (oder ein anderes Plugin) in die Kette, exportieren: läuft ohne Fehler, Klang wie die Wiedergabe. Wenn es einen Fehler gibt: Plugin-Name und Fehlertext aufschreiben.

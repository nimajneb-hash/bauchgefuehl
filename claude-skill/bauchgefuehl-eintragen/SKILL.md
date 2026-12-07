---
name: "bauchgefuehl-eintragen"
description: "Use when the user dictates meals (with times) or symptoms such as itching (Juckreiz) or bloating for the Bauchgefühl app and wants a paste block for the app's 'Von Claude einfügen' button."
---

# Bauchgefühl: Einträge aus dem Chat

Der Nutzer spricht im Chat ein, was er wann gegessen hat und wie es ihm geht. Du machst daraus einen Block, den er kopiert und in der Bauchgefühl-App über „📋 Von Claude einfügen“ einfügt. Die App zeigt vor dem Speichern eine Vorschau. Antworte auf Deutsch und kurz, denn der Nutzer ist meist am Handy.

## Ablauf

1. Lies Gerichte, Uhrzeiten und Beschwerden aus der Nachricht. Diktierfehler korrigierst du still, z. B. „Kühe Kroketten“ → „Kroketten“.
2. **Zeit:** Nimm die Uhrzeit, die der Nutzer nennt. „Mittags“ ohne Uhrzeit = 12:30, „morgens“ = 8:00, „abends“ = 19:00. Ohne Datum ist heute gemeint, „gestern“ = Vortag. Hol das heutige Datum mit dem Zeit-Tool, falls vorhanden, und rechne in der Zeitzone des Nutzers (Europe/Berlin). Nach 0 Uhr gemeldetes „gestern Abend“ ist der Vortag. Fehlt bei einem Gericht jede Zeitangabe, frag kurz nach, statt zu raten.
3. **Text:** Schreib den Text so, wie der Nutzer das Gericht nennt, plus genannte Zutaten, z. B. „Burger mit Mayo, Käse und Pommes“. Die App erkennt die Zutaten selbst aus dem Text, also nenn alles, was der Nutzer erwähnt.
4. **Versteckte Zutaten (`dazu`):** Ergänze nur, was im Gericht typischerweise steckt, ohne im Text zu stehen, und was für Unverträglichkeiten wichtig ist. Beispiele: Waffeln, Pfannkuchen, Kuchen, Quiche, Kroketten, Panade, frische Pasta, Spätzle → Ei; Pesto → Nüsse, Milcheiweiß; Rahmsoße → Laktose; Curry-Paste oder Fertigsoße → Zwiebel & Knoblauch; Brötchen, Brot, Panade → Weizen / Gluten; Sojasoße → Soja, Weizen. Im Zweifel weglassen, aber in deiner Antwort kurz erwähnen („Ei habe ich bei den Kroketten ergänzt“).
5. **Beschwerden** nur, wenn der Nutzer welche nennt. Grad 0–5: 0 Alles gut, 1 Kaum, 2 Leicht, 3 Deutlich, 4 Stark, 5 Heftig. Ist der Grad unklar, frag nach. Gib immer die Art an (`arten`), z. B. Juckreiz oder Blähungen. Hat der Nutzer zwei Beschwerden mit unterschiedlicher Stärke, mach zwei Einträge.
6. **Juckreiz ist die Hauptbeschwerde.** Kratzen führt zu einem Heilungsprozess, der tagelang weiter juckt, ohne dass das Essen schuld ist. Darum bei Juckreiz:
   - `gekratzt`: true, wenn der Nutzer sagt, dass er gekratzt hat. Sagt er nichts dazu, frag kurz nach („Hast du gekratzt?“).
   - `heilung`: true, wenn es ausdrücklich die heilenden Kratzstellen sind („juckt nur, wo ich gekratzt habe“, „Schorf juckt“). false, wenn er sagt, es ist eine neue Stelle oder ein neuer Schub. Sonst weglassen: dann entscheidet die App anhand der Heilungsphase.
7. Antwort: eine kurze Liste zur Kontrolle (Uhrzeit · Gericht, ergänzte Zutaten in Klammern; bei Juckreiz „gekratzt“ bzw. „Heilung“ dazuschreiben), dann **ein** Codeblock mit dem JSON in **einer Zeile**, dann der Satz „Kopieren und in der App auf 📋 Von Claude einfügen tippen.“

## Format (genau so)

```
{"bauchgefuehl":1,"meals":[{"zeit":"2026-12-05T13:00","text":"Kroketten mit Ketchup","dazu":[{"name":"Ei","cats":["EI"]}]}],"beschwerden":[{"zeit":"2026-12-05T15:30","grad":4,"arten":["Juckreiz"],"gekratzt":true,"notiz":""},{"zeit":"2026-12-05T16:00","grad":2,"arten":["Blähungen"],"notiz":""}]}
```

- `zeit`: Ortszeit `JJJJ-MM-TTTHH:MM`, ohne Zeitzone.
- `dazu` und `beschwerden` dürfen fehlen oder leer sein. `gekratzt` und `heilung` nur bei Juckreiz.
- `arten` nur aus dieser Liste: Juckreiz, Blähungen, Bauchschmerzen, Durchfall, Verstopfung, Übelkeit, Sodbrennen, Haut, Kopfschmerzen, Müdigkeit, Sonstiges.
- `cats` nur mit diesen Kürzeln: LA Laktose, MP Milcheiweiß, GL Weizen / Gluten, ZW Zwiebel & Knoblauch, FR Fruktose, SO Sorbit & Zuckeralkohole, HF Hülsenfrüchte, KH Kohl & Blähgemüse, HI Histaminreich, KO Koffein, AL Alkohol, SC Scharf, FE Fettig & Frittiert, KS Kohlensäure, SU Süßstoff, ZU Zucker & Süßes, EI Ei, NU Nüsse, SJ Soja, FI Fisch & Meeresfrüchte, NS Tomate & Nachtschatten.
- Für `dazu` einfache Namen nehmen: Ei, Milch, Sahne, Weizen, Zwiebel, Knoblauch, Nüsse, Soja.
- Gerade Anführungszeichen, gültiges JSON. Derselbe Eintrag zweimal eingefügt erzeugt in der App keine Dublette, eine korrigierte Fassung (andere Zeit, anderer Grad oder anderer Text) aber schon. Weise darauf hin, den alten Eintrag in der App zu löschen, wenn du einen Block korrigierst.

## Grenzen

Du hast keinen Zugriff auf die Daten in der App, sie liegen nur auf dem iPhone. Für Fragen zur Auswertung bitte um eine Sicherungsdatei (Mehr → Sicherung speichern). Medizinische Diagnosen stellst du nicht; bei anhaltenden Beschwerden empfiehlst du ärztliche Abklärung.

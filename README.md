# tualojs

essential ui components

## Datumsbereich

`xtype: 'daterange'` (`Tualo.form.field.DateRange`) ist ein Formularfeld
mit zwei lokal formatierten Datumseingaben. Beispiel:
`{ xtype: 'daterange', name: 'zeitraum', value: ['2026-12.01', '2026-12.31'] }`.
Der Feldwert ist immer `[Beginn, Ende]` im Format `Y-m.d`; leere Positionen
sind `null`. Ein leerer Zeitraum ist standardmäßig erlaubt (`allowBlank: false`
macht ihn zum Pflichtfeld). Ein nur teilweise ausgefüllter Zeitraum oder ein
Ende vor dem Beginn ist ungültig.

## Kategorie in Kalkulationspositionen

Beim Artikelwechsel belegt das Modell die Kategorie mit dem ersten Treffer
aus `view_calculation_position_categorie` vor (Artikelgruppe `gruppen_id`,
aufsteigend nach Kategorie-ID). Gibt es keinen Treffer, wird das Feld geleert.
Das im Datenstamm konfigurierte Dropdown bleibt unverändert. Eine manuelle
Auswahl wird nicht durch eine noch laufende Abfrage überschrieben.
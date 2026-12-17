# tualojs

essential ui components

## Datumsbereich

`xtype: 'tualo_daterange'` (`Tualo.form.field.DateRange`) ist ein Formularfeld
mit zwei lokal formatierten Datumseingaben. Beispiel:
`{ xtype: 'tualo_daterange', name: 'zeitraum', value: ['2026-12-01', '2026-12-31'] }`.
Der Feldwert ist immer `[Beginn, Ende]` im Format `valueFormat` (Standard: `Y-m-d`); leere Positionen
sind `null`. Ein leerer Zeitraum ist standardmäßig erlaubt (`allowBlank: false`
macht ihn zum Pflichtfeld). Ein nur teilweise ausgefüllter Zeitraum oder ein
Ende vor dem Beginn ist ungültig.

Beim Setzen des Werts können feste Datumswerte und relative Ausdrücke wie
`['fdim,-2,month', 'ldim,-2,month']` gemischt werden. `Tualo.DateCalculator`
berechnet beide Grenzen ausgehend vom selben lokalen Datum. `getValue()` und
die Formularübermittlung liefern die berechneten Datumswerte, nicht die Ausdrücke.

## Kategorie in Kalkulationspositionen

Beim Artikelwechsel belegt das Modell die Kategorie mit dem ersten Treffer
aus `view_calculation_position_categorie` vor (Artikelgruppe `gruppen_id`,
aufsteigend nach Kategorie-ID). Gibt es keinen Treffer, wird das Feld geleert.
Das im Datenstamm konfigurierte Dropdown bleibt unverändert. Eine manuelle
Auswahl wird nicht durch eine noch laufende Abfrage überschrieben.
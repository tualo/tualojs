# tualojs

essential ui components

## Kategorie in Kalkulationspositionen

Beim Artikelwechsel belegt das Modell die Kategorie mit dem ersten Treffer
aus `view_calculation_position_categorie` vor (Artikelgruppe `gruppen_id`,
aufsteigend nach Kategorie-ID). Gibt es keinen Treffer, wird das Feld geleert.
Das im Datenstamm konfigurierte Dropdown bleibt unverändert. Eine manuelle
Auswahl wird nicht durch eine noch laufende Abfrage überschrieben.
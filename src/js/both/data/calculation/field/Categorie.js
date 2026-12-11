/*
alter table `artikelgruppen` add column `ist_eigenleistung` tinyint default 0;
alter table `artikelgruppen` add column `ist_fremdleistung` tinyint default 0;
alter table `artikelgruppen` add column `ist_material` tinyint default 0;

CREATE  VIEW `view_calculation_position_categorie` AS
select
    `a`.`gruppen_id` AS `gruppen_id`,
    1 AS `id`
from
    `artikelgruppen` as `a`
where
    `a`.`ist_eigenleistung` = 1
union
select
    `a`.`gruppen_id` AS `gruppen_id`,
    2 AS `id`
from
    `artikelgruppen` as `a`
where
    `a`.`ist_fremdleistung` = 1
union
select
    `a`.`gruppen_id` AS `gruppen_id`,
    3 AS `id`
from
    `artikelgruppen` as `a`
where
    `a`.`ist_material` = 1

*/
Ext.define('Tualo.tualojs.data.calculation.field.Categorie', {
    extend: 'Ext.data.field.Number',
    alias: [
        'data.field.tualo_calculation_categorie'
    ],

    constructor: function (config) {
        this.articleByRecord = new WeakMap();
        this.callParent([config]);
    },

    convert: function (currentValue, record) {
        const artikel = record.get('artikel');
        const previous = this.articleByRecord.get(record);

        if (previous && previous.artikel === artikel) {
            if (previous.pending && !this.isEqual(currentValue, record.get(this.name))) {
                previous.pending = false;
            }
            return currentValue;
        }

        const state = { artikel, pending: false };
        this.articleByRecord.set(record, state);
        if (!previous) return currentValue;
        if (Ext.isEmpty(artikel)) return null;

        state.pending = true;
        this.loadDefaultCategory(record, state);
        return currentValue;
    },

    loadDefaultCategory: async function (record, state) {
        const isCurrent = () => state.pending && this.articleByRecord.get(record) === state &&
            record.get('artikel') === state.artikel;
        const params = new URLSearchParams({
            filter: JSON.stringify([{ property: 'gruppen_id', operator: 'eq', value: state.artikel }]),
            sort: JSON.stringify([{ property: 'id', direction: 'ASC' }]),
            limit: '1'
        });
        let rows;

        try {
            const response = await fetch('./ds/view_calculation_position_categorie/read?' + params);
            if (!response.ok) throw new Error('HTTP ' + response.status);

            const result = await response.json();
            if (!result.success) throw new Error(result.msg || 'Unbekannter Fehler');
            if (!Array.isArray(result.data) || (result.data.length > 0 && result.data[0]?.id == null)) {
                throw new Error('Die Antwort enthält keine gültige Kategorienliste.');
            }
            rows = result.data;
        } catch (error) {
            if (isCurrent()) {
                state.pending = false;
                Ext.toast({
                    html: 'Kategorien konnten nicht geladen werden: ' + Ext.String.htmlEncode(error.message),
                    title: 'Fehler',
                    width: 200,
                    align: 't'
                });
            }
            return;
        }

        if (isCurrent()) {
            state.pending = false;
            record.set(this.name, rows[0]?.id ?? null);
        }
    },

    critical: true,
    persist: true,
    depends: ['artikel'],
});




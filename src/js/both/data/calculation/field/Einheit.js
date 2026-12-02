

Ext.define('Tualo.tualojs.data.calculation.field.Einheit', {
    extend: 'Ext.data.field.Number',
    alias: [
        'data.field.tualo_calculation_einheit'
    ],
    constructor: function (config) {
        this.articleByRecord = new WeakMap();
        this.callParent([config]);
    },

    gatherData: async function () {
        try {
            const request = await fetch('./ds/view_artikelgruppen_einheit/read?limit=10000');
            if (!request.ok) {
                throw new Error('HTTP ' + request.status);
            }
            const data = await request.json();
            if (!data.success) {
                throw new Error(data.msg || 'Leider ist ein unbekannter Fehler aufgetreten.');
            }
            if (!Array.isArray(data.data)) {
                throw new Error('Die Antwort enthält keine Einheitenliste.');
            }
            this.units = new Map(data.data.map(row => [String(row.gruppen_id), row.einheit]));
        } catch (error) {
            Ext.toast({
                html: 'Einheiten konnten nicht geladen werden: ' + Ext.String.htmlEncode(error.message),
                title: 'Fehler',
                width: 200,
                align: 't'
            });
        }
    },

    convert: function (currentValue, record) {
        const value = this.callParent([currentValue]),
            artikel = record.get('artikel'),
            previous = this.articleByRecord.get(record);

        if (previous && previous.artikel === artikel) {
            if (previous.pending && !this.isEqual(value, record.get(this.name))) {
                previous.pending = false;
            }
            return value;
        }

        const state = { artikel: artikel, pending: false };
        this.articleByRecord.set(record, state);
        if (!previous || Ext.isEmpty(artikel)) {
            return value;
        }

        const key = String(artikel);
        if (this.units) {
            return this.callParent([this.units.get(key) || 1]);
        }

        state.pending = true;
        if (!this.unitsRequest) {
            this.unitsRequest = this.gatherData().finally(() => {
                this.unitsRequest = null;
            });
        }
        this.unitsRequest.then(() => {
            if (state.pending && this.units && this.articleByRecord.get(record) === state &&
                record.get('artikel') === artikel) {
                record.set(this.name, this.units.get(key) || 1);
            }
        });
        return value;
    },

    critical: true,
    persist: true,
    depends: ['artikel'],
});


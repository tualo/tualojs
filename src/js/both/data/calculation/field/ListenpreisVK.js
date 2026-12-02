Ext.define('Tualo.tualojs.data.calculation.field.ListenpreisVK', {
    extend: 'Ext.data.field.Number',
    alias: [
        'data.field.tualo_calculation_listenpreis_vk'
    ],

    queries: new WeakMap(),

    convert: function (currentValue, record) {
        const artikel = record.get('artikel');
        const previousQuery = this.queries.get(record);

        if (previousQuery && previousQuery.artikel !== artikel) {
            this.queries.delete(record);
        }

        if (!Ext.isEmpty(artikel) && record.modified &&
            (!previousQuery || previousQuery.artikel !== artikel)) {
            const query = { artikel: artikel };
            this.queries.set(record, query);
            this.fetchPrice(record, query);
        }
        return currentValue;
    },

    fetchPrice: async function (record, query) {
        const artikel = query.artikel;
        const isCurrent = () => this.queries.get(record) === query && record.get('artikel') === artikel;
        let responseData;

        try {
            const request = await fetch('./dr/calculation/listenpreis_vk', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    header: {},
                    position: record.getData({ serialize: true })
                })
            });
            if (!request.ok) {
                throw new Error('Fehler beim Abrufen der Daten für ' + artikel + ' (HTTP ' + request.status + ')');
            }
            responseData = await request.json();
            if (!responseData.success) {
                throw new Error(responseData.msg || 'Leider ist ein unbekannter Fehler aufgetreten.');
            }
        } catch (error) {
            if (isCurrent()) {
                this.queries.delete(record);
                Ext.toast({
                    html: error.message,
                    title: 'Fehler',
                    width: 200,
                    align: 't'
                });
            }
            return;
        }

        if (isCurrent()) {
            record.set('listenpreis_vk', responseData.value * 1.0);
        }
    },

    critical: true,
    persist: true,
    depends: ['artikel', 'anzahl'],
});

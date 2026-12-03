Ext.define('Tualo.tualojs.form.field.Margin', {
    extend: 'Ext.form.field.Number',
    alias: 'widget.tualo_calculation_margin',
    requires: ['Ext.window.Window', 'Ext.window.MessageBox'],

    decimalSeparator: ',',
    decimalPrecision: 5,

    triggers: {
        spinner: {
            hidden: true
        },
        targetPrice: {
            cls: 'fa-solid fa-calculator',
            tooltip: 'Zielpreis eingeben',
            handler: function () {
                this.promptTargetPrice();
            }
        }
    },

    promptTargetPrice: function () {
        const editor = this.up('celleditor'),
            context = editor && editor.context;

        if (!context || context.field !== 'markup') {
            Ext.Msg.alert('Zielpreis', 'Der Zielpreis kann nur beim Bearbeiten des Aufschlags eingegeben werden.');
            return;
        }

        const record = context.record,
            store = context.grid.getStore(),
            precision = this.decimalPrecision,
            dialog = Ext.create('Ext.window.Window', {
                title: 'Zielpreis eingeben',
                modal: true,
                width: 340,
                bodyPadding: 12,
                layout: 'fit',
                defaultFocus: '#targetPrice',
                items: [{
                    xtype: 'numberfield',
                    itemId: 'targetPrice',
                    fieldLabel: 'Zielpreis in EUR',
                    allowBlank: false,
                    decimalSeparator: this.decimalSeparator,
                    decimalPrecision: precision,
                    hideTrigger: true
                }],
                buttons: [{
                    text: 'Abbrechen',
                    handler: () => dialog.close()
                }, {
                    text: 'Übernehmen',
                    handler: () => {
                        const field = dialog.getComponent('targetPrice');
                        if (!field.validate()) return;

                        if (context.grid.destroyed || context.grid.getStore() !== store ||
                            store.getById(record.getId()) !== record) {
                            dialog.close();
                            Ext.Msg.alert('Zielpreis', 'Die Position ist nicht mehr verfügbar.');
                            return;
                        }

                        const purchasePrice = record.get('ekpreis');
                        if ((typeof purchasePrice !== 'number' && typeof purchasePrice !== 'string') ||
                            String(purchasePrice).trim() === '' || !Number.isFinite(Number(purchasePrice))) {
                            field.markInvalid('Für diese Position ist kein gültiger Einkaufspreis vorhanden.');
                            return;
                        }

                        const markup = Number((field.getValue() - Number(purchasePrice)).toFixed(precision));
                        record.set({ edit_markup: 1, markup: markup });
                        dialog.close();
                    }
                }]
            });

        dialog.show();
    }
});

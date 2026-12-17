Ext.define('Tualo.form.field.DateRange', {
    extend: 'Ext.form.FieldContainer',
    alias: 'widget.tualo_daterange',

    requires: [
        'Ext.form.field.Date',
        'Ext.layout.container.HBox',
        'Tualo.DateCalculator'
    ],

    mixins: {
        field: 'Ext.form.field.Field'
    },

    layout: 'hbox',
    defaultBindProperty: 'value',
    valueFormat: 'Y-m-d',
    allowBlank: true,
    readOnly: false,

    startLabel: 'Beginn',
    endLabel: 'Ende',
    invalidValueText: 'Bitte geben Sie zwei Datumswerte oder gültige Datumsformeln an.',
    incompleteText: 'Bitte geben Sie Beginn und Ende an.',
    orderText: 'Das Ende darf nicht vor dem Beginn liegen.',

    initComponent: function () {
        this.items = [{
            xtype: 'datefield',
            fieldLabel: this.startLabel,
            itemId: 'startDate'
        }, {
            xtype: 'datefield',
            fieldLabel: this.endLabel,
            itemId: 'endDate',
            margin: '0 0 0 8'
        }];
        this.defaults = {
            flex: 1,
            labelAlign: 'top',
            excludeForm: true,
            submitValue: false,
            msgTarget: 'none',
            readOnly: this.readOnly,
            useStrict: true
        };

        this.callParent(arguments);

        this.startField = this.getComponent('startDate');
        this.endField = this.getComponent('endDate');
        this.initField();
        this.startField.on('change', this.checkChange, this);
        this.endField.on('change', this.checkChange, this);
    },

    getValue: function () {
        var start = this.startField.getValue(),
            end = this.endField.getValue();

        return [
            start ? Ext.Date.format(start, this.valueFormat) : null,
            end ? Ext.Date.format(end, this.valueFormat) : null
        ];
    },

    parseRange: function (value) {
        if (value == null) {
            return [null, null];
        }
        if (!Ext.isArray(value) || value.length !== 2) {
            return null;
        }

        var dates = [],
            today = new Date();
        for (var i = 0; i < 2; i++) {
            var entry = value[i],
                isFormula = Tualo.DateCalculator.isFormula(entry),
                date = isFormula
                    ? Tualo.DateCalculator.calculate(entry, today)
                    : Ext.isString(entry) && Ext.Date.parse(entry, this.valueFormat, true);

            if (entry !== null && (!date || !Number.isFinite(date.getTime()) ||
                (!isFormula && Ext.Date.format(date, this.valueFormat) !== entry))) {
                return null;
            }
            dates.push(isFormula ? Ext.Date.clearTime(date) : date || null);
        }
        return dates;
    },

    setValue: function (value) {
        var me = this,
            dates = me.parseRange(value);

        if (!dates) {
            Ext.raise(me.invalidValueText);
        }

        me.batchChanges(function () {
            me.startField.setValue(dates[0]);
            me.endField.setValue(dates[1]);
        });
        return me;
    },

    checkChange: function () {
        if (this.suspendCheckChange || this.destroying || this.destroyed) {
            return;
        }
        if (!this.isEqual(this.getValue(), this.lastValue)) {
            this.mixins.field.checkChange.call(this);
        } else if (this.validateOnChange) {
            // Invalid text and an empty input can both have a null date value.
            this.validate();
        }
    },

    getSubmitData: function () {
        return this.getModelData(false, true);
    },

    getErrors: function (value) {
        var useRawValues = arguments.length === 0;
        if (useRawValues) {
            value = this.getValue();
        }

        var dates = this.parseRange(value),
            errors = this.mixins.field.getErrors.call(this, value);

        if (!dates) {
            return errors.concat(this.invalidValueText);
        }

        errors = errors.concat(useRawValues
            ? this.startField.getErrors().concat(this.endField.getErrors())
            : this.startField.getErrors(this.startField.formatDate(dates[0]))
                .concat(this.endField.getErrors(this.endField.formatDate(dates[1]))));

        if (!errors.length) {
            if ((!dates[0] || !dates[1]) && (!this.allowBlank || dates[0] || dates[1])) {
                errors.push(this.incompleteText);
            } else if (dates[0] && dates[1] && dates[0] > dates[1]) {
                errors.push(this.orderText);
            }
        }
        return errors;
    },

    validate: function () {
        var errors = this.disabled ? [] : this.getErrors();

        if (errors.length) {
            this.markInvalid(errors);
        } else {
            this.clearInvalid();
        }
        return this.checkValidityChange(!errors.length);
    },

    setReadOnly: function (readOnly) {
        this.readOnly = readOnly;
        this.startField.setReadOnly(readOnly);
        this.endField.setReadOnly(readOnly);
    }
}, function () {
    this.borrow(Ext.form.field.Base, ['markInvalid', 'clearInvalid', 'setError']);
});

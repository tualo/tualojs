const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function setup() {
    let definition;
    const requests = [];
    const errors = [];
    vm.runInNewContext(fs.readFileSync(path.join(__dirname,
        '../src/js/both/data/calculation/field/Categorie.js'), 'utf8'), {
        Ext: {
            define: (name, value) => { definition = value; },
            isEmpty: value => value == null || value === '',
            String: { htmlEncode: value => value },
            toast: error => errors.push(error)
        },
        URLSearchParams,
        fetch: url => new Promise(resolve => requests.push({ url, resolve }))
    });
    const field = { ...definition, callParent() {}, isEqual: Object.is, name: 'categorie' };
    field.constructor();

    return {
        requests,
        errors,
        record(artikel, categorie) {
            const values = { artikel, categorie };
            const record = {
                get: key => values[key],
                set(key, value) {
                    if (key === 'artikel') {
                        values.artikel = value;
                        values.categorie = field.convert(values.categorie, record);
                    } else {
                        values.categorie = field.convert(value, record);
                    }
                }
            };
            values.categorie = field.convert(categorie, record);
            return record;
        },
        async respond(index, data) {
            requests[index].resolve({ ok: true, json: async () => ({ success: true, data }) });
            await new Promise(setImmediate);
        }
    };
}

test('only an article change requests the first category of that group', async () => {
    const { record, requests, respond } = setup();
    const row = record('A', 3);
    assert.equal(requests.length, 0);
    assert.equal(row.get('categorie'), 3);

    row.set('artikel', 'B + C');
    const url = new URL(requests[0].url, 'https://example.test/');
    assert.equal(url.pathname, '/ds/view_calculation_position_categorie/read');
    assert.deepEqual(JSON.parse(url.searchParams.get('filter')),
        [{ property: 'gruppen_id', operator: 'eq', value: 'B + C' }]);
    assert.deepEqual(JSON.parse(url.searchParams.get('sort')), [{ property: 'id', direction: 'ASC' }]);
    assert.equal(url.searchParams.get('limit'), '1');
    await respond(0, [{ id: 1 }]);
    assert.equal(row.get('categorie'), 1);

    row.set('categorie', 2);
    row.set('artikel', 'B + C');
    assert.equal(row.get('categorie'), 2);
    assert.equal(requests.length, 1);
});

test('pending requests do not overwrite a manual selection or another article', async () => {
    const { record, requests, respond } = setup();
    const first = record('A', 1);
    const second = record('A', 1);
    first.set('artikel', 'B');
    second.set('artikel', 'B');
    first.set('categorie', 3);
    second.set('artikel', 'C');
    assert.equal(requests.length, 3);
    await respond(2, [{ id: 2 }]);
    await respond(0, [{ id: 1 }]);
    await respond(1, [{ id: 1 }]);
    assert.equal(first.get('categorie'), 3);
    assert.equal(second.get('categorie'), 2);
});

test('no match clears the category, but a failed lookup reports the error', async () => {
    const { record, requests, errors, respond } = setup();
    const row = record('A', 1);
    row.set('artikel', 'B');
    requests[0].resolve({ ok: false, status: 500 });
    await new Promise(setImmediate);
    assert.match(errors[0].html, /HTTP 500/);
    assert.equal(row.get('categorie'), 1);

    row.set('artikel', 'C');
    await respond(1, []);
    assert.equal(row.get('categorie'), null);
});

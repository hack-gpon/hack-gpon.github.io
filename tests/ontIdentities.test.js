import test from 'node:test';
import assert from 'node:assert/strict';
import { parseIdentities, searchIdentities } from '../.vitepress/theme/lib/ontIdentities.js';

const list = {
    devices: [
        { name: 'a', label: 'Example One', operators: ['Some ISP'], service_point: { class: 329 }, src: 'a label',
            identity: { '256.1': { text: 'ABCD' }, '256.2': { text: 'V1' }, '257.1': { text: 'ONE' }, '257.2': { v: 160 }, '7.0.1': { text: 'S1' }, '7.1.1': { text: 'S1' } } },
        { name: 'b', label: 'Example Two', identity: { '256.1': { text: 'EFGH' }, '7.0.1': { text: 'S2' }, '7.1.1': { text: 'S3' } } }
    ]
};

test('parseIdentities reads the cells and leaves the unknown ones empty', () => {
    const [one, two] = parseIdentities(list);
    assert.deepEqual(one, { id: 'a', label: 'Example One', vendor: 'ABCD', hardware: 'V1', equipment: 'ONE', omcc: '160', software: ['S1'], port: 'VEIP', isps: ['Some ISP'], source: 'a label' });
    assert.deepEqual([two.equipment, two.omcc, two.port, two.isps, two.software], ['', '', '', [], ['S2', 'S3']]);
});

test('parseIdentities refuses another format', () => {
    for (const data of [null, {}, [], { devices: {} }])
        assert.throws(() => parseIdentities(data));
});

test('searchIdentities wants every word, in any column', () => {
    const rows = parseIdentities(list);
    const names = (text) => searchIdentities(rows, text).map((r) => r.id);
    assert.deepEqual(names(''), ['a', 'b']);
    assert.deepEqual(names('example efgh'), ['b']);
    assert.deepEqual(names('some isp'), ['a']);
    assert.deepEqual(names('one two'), []);
});

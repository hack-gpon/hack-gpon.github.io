import test from 'node:test';
import assert from 'node:assert/strict';
import { nokiaKey, nokiaModel, nokiaName, nokiaOthers } from '../.vitepress/theme/lib/nokiaName.js';

const texts = (name) => nokiaName(name).map((p) => p.text);

test('nokiaName explains each part of the name', () => {
    assert.deepEqual(texts('G-010S-P'), ['GPON', 'none', '1 port', 'no coaxial output', 'SFP stick', 'another manufacturer']);
    assert.deepEqual(texts('G-241W-A'), ['GPON', '2 ports', '4 ports', 'coaxial output', 'Wi-Fi', 'Nokia / Alcatel-Lucent']);
    assert.deepEqual(texts('XS-250WX-A'), ['XGS-PON', '2 ports', '5 ports', 'no coaxial output', 'Wi-Fi and 10 Gigabit Ethernet', 'Nokia / Alcatel-Lucent']);
    assert.equal(texts('E-240W-A')[0], 'EPON');
    assert.equal(nokiaName('XS-010X-Q').map((p) => p.code).join(''), 'XS010XQ');
});

test('nokiaName knows the rebranded products and the exception', () => {
    assert.equal(texts('XS-010S-Z')[5], 'rebranded product');
    assert.equal(texts('G-010S-B')[5], 'Nokia / Alcatel-Lucent');
    assert.match(texts('G-010G-D')[5], /another manufacturer/);
});

test('nokiaName refuses the names with another form', () => {
    for (const name of ['XS-2426G-A', 'MA5671A', '', 'HA-030W-B', 'G-240WZ-A']) assert.deepEqual(nokiaName(name), [], name);
});

test('all the models without a page can be read, and the key follows the order of the name', () => {
    for (const { name } of Object.values(nokiaOthers).flat()) assert.equal(nokiaName(name).length, nokiaKey.length, name);
});

test('nokiaModel finds the model in the title', () => {
    assert.equal(nokiaModel('Nokia / Alcatel-Lucent G-010S-P'), 'G-010S-P');
    assert.equal(nokiaModel('Alcatel-Lucent O-010S-P'), 'O-010S-P');
    assert.equal(nokiaModel('CIG G-97CP'), undefined);
});

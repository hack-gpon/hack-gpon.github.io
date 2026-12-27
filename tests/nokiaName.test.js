import test from 'node:test';
import assert from 'node:assert/strict';
import { nokiaModel, nokiaName } from '../.vitepress/theme/lib/nokiaName.js';

const texts = (name) => nokiaName(name).map((p) => p.text);

test('nokiaName explains each part of the name', () => {
    assert.deepEqual(texts('G-010S-P'), ['GPON', 'no phone ports', '1 port', 'no coaxial output', 'SFP stick', 'another manufacturer']);
    assert.deepEqual(texts('G-240W-A'), ['GPON', '2 phone ports', '4 ports', 'no coaxial output', 'Wi-Fi', 'Nokia / Alcatel-Lucent']);
    assert.deepEqual(texts('XS-010X-Q'), ['XGS-PON', 'no phone ports', '1 port', 'no coaxial output', '10 Gigabit Ethernet', 'another manufacturer']);
    assert.equal(nokiaName('XS-010X-Q').map((p) => p.code).join(''), 'XS010XQ');
});

test('nokiaName refuses the names with another form', () => {
    for (const name of ['XS-2426G-A', 'MA5671A', '', 'G-010Z-A']) assert.deepEqual(nokiaName(name), [], name);
});

test('nokiaModel finds the model in the title', () => {
    assert.equal(nokiaModel('Nokia / Alcatel-Lucent G-010S-P'), 'G-010S-P');
    assert.equal(nokiaModel('CIG G-97CP'), undefined);
});

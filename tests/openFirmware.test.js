import test from 'node:test';
import assert from 'node:assert/strict';
import { firmwareLinks, variantFirmwares } from '../.vitepress/theme/lib/openFirmware.js';

const a = { title: 'OpenWrt', url: 'https://example.com/?a=1&b=2' };

test('firmwareLinks reads all the links of a cell', () => {
    assert.deepEqual(firmwareLinks('[OpenWrt](https://example.com/?a=1&b=2), [Other](/x#y)'), [a, { title: 'Other', url: '/x#y' }]);
    assert.deepEqual(firmwareLinks(''), []);
    assert.deepEqual(firmwareLinks(undefined), []);
});

test('variantFirmwares takes the column of the variant', () => {
    const cells = ['', '[OpenWrt](https://example.com/?a=1&b=2)', ''];
    assert.deepEqual(variantFirmwares(['Omnia', 'Mox', ''], cells, 'Mox, SDIO add-on'), [a]);
    assert.deepEqual(variantFirmwares(['Omnia', 'Mox', ''], cells, 'Omnia (2020)'), []);
    assert.deepEqual(variantFirmwares(['Omnia', 'Mox', ''], cells, 'Another'), []);
    assert.deepEqual(variantFirmwares(['EX5601-T0'], [cells[1]], ''), [a]);
    assert.deepEqual(variantFirmwares([], [], ''), []);
});

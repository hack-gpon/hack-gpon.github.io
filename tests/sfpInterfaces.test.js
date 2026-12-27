import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sfpInterfaces, splitSfpInterfaces } from '../.vitepress/theme/lib/sfpInterfaces.js';

const found = (text) => splitSfpInterfaces(text).filter((p) => p.sfpInterface).map((p) => [p.text, p.sfpInterface.id]);

test('splitSfpInterfaces finds the whole names only', () => {
    assert.deepEqual(found('SGMII, HSGMII/HiSGMII and 2500BaseX'), [
        ['SGMII', 'sgmii'], ['HSGMII', 'hsgmii'], ['HiSGMII', 'hsgmii'], ['2500BaseX', '2500base-x']
    ]);
    assert.deepEqual(found('10GBASE-R (SFI/XFI)').map((f) => f[1]), ['10gbase-r', '10gbase-r', '10gbase-r']);
    assert.deepEqual(found('QSGMII RGMII 10GBASE-T 1000BASE-X-LX sgmii_mode'), []);
});

test('splitSfpInterfaces keeps the text', () => {
    const text = 'the USXGMII host, 2.5 Gbps';
    assert.equal(splitSfpInterfaces(text).map((p) => p.text).join(''), text);
    assert.deepEqual(splitSfpInterfaces('no names'), [{ text: 'no names' }]);
    assert.deepEqual(splitSfpInterfaces(''), []);
});

test('every interface has a section in the page', () => {
    const page = fs.readFileSync(new URL('../sfp/sfp-interfaces.md', import.meta.url), 'utf8');
    for (const { id } of sfpInterfaces) assert.match(page, new RegExp(`^## .*\\{#${id}\\}$`, 'm'));
});

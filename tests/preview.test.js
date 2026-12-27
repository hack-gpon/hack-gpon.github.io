import test from 'node:test';
import assert from 'node:assert/strict';
import { deviceSummary, firstImage } from '../.vitepress/theme/lib/preview.js';

test('deviceSummary writes only what is known', () => {
    const device = { type: 'GPON', kind: 'sfp', chips: [{ model: 'Realtek RTL9601D' }, { model: 'Realtek RTL9601D' }], speed: '2.5G', access: ['Web', 'Serial'] };
    assert.equal(deviceSummary(device), 'GPON SFP stick · Realtek RTL9601D · 2.5G Ethernet · access by Web, Serial. Hardware, login, commands and firmware.');
    assert.equal(deviceSummary({ type: '', kind: 'hgu', chips: [], speed: '', access: [] }), 'router. Hardware, login, commands and firmware.');
});

test('firstImage takes the first photo, also in a folder', () => {
    assert.equal(firstImage('<ImageFigure alt="x" file="a\\b.png" />\n<ImageFigure file="c.jpg" />'), 'a/b.png');
    assert.equal(firstImage('no photos'), undefined);
});

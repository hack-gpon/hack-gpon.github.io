import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { devices, drawingCaption, pageDrawing, previewCard, sfpDrawing } from '../.vitepress/theme/lib/sfpDrawings.js';

const pages = ['ont', 'ont-xgs', 'ont-epon'].flatMap((dir) => fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => fs.readFileSync(`${dir}/${f}`, 'utf8')));

test('every drawing is used by one page, and every page uses a drawing that exists', () => {
    const used = pages.map(pageDrawing).filter(Boolean).sort();
    assert.deepEqual(used, Object.keys(devices).sort());
});

test('the drawings are complete', () => {
    for (const name of Object.keys(devices)) {
        for (const svg of [sfpDrawing(name), previewCard(name, 'Title', 'GPON & more')]) {
            assert.doesNotMatch(svg, /undefined|NaN|\[object/, name);
            assert.doesNotMatch(svg, /&(?!amp;)/, name);
            assert.equal(svg.match(/<g[ >]/g).length, svg.match(/<\/g>/g).length, name);
        }
    }
    assert.throws(() => sfpDrawing('none'), /no drawing of none/);
});

test('the caption names only the sides that are drawn', () => {
    assert.equal(drawingCaption('huawei-ma5671a'), 'Huawei MA5671A: top, side and bottom');
    assert.equal(drawingCaption('halny-hl-gsfp'), 'HALNy HL-GSFP: top and bottom');
    assert.equal(drawingCaption('alcatel-lucent-o-010s-p'), 'Alcatel-Lucent O-010S-P: top');
});

test('the card of a page on a stick keeps its long title', () => {
    const title = 'Flash Nokia G-010S-A firmware through Web Serial';
    assert.match(previewCard('nokia-g-010s-a', title), />Nokia G-010S-A</);
    assert.ok(previewCard('nokia-g-010s-a', title, '', true).includes(`>${title}<`));
});

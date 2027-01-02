import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { onts, ontCaption, ontDrawing, pageOnt } from '../.vitepress/theme/lib/ontDrawings.js';
import { pageCard } from '../.vitepress/theme/lib/previewCard.js';

const pages = ['ont', 'ont-xgs', 'ont-epon'].flatMap((dir) => fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => fs.readFileSync(`${dir}/${f}`, 'utf8')));

test('every drawing of an ONT is used by one page, and every page uses a drawing that exists', () => {
    assert.deepEqual(pages.map(pageOnt).filter(Boolean).sort(), Object.keys(onts).sort());
});

test('the drawings of the ONTs are complete', () => {
    for (const name of Object.keys(onts)) {
        for (const svg of [ontDrawing(name), pageCard({ title: 'Title', ont: name })]) {
            assert.doesNotMatch(svg, /undefined|NaN|Infinity|\[object/, name);
            assert.equal(svg.match(/<g[ >]/g)?.length, svg.match(/<\/g>/g)?.length, name);
        }
    }
    assert.throws(() => ontDrawing('none'), /no drawing of none/);
});

test('the same case is the same drawing', () => {
    const drawing = (name) => ontDrawing(name).replace(/aria-label="[^"]*"/, '');
    assert.equal(drawing('nokia-g-010g-q'), drawing('nokia-g-010g-r'));
    assert.equal(drawing('nokia-g-010g-a'), drawing('alcatel-lucent-i-010g-v'));
    assert.equal(drawing('huawei-eg8010n'), drawing('huawei-hg8010h'));
    // the new one has the PON port upright
    assert.notEqual(drawing('huawei-eg8010h'), drawing('huawei-hg8010h'));
});

test('the caption names only what is drawn', () => {
    assert.equal(ontCaption('nokia-g-010g-q'), 'Nokia G-010G-Q: top and side of the ports');
    assert.equal(ontCaption('leox-lxt-010h-d'), 'LEOX LXT-010H-D: top');
});

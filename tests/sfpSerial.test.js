import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { molexSticks, pinUse, serialSticks, serialWires, sfpPins } from '../.vitepress/theme/lib/sfpSerial.js';

test('the wires go to pins of the right type', () => {
    assert.equal(sfpPins.length, 20);
    for (const stick of serialSticks) {
        assert.equal(serialWires(stick).length, 4);
        for (const { number, type } of sfpPins) {
            const use = pinUse(stick, number);
            if (use === 'power' || use === 'ground') assert.equal(type, use);
            if (use === 'rx' || use === 'tx') assert.equal(type, 'signal');
        }
        assert.equal(!!stick.rx && !!stick.tx, stick.access !== 'pads', stick.name);
    }
});

test('each stick has a page', () => {
    const folder = { xgs: 'ont-xgs/', epon: 'ont-epon/' };
    for (const { link } of serialSticks) {
        const [, , collection, page] = /^(\/(?=\w+\/)(\w+))?\/(.+)$/.exec(link);
        assert.ok(existsSync(new URL(`../${folder[collection] ?? 'ont/'}${page}.md`, import.meta.url)), link);
    }
});

test('the drawing is on the pages with a Serial section, with the name of its stick', () => {
    const folder = { xgs: 'ont-xgs/', epon: 'ont-epon/' };
    for (const { name, link } of serialSticks) {
        const [, collection, page] = /^(?:\/(xgs|epon))?\/(.+)$/.exec(link);
        const text = readFileSync(new URL(`../${folder[collection] ?? 'ont/'}${page}.md`, import.meta.url), 'utf8');
        const names = [...text.matchAll(/<SfpSerial name="([^"]+)"/g)].map((m) => m[1]);
        assert.deepEqual(names, /^#+ Serial *$/m.test(text) ? [name] : [], link);
    }
});

test('the pins of the drawing are the ones of the table of the page', () => {
    for (const { link, table, rx, tx } of serialSticks.filter((s) => s.table)) {
        const text = readFileSync(new URL(`../ont${link}.md`, import.meta.url), 'utf8');
        const pins = [...text.matchAll(/^\| (?:TX|RX)[^|]*\| pin #(\d+)/gm)].map((m) => Number(m[1]));
        assert.deepEqual(pins.sort(), [rx, tx].sort(), link);
    }
});

test('the drawing with the Molex board is on the pages of its sticks', () => {
    for (const { name, same, rx, tx } of molexSticks) {
        const { link } = serialSticks.find((s) => s.name === (same ?? name));
        const text = readFileSync(new URL(`..${link.startsWith('/xgs/') ? link.replace('/xgs/', '/ont-xgs/') : `/ont${link}`}.md`, import.meta.url), 'utf8');
        assert.ok(text.includes(`<MolexWiring name="${same ?? name}"`), name);
        assert.ok(rx && tx, name);
    }
});

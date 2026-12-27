import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { pinUse, serialSticks, serialWires, sfpPins } from '../.vitepress/theme/lib/sfpSerial.js';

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

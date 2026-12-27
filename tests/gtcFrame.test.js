import test from 'node:test';
import assert from 'node:assert/strict';
import { gtcFrames, gtcRows } from '../.vitepress/theme/lib/gtcFrame.js';

const fixed = (parts) => parts.reduce((total, p) => total + (typeof p.bytes === 'number' ? p.bytes : 0), 0);
const bits = (parts) => parts.reduce((total, p) => total + (/^(\d+) bits$/.test(p.bytes) ? parseInt(p.bytes) : 0), 0);

test('sizes of the fields', () => {
    const [frame, pcbd, bwmap] = gtcRows('down', ['pcbd', 'bwmap']);
    assert.equal(frame.length, 5);
    assert.equal(fixed(pcbd), 30);
    assert.equal(bits(bwmap), 64);
    assert.equal(bits(gtcRows('down', ['gem1'])[1]), 40);
    // like the speed calculator: 12 bytes before the turn and 3 of header
    assert.equal(fixed(gtcRows('up', ['burst1'])[1]), 15);
});

test('gtcRows', () => {
    assert.equal(gtcRows('up', ['burst2', 'gem', 'ethernet']).length, 4);
    assert.equal(gtcRows('down', ['pcbd', 'bip']).length, 2);
    assert.equal(gtcRows('down', ['nothing']).length, 1);
    // 125 us at the speed of the line
    assert.equal((gtcFrames.down.bytes * 8) / 125, 2488.32);
    assert.equal((gtcFrames.up.bytes * 8) / 125, 1244.16);
});

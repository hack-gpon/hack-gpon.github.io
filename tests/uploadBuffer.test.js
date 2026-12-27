import test from 'node:test';
import assert from 'node:assert/strict';
import { inFlight, queued, uploadBurst } from '../.vitepress/theme/lib/uploadBuffer.js';

test('the data in flight grow with the latency', () => {
    assert.equal(inFlight(1000, 5), 625_000);
    assert.equal(inFlight(1000, 30), 3_750_000);
});

test('the queue is only there when the link is faster than the line', () => {
    assert.equal(queued(1_000_000, 2500, 1000), 600_000);
    assert.equal(queued(1_000_000, 1000, 1000), 0);
    assert.equal(queued(1_000_000, 1000, 2500), 0);
});

test('a near server fits in the buffer, a far one does not', () => {
    const line = { link: 2500, line: 1000, buffer: 512_000 };
    assert.equal(uploadBurst({ ...line, latency: 5 }).lost, 0);
    const far = uploadBurst({ ...line, latency: 30 });
    assert.equal(far.kept, 512_000);
    assert.equal(far.kept + far.lost, far.queue);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { inFlight, queued, uploadBurst, uploadDots, uploadState, uploadTimeline } from '../.vitepress/theme/lib/uploadBuffer.js';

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

const near = { link: 2500, line: 1000, buffer: 512_000, latency: 5 };
const far = { ...near, latency: 30 };

test('animation: the burst ends as the calculation says', () => {
    for (const params of [near, far, { ...far, link: 1000 }, { ...far, link: 10000, line: 300 }]) {
        const { points, peak } = uploadTimeline(params);
        const { burst, kept, lost } = uploadBurst(params);
        const top = uploadState(points, peak);
        assert.ok(Math.abs(top.level - kept) < 1);
        assert.ok(Math.abs(top.lost - lost) < 1);
        assert.equal(top.left, 0);
        const end = points.at(-1);
        assert.equal(end.level, 0);
        // what is not lost needs the time of the slower of the two sides
        const ms = ((burst - lost) * 8) / (Math.min(params.link, params.line) * 1000);
        assert.ok(Math.abs(end.ms - ms) < 0.001);
    }
});

test('animation: with the pause frames nothing is lost and the rest waits in the router', () => {
    const { points, peak } = uploadTimeline({ ...far, pause: true });
    const still = uploadState(points, peak);
    assert.equal(still.step, 'hold');
    assert.ok(still.left > 0);
    assert.deepEqual(points.map((p) => p.step), ['start', 'fill', 'hold', 'drain', 'end']);
    assert.ok(points.every((p) => p.lost === 0 && p.level < far.buffer));
    assert.ok(points[1].left > 0);
    assert.ok(Math.abs(points.at(-1).ms - 30) < 0.001);
    // a burst that fits never needs them
    const small = { ...near, latency: 2 };
    assert.deepEqual(uploadTimeline({ ...small, pause: true }), uploadTimeline(small));
});

test('animation: the dots stay on their path, and fall only when the buffer is full', () => {
    for (const pause of [false, true]) {
        const params = { ...far, pause };
        const { points } = uploadTimeline(params);
        for (let t = 0; t < 24; t += 0.05) {
            const dots = uploadDots(points, params, t);
            assert.ok(dots.every((d) => d.at >= 0 && d.at <= 1));
            assert.equal(new Set(dots.map((d) => d.key)).size, dots.length);
            if (pause) assert.ok(dots.every((d) => d.part !== 'lost'));
        }
        assert.equal(uploadDots(points, params, 5.5).some((d) => d.part === 'lost'), !pause);
    }
});

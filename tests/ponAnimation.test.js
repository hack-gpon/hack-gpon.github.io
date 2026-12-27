import test from 'node:test';
import assert from 'node:assert/strict';
import { dbaExample, dbaPeriod, dbaQueues, dbaState, downstreamPackets, upstreamPackets, upstreamPeriod, upstreamSender } from '../.vitepress/theme/lib/ponAnimation.js';

const times = Array.from({ length: 400 }, (_, i) => i * 0.05);

test('downstream: all the ONUs receive everything, only the right one keeps it', () => {
    for (const t of times) {
        const packets = downstreamPackets(t);
        assert.equal(new Set(packets.map((p) => p.key)).size, packets.length);
        assert.ok(packets.every((p) => p.at >= 0 && p.at <= 1));
        const branch = packets.filter((p) => p.part === 'branch');
        assert.equal(branch.length % 3, 0);
        assert.equal(branch.filter((p) => p.mine).length, branch.length / 3);
        assert.ok(packets.filter((p) => p.part === 'out').every((p) => p.to === p.onu));
    }
});

test('upstream: the packets never overlap on the common fibre', () => {
    for (const t of times) {
        const packets = upstreamPackets(t);
        assert.equal(new Set(packets.map((p) => p.key)).size, packets.length);
        const trunk = packets.filter((p) => p.part === 'trunk').map((p) => p.at).sort((a, b) => a - b);
        for (let i = 1; i < trunk.length; i++) assert.ok(trunk[i] - trunk[i - 1] > 0.3, `${t}`);
    }
    assert.equal(upstreamSender(0.1), 1);
    assert.equal(upstreamSender(2), undefined);
    assert.equal(upstreamSender(upstreamPeriod + 3.5), 3);
});

test('DBA: the T-CONTs send what they were given', () => {
    assert.deepEqual([1, 4, 6].map((t) => dbaState(t).step), [0, 1, 2]);
    const end = dbaState(dbaPeriod - 0.01);
    assert.deepEqual(end.left, dbaQueues.map((q) => q.waiting - q.granted));
    assert.equal(end.moving.length, 0);
});

test('DBA example: fixed and assured bandwidth are respected', () => {
    const { fixed, assured, maximum, asked, given } = dbaExample;
    assert.equal(asked.length, given.length);
    asked.forEach((a, i) => {
        assert.ok(given[i] >= Math.max(fixed, Math.min(a, assured)));
        assert.ok(given[i] <= Math.min(maximum, Math.max(a, fixed)));
    });
});

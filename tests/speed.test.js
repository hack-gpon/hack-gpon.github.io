import test from 'node:test';
import assert from 'node:assert/strict';
import { ethernetSpeed, formatMbps, frameParts, ponSpeed } from '../.vitepress/theme/lib/speed.js';

const near = (value, expected) => assert.ok(Math.abs(value - expected) < 0.01, `${value} instead of ${expected}`);
const data = (options) => frameParts(options).find((p) => p.id === 'data').bytes;

test('data of a frame', () => {
    assert.equal(data({}), 1460);
    assert.equal(data({ protocol: 'pppoe' }), 1452);
    assert.equal(data({ protocol: 'map-t' }), 1440);
    assert.equal(data({ protocol: 'map-e' }), 1420);
    assert.equal(data({ ip: 6 }), 1440);
    assert.equal(data({ ip: 6, protocol: 'pppoe', timestamps: true }), 1420);
});

test('ethernetSpeed', () => {
    near(ethernetSpeed(1000, {}).speed, 949.28);
    near(ethernetSpeed(1000, { timestamps: true }).speed, 941.48);
    near(ethernetSpeed(1000, { vlan: true }).speed, (1000 * 1460) / 1542);
});

test('ponSpeed', () => {
    near(ponSpeed('gpon', { allocations: 10 }).speed, (2488.32 * ((38880 - 110) / 38880) * 1460) / 1523);
    near(ponSpeed('gpon', { allocations: 10, fec: true }).speed, (2488.32 * ((38880 - 153 * 16 - 110) / 38880) * 1460) / 1523);
    // 1518 bytes, 2 of padding and 8 of header
    near(ponSpeed('xgs', { allocations: 10 }).speed, ((135432 - 88) * 0.064 * 1460) / 1528);
});

test('EPON', () => {
    near(ponSpeed('epon', {}).speed, 949.28);
    // RS(255,223): 27 blocks of data and 4 of parity
    near(ponSpeed('10g-epon', {}).speed, (10000 * (27 / 31) * 1460) / 1538);
});

test('the shares are the whole link', () => {
    for (const r of [ethernetSpeed(2500, { vlan: true }), ponSpeed('gpon', { fec: true }), ponSpeed('xgs', { protocol: 'pppoe' }), ponSpeed('10g-epon', {})]) {
        near(Object.values(r.shares).reduce((a, b) => a + b), 1);
    }
});

test('formatMbps', () => {
    assert.equal(formatMbps(949.28), '949.3 Mbps');
    assert.equal(formatMbps(2373.2), '2.37 Gbps');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { ethernetSpeed, formatMbps, formatShort, frameParts, fttrSpeed, lanSpeed, ponSpeed, pons, profileSpeed } from '../.vitepress/theme/lib/speed.js';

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
    near(ponSpeed('gpon', { onts: 10 }).speed, (2488.32 * ((38880 - 110) / 38880) * 1460) / 1523);
    near(ponSpeed('gpon', { onts: 10, fec: true }).speed, (2488.32 * ((38880 - 153 * 16 - 110) / 38880) * 1460) / 1523);
    // 1518 bytes, 2 of padding and 8 of header
    near(ponSpeed('xgspon', { onts: 10 }).speed, ((135432 - 88) * 0.064 * 1460) / 1528);
});

test('ponSpeed, upload', () => {
    const up = (type, options) => ponSpeed(type, options, 'up').speed;
    // 12 bytes of guard time, preamble and delimiter, 3 of header and 2 of report for each ONT
    near(up('gpon', { onts: 10 }), (1244.16 * ((19440 - 170) / 19440) * 1460) / 1523);
    near(up('gpon', { onts: 1, fec: true }), (1244.16 * ((19440 - 12 - 77 * 16 - 5) / 19440) * 1460) / 1523);
    near(up('xgpon', { onts: 1 }), (2488.32 * ((38880 - 32 - 157 * 16 - 12) / 38880) * 1460) / 1528);
    // the bursts of the other ONT: 256 bytes, 12 of header and 32 of FEC
    near(up('xgspon', { onts: 2 }), (0.064 * (155520 - 300 - 256 - 625 * 32 - 12) * 1460) / 1528);
    near(up('epon', {}), 949.28);
    near(up('10g-epon-1g', {}), 949.28);
    assert.equal(up('10g-epon', {}), ponSpeed('10g-epon', {}).speed);
    for (const type of Object.keys(pons)) assert.ok(up(type, { onts: 128 }) > 0 && up(type, {}) <= ponSpeed(type, {}).speed, type);
});

test('lanSpeed: only IP, with the data of the line', () => {
    near(lanSpeed(1000, { protocol: 'pppoe', vlan: true }).speed, (1000 * 1452) / 1530);
    near(lanSpeed(1000, { protocol: 'map-e' }).speed, (1000 * 1420) / 1498);
    near(lanSpeed(1000, { ip: 6, protocol: 'pppoe', timestamps: true }).speed, (1000 * 1420) / 1530);
    assert.deepEqual(lanSpeed(1000, {}), ethernetSpeed(1000, {}));
    assert.deepEqual(lanSpeed(1000, { protocol: 'map-t', vlan: true }).parts.map((p) => p.name), ['Preamble', 'Ethernet', 'IPv4', 'TCP', 'Data', 'FCS', 'Gap']);
});

test('fttrSpeed: like GPON, with the same speed in the two directions', () => {
    near(fttrSpeed(4, { protocol: 'pppoe', vlan: true }).speed, (2488.32 * ((38880 - 30 - 32) / 38880) * 1452) / 1515);
    near(fttrSpeed(4, { protocol: 'pppoe', vlan: true }, 'up').speed, (2488.32 * ((38880 - 4 * 29) / 38880) * 1452) / 1515);
    assert.equal(fttrSpeed(1, {}).parts[0].name, 'FEM');
});

test('profileSpeed', () => near(profileSpeed(1000, {}).speed, (1000 * 1460) / 1518));

test('EPON', () => {
    near(ponSpeed('epon', {}).speed, 949.28);
    // RS(255,223): 27 blocks of data and 4 of parity
    near(ponSpeed('10g-epon', {}).speed, (10000 * (27 / 31) * 1460) / 1538);
});

test('the shares are the whole link', () => {
    for (const r of [ethernetSpeed(2500, { vlan: true }), ponSpeed('gpon', { fec: true }), ponSpeed('xgspon', { protocol: 'pppoe' }), ponSpeed('10g-epon', {})]) {
        near(Object.values(r.shares).reduce((a, b) => a + b), 1);
    }
});

test('formatMbps', () => {
    assert.equal(formatMbps(949.28), '949.3 Mbps');
    assert.equal(formatMbps(2373.2), '2.37 Gbps');
    assert.deepEqual([941.48, 8199].map(formatShort), ['941M', '8.20G']);
});

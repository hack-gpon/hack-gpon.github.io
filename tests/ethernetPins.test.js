import test from 'node:test';
import assert from 'node:assert/strict';
import { copperSpeeds, project, rj45Pins, sfpPinUses, sfpSpeeds, singlePairPins, singlePairSpeeds } from '../.vitepress/theme/lib/ethernetPins.js';

test('the volume is the speed', () => {
    for (const s of [...copperSpeeds, ...sfpSpeeds, ...singlePairSpeeds]) assert.ok(Math.abs(s.lanes * s.bits * s.mhz - s.mbps) < 1e-6, s.id);
});

test('each volume contains the slower ones, as the drawing needs', () => {
    for (const speeds of [copperSpeeds, sfpSpeeds]) {
        speeds.slice(1).forEach((s, i) => assert.ok(s.lanes >= speeds[i].lanes && s.bits >= speeds[i].bits && s.mhz > speeds[i].mhz, s.id));
    }
});

test('rj45Pins', () => {
    const fast = rj45Pins(copperSpeeds[1]);
    assert.deepEqual(fast.map((p) => p.name), ['TX+', 'TX-', 'RX+', 'Not used', 'Not used', 'RX-', 'Not used', 'Not used']);
    assert.deepEqual(fast.map((p) => p.direction), ['out', 'out', 'in', 'none', 'none', 'in', 'none', 'none']);
    const giga = rj45Pins(copperSpeeds[2]);
    assert.deepEqual(giga.map((p) => p.name), ['BI_DA+', 'BI_DA-', 'BI_DB+', 'BI_DC+', 'BI_DC-', 'BI_DB-', 'BI_DD+', 'BI_DD-']);
    assert.match(giga[0].text, /250 Mbps/);
    assert.deepEqual(giga.map((p) => p.wire), ['white-orange', 'orange', 'white-green', 'blue', 'white-blue', 'green', 'white-brown', 'brown']);
    assert.deepEqual(rj45Pins(copperSpeeds[2], 'T568A').map((p) => p.wire), ['white-green', 'green', 'white-orange', 'blue', 'white-blue', 'orange', 'white-brown', 'brown']);
});

test('sfpPinUses', () => {
    const pins = sfpPinUses(sfpSpeeds[1]);
    assert.equal(pins.length, 20);
    assert.deepEqual(pins.filter((p) => p.type === 'data').map((p) => `${p.number} ${p.direction}`), ['12 in', '13 in', '18 out', '19 out']);
    assert.match(pins[17].text, /2\.5 Gbps at 3\.125 GBd/);
    assert.deepEqual(pins.filter((p) => p.text === 'Ground').map((p) => p.number), [1, 10, 11, 14, 17, 20]);
});

test('project keeps the axes on their sides', () => {
    const size = { bits: 1, lanes: 1, mhz: 9 };
    const [x, y] = project(size, 0, 0, 0);
    assert.ok(project(size, 1, 0, 0)[0] < x);
    assert.ok(project(size, 0, 0, 1)[0] > x);
    assert.ok(project(size, 0, 1, 0)[1] > y);
});

test('single pair: the values are the ones of the standards', () => {
    const bits = Object.fromEntries(singlePairSpeeds.map((s) => [s.id, +s.bits.toFixed(2)]));
    assert.deepEqual(bits, { '10BASE-T1L': 2.67, '10BASE-T1S': 0.8, '100BASE-T1': 3, '1000BASE-T1': 2.67, '2.5GBASE-T1': 3.56, '5GBASE-T1': 3.56, '10GBASE-T1': 3.56 });
    // two symbols for each hertz
    for (const s of singlePairSpeeds) assert.ok(Math.abs(parseFloat(s.symbols) / s.mhz - 2) < 1e-3, s.id);
    assert.deepEqual(singlePairPins(singlePairSpeeds[3]).map((p) => `${p.name} ${p.direction}`), ['DATA+ both', 'DATA- both']);
    assert.match(singlePairPins(singlePairSpeeds[1])[0].text, /one at a time/);
});

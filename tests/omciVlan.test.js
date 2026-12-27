import test from 'node:test';
import assert from 'node:assert/strict';
import { vlanExample, vlanRuleExplain, vlanTableBuild, vlanTableParse } from '../.vitepress/theme/lib/omciVlan.js';

const explain = (...rule) => vlanRuleExplain(rule);
const labels = (tags) => tags.map((t) => t.label);

test('vlanTableParse', () => {
    const hex = 'f8 00 00 00 81 a1 80 00 40 0f 00 00 00 08 67 70';
    const [rule] = vlanTableParse(hex);
    assert.deepEqual(rule, [15, 4096, 0, 8, 835, 0, 0, 1, 15, 0, 0, 8, 3310, 0, 0]);
    assert.equal(vlanTableBuild([rule]), hex.replace(/ /g, ''));
    assert.deepEqual(vlanTableParse('0xF8000000,0x81A18000\n0x400F0000:0x00086770'), [rule]);
    assert.equal(vlanTableBuild(vlanTableParse(vlanExample)), vlanExample);
    assert.throws(() => vlanTableParse('zz'), /not valid/);
    assert.throws(() => vlanTableParse('f80000'), /16 bytes/);
});

test('vlanRuleExplain: one tag', () => {
    const swap = explain(15, 4096, 0, 8, 835, 0, 0, 1, 15, 0, 0, 8, 3310, 0);
    assert.deepEqual([swap.action, labels(swap.router), labels(swap.operator)], ['swap', ['VLAN 835'], ['VLAN 3310']]);
    assert.equal(swap.text, 'The router sends VLAN 835 → the stick changes it to VLAN 3310.');
    assert.equal(explain(15, 4096, 0, 8, 835, 0, 0, 1, 15, 0, 0, 8, 4096, 0).action, 'pass');
    assert.equal(explain(15, 4096, 0, 8, 835, 0, 0, 0, 15, 0, 0, 15, 0, 0).action, 'pass');
    assert.match(explain(15, 4096, 0, 8, 835, 0, 0, 1, 15, 0, 0, 5, 4096, 0).text, /keeps the VLAN and sets the priority to 5/);
    assert.match(explain(15, 4096, 0, 8, 835, 0, 1, 1, 15, 0, 0, 8, 3310, 0, 1).title, /only IPv4 DHCPv4/);
    const remove = explain(15, 4096, 0, 8, 835, 0, 0, 1, 15, 0, 0, 15, 0, 0);
    assert.deepEqual([remove.action, remove.operator], ['remove', []]);
    const qinq = explain(15, 4096, 0, 8, 837, 0, 0, 0, 15, 0, 0, 8, 100, 0);
    assert.deepEqual([qinq.action, labels(qinq.operator)], ['add', ['VLAN 100', 'VLAN 837']]);
});

test('vlanRuleExplain: untagged, two tags and default rules', () => {
    const untagged = explain(15, 4096, 0, 15, 4096, 0, 2, 0, 15, 0, 0, 0, 835, 4);
    assert.deepEqual([untagged.action, untagged.title, untagged.isDefault], ['add', 'Untagged at the router, only PPPoE', false]);
    const two = explain(8, 100, 0, 8, 837, 0, 0, 1, 15, 0, 0, 15, 0, 0);
    assert.deepEqual([two.action, labels(two.router), labels(two.operator)], ['remove', ['VLAN 100', 'VLAN 837'], ['VLAN 837']]);
    const drop = explain(15, 4096, 0, 14, 4096, 0, 0, 3, 15, 0, 0, 15, 0, 0);
    assert.deepEqual([drop.action, drop.title, drop.isDefault], ['discard', 'Any VLAN at the router', true]);
    assert.equal(explain(14, 4096, 0, 14, 4096, 0, 0, 0, 15, 0, 0, 15, 0, 0).action, 'pass');
    assert.equal(vlanRuleExplain(vlanTableParse('f80000008000000' + '0' + 'f'.repeat(16))[0]).action, 'delete');
});

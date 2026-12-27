import test from 'node:test';
import assert from 'node:assert/strict';
import { ponNames, documentedSettings, headingAnchor, matches, moduleAccess, moduleSpeed, defaultUni, parseUni } from '../.vitepress/theme/lib/ontFinder.js';

test('headingAnchor gives the anchors of VitePress', () => {
    for (const [heading, anchor] of [['Getting/Setting OMCI hardware version (ME 256)', 'getting-setting-omci-hardware-version-me-256'], ['Getting and Setting S/N', 'getting-and-setting-s-n'], ['2.5G ports', '_2-5g-ports']])
        assert.equal(headingAnchor(heading), anchor);
});

test('documentedSettings reads only the sections that change a value', () => {
    const page = [
        '## Getting ONU GPON Serial Number', '## Setting ONU GPON Serial Number', '## Getting/Setting OMCI equipment ID (ME 257)',
        '## Changing ONU HW/SW Version and gaining access', '```sh', '# set LOID user', '```', '## List of software versions', '## Setting management MAC'
    ].join('\n');
    assert.deepEqual(documentedSettings(page), [
        { id: 'serial', anchor: 'setting-onu-gpon-serial-number' },
        { id: 'equipment', anchor: 'getting-setting-omci-equipment-id-me-257' },
        { id: 'hardware', anchor: 'changing-onu-hw-sw-version-and-gaining-access' },
        { id: 'software', anchor: 'changing-onu-hw-sw-version-and-gaining-access' }
    ]);
});

test('moduleSpeed takes the fastest interface', () => {
    assert.equal(moduleSpeed('2.5 Gbps'), '2.5G');
    assert.equal(moduleSpeed('SGMII, HSGMII'), '2.5G');
    assert.equal(moduleSpeed('10GBASE-R'), '10G');
    assert.equal(moduleSpeed('SGMII'), '1G');
    assert.equal(moduleSpeed('1 Gbps only, no HSGMII'), '1G');
    assert.equal(moduleSpeed(''), '');
});

test('moduleAccess keeps only the available ones', () => {
    assert.deepEqual(moduleAccess({ Web: '✅ user `a`', SSH: '❌', Telnet: '', Serial: 'Yes' }), ['Web', 'Serial']);
});

test('matches applies all the filters', () => {
    const m = { title: 'ODI DFP-34X-2C2', type: 'GPON', kind: 'sfp', speed: '2.5G', uni: ['PPTP'], manufacturer: 'ODI', code: '', chips: [{ model: 'Realtek RTL9601D' }], settings: { serial: '/x/#s' }, firmwares: [], access: ['Web'] };
    assert.ok(matches(m));
    assert.ok(matches(m, { type: 'GPON', kind: 'sfp', speed: '1G', settings: ['serial'], text: 'odi 9601d' }));
    assert.ok(matches(m, { uni: 'PPTP' }));
    assert.ok(!matches(m, { uni: 'VEIP' }));
    assert.ok(!matches({ ...m, uni: [] }, { uni: 'PPTP' }));
    assert.ok(matches({ ...m, type: 'GPON, XGS-PON' }, { type: 'XGS-PON' }));
    assert.ok(!matches(m, { type: 'XGS-PON' }));
    assert.ok(!matches(m, { speed: '10G' }));
    assert.ok(!matches({ ...m, speed: '' }, { speed: '1G' }));
    assert.ok(!matches(m, { settings: ['serial', 'ploam'] }));
    assert.ok(!matches(m, { firmware: true }));
    assert.ok(!matches(m, { access: true }));
});

test('the speed of EPON is in the name and in the filter', () => {
    assert.deepEqual(ponNames('GPON, EPON', '1/1'), ['GPON', 'EPON 1/1']);
    assert.deepEqual(ponNames('EPON'), ['EPON']);
    assert.deepEqual(ponNames('GPON', ''), ['GPON']);
    assert.deepEqual(ponNames(), []);
    const m = { title: 'x', type: 'XGS-PON, EPON', epon: '10/10', kind: 'sfp', speed: '10G', uni: [], chips: [], settings: {}, firmwares: [], access: [] };
    for (const type of ['EPON', 'EPON 10/10', 'XGS-PON']) assert.ok(matches(m, { type }), type);
    for (const type of ['EPON 10/1', 'EPON 1/1', 'GPON']) assert.ok(!matches(m, { type }), type);
    assert.ok(!matches({ ...m, epon: '' }, { type: 'EPON 10/10' }));
});

test('parseUni reads the front matter and refuses other names', () => {
    assert.deepEqual(parseUni('PPTP, VEIP'), ['PPTP', 'VEIP']);
    assert.deepEqual(parseUni(undefined), []);
    assert.throws(() => parseUni('SFU'), /unknown "uni" SFU/);
});

test('defaultUni is the PPTP for the ONTs and the VEIP for the routers, nothing for EPON', () => {
    assert.deepEqual(defaultUni('sfp', 'XGS-PON'), ['PPTP']);
    assert.deepEqual(defaultUni('ont', 'GPON'), ['PPTP']);
    assert.deepEqual(defaultUni('hgu', 'GPON, EPON'), ['VEIP']);
    for (const type of ['EPON', '']) assert.deepEqual(defaultUni('hgu', type), []);
});

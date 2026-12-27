import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
    applySpeed, baseChecksum, checksumOk, decodeBias, decodeDate, decodeOptions, decodePower, decodeTemperature, decodeText, decodeTransceiver,
    decodeVoltage, describeModule, eepromMarkdown, formatLantiq, i2cCommands, isDiagnosticsDump, lantiqCommands, linuxModes, parseDump, parseField, parseLantiq, sfpFields, sfpSpeeds, shortHex, writeField
} from '../.vitepress/theme/lib/sfpEeprom.js';

const speed = (id) => sfpSpeeds.find((s) => s.id === id);
// a GPON stick that declares 1000BASE-LX at 1300 MBd
const stick = () => {
    const b = Array(128).fill(0);
    [0x03, 0x04, 0x01, 0, 0, 0, 0x02, 0, 0, 0, 0, 0x03, 0x0d].forEach((v, i) => (b[i] = v));
    const put = (at, text, size) => [...text.padEnd(size)].forEach((c, i) => (b[at + i] = c.charCodeAt(0)));
    put(20, 'EXAMPLE', 16); put(40, 'GPON-STICK', 16); put(56, '1.0', 4);
    b[63] = baseChecksum(b);
    return b;
};
const rows = (b) => Array.from({ length: b.length / 16 }, (_, i) => b.slice(i * 16, i * 16 + 16).map((v) => v.toString(16).padStart(2, '0')));
const text = (row) => row.map((h) => String.fromCharCode(Math.max(0x2e, parseInt(h, 16)))).join('');

test('parseDump reads the common formats', () => {
    const b = stick();
    const r = rows(b);
    const addr = (i, n) => (i * 16).toString(16).padStart(n, '0');
    const formats = {
        ethtool: 'Offset\t\tValues\n------\t\t------\n' + r.map((x, i) => `0x${addr(i, 4)}:\t\t${x.join(' ')} `).join('\n'),
        i2cdump: '     0  1  2  3  4  5  6  7  8  9  a  b  c  d  e  f    0123456789abcdef\n' + r.map((x, i) => `${addr(i, 2)}: ${x.join(' ')}    ${text(x)}`).join('\n'),
        hexdump: r.map((x, i) => `${addr(i, 8)}  ${x.slice(0, 8).join(' ')}  ${x.slice(8).join(' ')}  |${text(x)}|`).join('\n') + '\n00000080',
        xxd: r.map((x, i) => `${addr(i, 8)}: ${x.join('').match(/.{4}/g).join(' ')}  ${text(x)}`).join('\r\n'),
        plain: r.flat().join(' '),
        joined: r.flat().join(''),
        prefixed: r.flat().map((h) => '0x' + h).join(', ')
    };
    for (const [name, dump] of Object.entries(formats)) assert.deepEqual(parseDump(dump), b, name);
});

test('parseDump expands the repeated lines of hexdump', () => {
    const zero = Array(16).fill('00').join(' ');
    assert.deepEqual(parseDump(`00000000  ${zero}  |................|\n*\n00000040  ${zero}  |................|\n00000050`), Array(80).fill(0));
});

test('parseDump explains the errors', () => {
    assert.throws(() => parseDump('hello'), /known format/);
    assert.throws(() => parseDump(''), /incomplete/);
    assert.throws(() => parseDump(rows(stick()).slice(0, 2).flat().join(' ')), /0x20 is missing/);
    assert.throws(() => parseDump('00: 03 04 XX XX'), /0x02 is missing/);
});

test('applySpeed changes only the fields of the speed and the checksum', () => {
    const b = stick();
    const patched = applySpeed(b, speed('2500BASE-X'));
    assert.deepEqual([3, 6, 10, 11, 12, 36].map((a) => patched[a]), [0, 0, 5, 1, 0x1f, 0]);
    assert.equal(patched[63], patched.slice(0, 63).reduce((a, x) => a + x, 0) % 256);
    const touched = new Set([...sfpFields.map((f) => f.address), 63]);
    patched.forEach((v, a) => { if (!touched.has(a)) assert.equal(v, b[a]); });
    assert.deepEqual(b, stick());
    assert.deepEqual(describeModule(b), { vendor: 'EXAMPLE', model: 'GPON-STICK', revision: '1.0' });
});

test('linuxModes follows the kernel', () => {
    assert.deepEqual(linuxModes(stick()), ['1000baseX']);
    const expected = {
        '1000BASE-X (LX)': ['1000baseX'], '2500BASE-X': ['2500baseX', '1000baseX'],
        '10GBASE-SR': ['10000baseSR'], '10GBASE-LR': ['10000baseLR'], '10GBASE-LRM': ['10000baseLRM'], '10GBASE-ER': ['10000baseER'],
        '1000BASE-T (SGMII)': ['1000baseT'], '2.5GBASE-T': ['2500baseT'], '5GBASE-T': ['5000baseT'],
        '10GBASE-T': ['10000baseT'], '10GBASE-T (30 m)': ['10000baseT']
    };
    for (const s of sfpSpeeds) assert.deepEqual(linuxModes(applySpeed(stick(), s)), expected[s.id], s.id);
    // without compliance codes the nominal rate decides
    const b = stick(); b[6] = 0; b[12] = 0x19;
    assert.deepEqual(linuxModes(b), ['2500baseX']);
});

test('i2cCommands writes the changed bytes, the checksum last', () => {
    const commands = i2cCommands(speed('2500BASE-X'), 5, stick());
    assert.deepEqual(commands.slice(0, 4), ['i2cset -y 5 0x50 0x06 0x00', 'i2cset -y 5 0x50 0x0A 0x05', 'i2cset -y 5 0x50 0x0B 0x01', 'i2cset -y 5 0x50 0x0C 0x1F']);
    assert.match(commands[4], /^i2cset -y 5 0x50 0x3F 0x/);
    assert.equal(commands.length, 5);
    assert.deepEqual(i2cCommands(speed('2500BASE-X'), 5, applySpeed(stick(), speed('2500BASE-X'))), []);
    assert.equal(i2cCommands(speed('2500BASE-X'), 5).length, sfpFields.length + 2);
});

test('the decoders use the units of SFF-8472', () => {
    assert.equal(decodeTemperature('1A80'), '26.5 °C');
    assert.equal(decodeTemperature('FF00'), '-1 °C');
    assert.equal(decodeTemperature('5000'), '80 °C');
    assert.equal(decodeVoltage('80E8'), '3.3 V');
    assert.equal(decodeBias('07D0'), '4 mA');
    assert.equal(decodePower('2710'), '0.00 dBm / 1 mW');
    assert.equal(decodePower('0000'), '0 mW');
    assert.equal(decodeTransceiver('0000000200000005'), '1000BASE-LX, Fibre Channel 100 MB/s, Fibre Channel 200 MB/s');
    assert.equal(decodeTransceiver('2000000000000000'), '10GBASE-LR');
    assert.equal(decodeTransceiver('0000000000000000'), 'No code');
    assert.equal(decodeOptions('001A'), 'RX LOS, TX FAULT, TX DISABLE');
    assert.equal(decodeText('48554157454920200000'), 'HUAWEI');
    assert.equal(decodeText('000FFD0FFE00'), '');
    assert.equal(decodeDate('3232303631352020'), '2022-06-15');
    for (const decode of [decodeTemperature, decodePower, decodeTransceiver, decodeDate]) assert.equal(decode(undefined), '');
});

test('checksumOk and isDiagnosticsDump', () => {
    assert.ok(checksumOk(stick(), 0, 63));
    assert.ok(!checksumOk([...stick().slice(0, 63), 0], 0, 63));
    assert.ok(!checksumOk([1, 2], 0, 63));
    assert.ok(isDiagnosticsDump('# ethtool -e eth1\n0x0000: 00'));
    assert.ok(!isDiagnosticsDump('ethtool -m eth1 hex on\n0x0000: 03'));
});

test('parseDump explains what to do with the decoded output of ethtool', () => {
    assert.throws(() => parseDump('\tIdentifier                                : 0x03 (SFP)\n\tExtended identifier : 0x04'), /hex on/);
});

test('eepromMarkdown has the format of the pages, without the personal data', () => {
    const field = (address, size, name, value, human, description = '') => ({ address, size, name, value, human, description });
    const fields = [
        { name: '**BASE ID FIELDS (SFF-8472)**', description: '' },
        field('0', '1', 'Identifier', '03', 'SFP', 'Type of transceiver'),
        field('20-35', '16', 'Vendor name', '3c623e7b7b', '<b>{{ x | y', 'SFP vendor name (ASCII)'),
        field('63', '1', 'CC_BASE', '93', '✅ Correct', 'Check code'),
        field('68-83', '16', 'Vendor SN', '53313233', 'S123', 'Serial number'),
        field('96-127', '32', 'Vendor data', '3132', '12'),
        field('128-255', '128', 'Reserved', 'ff'.repeat(128), '', 'Reserved'),
        field('8-9', '2', 'Voltage High Alarm', '8ca0', '3.6 V', 'Value expressed in volt subunits'),
        field('40-45', '6', 'MAC address', '021122334455', '02:11:22:33:44:55'),
        field('96-97', '2', 'Temperature', '2d80', '45.5 °C', 'Internally measured module temperature'),
        field('191-214', '24', 'GPON LOID or PLOAM', '00'.repeat(24), '', 'Password'),
        field('233-240', '8', 'GPON SN', '4142', 'AB')
    ];
    const text = eepromMarkdown('A0', fields, { revision: 'Rev 10.2 of SFF-8472' });
    assert.deepEqual(text.split('\n'), [
        '## EEPROM0 layout', '', '| address | size | name | default value | description |', '| --- | --- | --- | --- | --- |',
        '| | | **BASE ID FIELDS (SFF-8472)** | | |',
        '| 0 | 1 | Identifier | `0x03` (SFP) | Type of transceiver |',
        '| 20-35 | 16 | Vendor name | `0x3C 0x62 0x3E 0x7B 0x7B` (&#60;b&#62;&#123;&#123; x &#124; y) | SFP vendor name (ASCII) |',
        '| 63 | 1 | CC_BASE | | Check code |',
        '| 68-83 | 16 | Vendor SN | Unique in each SFP | Serial number |',
        "| 96-127 | 32 | Vendor data | Not sure if it's unique or not | |",
        '| 128-255 | 128 | Reserved | `0xFF 0xFF 0xFF...` | Reserved |',
        '| 8-9 | 2 | Voltage High Alarm | `0x8C 0xA0` (3.6 V) | Value expressed in volt subunits[^subunit] |',
        '| 40-45 | 6 | MAC address | Unique in each SFP | |',
        '| 96 | 1 | Temperature MSB | | Internally measured module temperature |',
        '| 97 | 1 | Temperature LSB | | |',
        '| 191-214 | 24 | GPON LOID or PLOAM | Depends on the configuration of the SFP | Password |',
        '| 233-240 | 8 | GPON SN | Unique in each SFP | |',
        '', '::: info Info', 'For more information, see the Rev 10.2 of SFF-8472 specification.', ':::', '',
        '[^subunit]: The subunits are 10000 times smaller than the specified unit', ''
    ]);
    const all = eepromMarkdown('A2', fields, { hidePersonal: false });
    assert.match(all, /^## EEPROM1 layout/);
    for (const s of ['(S123)', '(02:11:22:33:44:55)', '`0x31 0x32` (12)']) assert.ok(all.includes(s), s);
    assert.equal(shortHex('00'.repeat(128)), '00 × 128');
});

test('parseLantiq reads one or both the variables', () => {
    const variable = (name, bytes) => {
        const lines = [];
        for (let i = 0; i < bytes.length; i += 45) lines.push(Buffer.from(bytes.slice(i, i + 45)).toString('base64'));
        return `begin-base64 644 ${name} @${lines.join('@')}@====@`;
    };
    const a0 = [...stick(), ...Array(512).fill(0)];
    const a2 = Array.from({ length: 640 }, (_, i) => i % 256);
    const toHex = (b) => Buffer.from(b).toString('hex').toUpperCase();
    const both = `${variable('sfp_a0_low_128', a0)}\n---\n\nsfp_a2_info=${variable('sfp_a2_info', a2)}\n`;
    assert.deepEqual(parseLantiq(both), { A0: toHex(a0), A2: toHex(a2) });
    assert.deepEqual(parseLantiq(variable('sfp_a2_info', a2)), { A2: toHex(a2) });
    assert.deepEqual(parseLantiq(variable('other', a0), 'A2'), { A2: toHex(a0) });
    assert.deepEqual(parseLantiq('nothing'), {});
    assert.throws(() => parseLantiq('begin-base64 644 sfp_a0_low_128 @AwQBA@====@'), /not complete/);
});

const lantiqArea = () => Buffer.from([...stick(), ...Array(512).fill(0)]).toString('hex').toUpperCase();

test('formatLantiq is the opposite of parseLantiq', () => {
    const value = formatLantiq('A0', lantiqArea());
    assert.match(value, /^begin-base64 644 sfp_a0_low_128 @AwQB.*==@====@$/);
    assert.equal(value.split('@').length, 18);
    assert.deepEqual(parseLantiq(value), { A0: lantiqArea() });
});

test('writeField computes again only the checksum of the changed bytes', () => {
    const before = lantiqArea();
    const bytes = (h) => [...Buffer.from(h, 'hex')];
    const base = bytes(writeField(before, 'A0', 6, '00'));
    assert.equal(base[6], 0);
    assert.ok(checksumOk(base, 0, 63));
    assert.deepEqual(base.flatMap((b, i) => (b === bytes(before)[i] ? [] : [i])), [6, 63]);
    const serial = bytes(writeField(before, 'A0', 68, '41'));
    assert.deepEqual(serial.flatMap((b, i) => (b === bytes(before)[i] ? [] : [i])), [68, 95]);
    assert.deepEqual(bytes(writeField(before, 'A0', 96, '41')).flatMap((b, i) => (b === bytes(before)[i] ? [] : [i])), [96]);
    assert.ok(checksumOk(bytes(writeField(before, 'A2', 0, '5F00')), 0, 95));
    assert.throws(() => writeField(before, 'A0', 639, '0000'), /outside/);
});

test('parseField', () => {
    assert.equal(parseField('0x00 1a', 'hex', 2), '001A');
    assert.equal(parseField('AB', 'text', 4, 0x20), '41422020');
    assert.equal(parseField('', 'text', 2), '0000');
    assert.equal(parseField('HWTC12ab34CD', 'serial', 8), '4857544312AB34CD');
    assert.equal(parseField('4857544312AB34CD', 'serial', 8), '4857544312AB34CD');
    assert.equal(parseField('02:11:22-33-44:ff', 'mac', 6), '0211223344FF');
    assert.throws(() => parseField('1', 'hex', 1), /1 hexadecimal byte\./);
    assert.throws(() => parseField('abc', 'text', 2), /At most 2/);
    assert.throws(() => parseField('è', 'text', 2), /ASCII/);
    assert.throws(() => parseField('HWTC123', 'serial', 8), /HWTC12345678/);
});

test('lantiqCommands rebuild the value in a shell', () => {
    const area = lantiqArea();
    const dir = mkdtempSync(join(tmpdir(), 'eeprom-'));
    const script = `fw_setenv() { [ $# = 2 ] && printf %s "$2" > '${dir}/saved'; }\nfw_printenv() { :; }\n` +
        lantiqCommands('A0', area).replaceAll('/tmp/', `${dir}/`);
    execFileSync('sh', ['-c', script]);
    assert.equal(readFileSync(join(dir, 'saved'), 'utf8'), formatLantiq('A0', area));
    assert.ok(Math.max(...lantiqCommands('A0', area).split('\n').map((l) => l.length)) < 80);
    rmSync(dir, { recursive: true });
});

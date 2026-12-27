import test from 'node:test';
import assert from 'node:assert/strict';
import { applySpeed, baseChecksum, describeModule, i2cCommands, linuxModes, parseDump, sfpFields, sfpSpeeds } from '../.vitepress/theme/lib/sfpEeprom.js';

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

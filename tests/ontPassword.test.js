import test from 'node:test';
import assert from 'node:assert/strict';
import { ontPassword, ONT_PASSWORD_VARIANTS } from '../.vitepress/theme/lib/ontPassword.js';

// Expected values come from the original Python snippets documented on each
// device page.

test('Nokia G-010S-A (TELUS): ONTUSER password from the firmware version', () => {
    assert.deepEqual(ontPassword('nokia-g010sa-telus', { version: '3FE46398HJJI05' }), [
        { label: 'Username', value: 'ONTUSER' },
        { label: 'Password', value: 's954VSGvss+B' }
    ]);
});

test('Nokia TELUS: the full IMAGEVERSION and its 3-character code agree', () => {
    const full = ontPassword('nokia-g010sa-telus', { version: '3FE46398HJJI05' });
    const code = ontPassword('nokia-g010sa-telus', { version: 'JJI' });
    assert.deepEqual(code, full);
    assert.deepEqual(ontPassword('nokia-g010sa-telus', { version: 'jji' }), full);
});

test('CIG G-97S: SHA-256 of the normalized serial', () => {
    assert.deepEqual(ontPassword('cig-g97s', { serial: 'ALCLa1b2c3d4' }), [
        { label: 'Username', value: 'ONTUSER' },
        { label: 'Password', value: '2733afea4a549bf348de926bc69939a8465ab23d10b2f46914c90a29cb3efea6' }
    ]);
});

test('CIG G-97S: vendor upper-case, last 8 lower-case (serial normalized)', () => {
    const a = ontPassword('cig-g97s', { serial: 'alclABCDEF01' });
    const b = ontPassword('cig-g97s', { serial: 'ALCLabcdef01' });
    assert.deepEqual(a, b);
});

test('Calix / HALNy: static prefix + last 3 MAC octets (lowercase)', () => {
    assert.equal(
        ontPassword('calix-halny', { mac: '00:11:22:AA:BB:CC' })[1].value,
        '9k0J$5JKJPr(F@aLaabbcc'
    );
    assert.equal(
        ontPassword('calix-halny', { mac: 'aabbccddeeff' })[1].value,
        '9k0J$5JKJPr(F@aLddeeff'
    );
});

test('TP-Link XZ000-G7 v1.20: TsPeLbN + last 4 MAC bytes (uppercase)', () => {
    assert.equal(
        ontPassword('tplink-xz000g7', { mac: '02:00:00:12:34:56' })[1].value,
        'TsPeLbN00123456'
    );
    assert.equal(
        ontPassword('tplink-xz000g7', { mac: 'aa-bb-cc-dd-ee-ff' })[1].value,
        'TsPeLbNCCDDEEFF'
    );
});

test('Sercomm FG1000B (1&1): G6m%Z + last 5 serial characters', () => {
    assert.deepEqual(ontPassword('sercomm-fg1000b-1und1', { serial: 'SMBS12345678' }), [
        { label: 'Username', value: '1UND1' },
        { label: 'Password', value: 'G6m%Z45678' }
    ]);
});

test('every variant has at least one field and a generate function', () => {
    for (const [id, variant] of Object.entries(ONT_PASSWORD_VARIANTS)) {
        assert.equal(variant.id, id);
        assert.ok(variant.fields.length >= 1, id);
        assert.equal(typeof variant.generate, 'function', id);
    }
});

test('an unknown variant throws', () => {
    assert.throws(() => ontPassword('does-not-exist', {}));
});

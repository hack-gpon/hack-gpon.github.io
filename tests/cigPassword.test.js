import test from 'node:test';
import assert from 'node:assert/strict';
import { cigpassword_gpon, cigpassword_gpon_sha256 } from '../.vitepress/theme/lib/cigpassword.js';

// Made-up serial numbers; the expected values come from an independent
// Python implementation of both algorithms.
const VECTORS = [
    { serial: 'ALCL00000000', md5: 'tRyLQ9gnCPTtQ2xZ', sha256: 'HUZW5iSpLGjGmYzV' },
    { serial: 'ALCL12345678', md5: 'cwbkgtAPYKaanKFx', sha256: 'ZheQ3kKN7fZmcG9M' },
    { serial: 'alclABCDEF01', md5: 'KhRzbtV9QhViQrKL', sha256: 'JQwvZxS5gab3C7LZ' },
];

test('HMAC-MD5 ONTUSER password', () => {
    for (const { serial, md5 } of VECTORS) {
        assert.equal(cigpassword_gpon(serial, 'ONTUSER'), md5, serial);
    }
});

test('HMAC-SHA256 ONTUSER password (3FE49337BOCK28)', () => {
    for (const { serial, sha256 } of VECTORS) {
        assert.equal(cigpassword_gpon_sha256(serial, 'ONTUSER'), sha256, serial);
    }
});

test('both algorithms normalize the serial: vendor upper case, id lower case', () => {
    assert.equal(cigpassword_gpon_sha256('alcl12345678', 'ONTUSER'), cigpassword_gpon_sha256('ALCL12345678', 'ONTUSER'));
    assert.equal(cigpassword_gpon_sha256('ALCLABCDEF01', 'ONTUSER'), cigpassword_gpon_sha256('alclabcdef01', 'ONTUSER'));
    assert.equal(cigpassword_gpon('ALCLABCDEF01', 'ONTUSER'), cigpassword_gpon('alclabcdef01', 'ONTUSER'));
});

test('the HMAC-SHA256 password is 16 characters of its alphabet', () => {
    const sha = cigpassword_gpon_sha256('ALCL12345678', 'ONTUSER');
    assert.match(sha, /^[ACDEFGHJKLMNPQRSTUVWXYZ2345679abcdefghijkmnpqrstuvwxyz]{16}$/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { isSfpModule, knownText, manufacturer, memorySize, opticalConnector } from '../.vitepress/theme/lib/sfpModules.js';

test('isSfpModule recognizes only the SFP modules', () => {
    for (const s of ['miniONT SFP', 'miniONT SFP+', 'SFP+']) assert.equal(isSfpModule(s), true, s);
    for (const s of ['Desktop ONT', '', undefined]) assert.equal(isSfpModule(s), false, s);
});

test('memorySize keeps the capacity and drops the part numbers', () => {
    assert.equal(memorySize('16 MB SPI NOR (Winbond W25Q128FV)'), '16 MB');
    assert.equal(memorySize('MX35LF1GE4AB 128MB'), '128 MB');
    assert.equal(memorySize('Macronix MX35LF1GE4AB 1 Gbit (128 MB) SPI NAND'), '128 MB');
    assert.equal(memorySize('16 MiB (128 Mbit) SPI NOR'), '16 MB');
    assert.equal(memorySize('1 GB LPDDR3 (Nanya NT6CL256M32AM) (256 MB seen by U-Boot)'), '1 GB');
    assert.equal(memorySize('32 MB / 64 MB'), '32 MB / 64 MB');
    assert.equal(memorySize('?'), '');
    assert.equal(memorySize(), '');
});

test('opticalConnector keeps only the connectors', () => {
    assert.equal(opticalConnector('SC/APC (Tx 1270 nm / Rx 1577 nm), laser driver MACOM M02180'), 'SC/APC');
    assert.equal(opticalConnector('SC/UPC or SC/APC (depends on the variant)'), 'SC/UPC, SC/APC');
    assert.equal(opticalConnector('SC'), 'SC');
    assert.equal(opticalConnector(''), '');
});

test('manufacturer resolves the check mark to the vendor', () => {
    assert.equal(manufacturer('✅', 'CIG'), 'CIG');
    assert.equal(manufacturer('T&W', 'Zyxel'), 'T&W');
    assert.equal(manufacturer(undefined, 'ODI'), '');
});

test('knownText drops the placeholders', () => {
    for (const s of ['', ' ', '?', '-', 'Unknown']) assert.equal(knownText(s), '');
    assert.equal(knownText('HSGMII'), 'HSGMII');
});

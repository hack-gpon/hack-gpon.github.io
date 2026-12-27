import test from 'node:test';
import assert from 'node:assert/strict';
import { connectorClass, ethernetSpeed, isSfpModule, knownText, manufacturer, memorySize, opticalConnector } from '../.vitepress/theme/lib/modules.js';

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
    assert.equal(memorySize('32 MB / 64 MB'), '32 MB, 64 MB');
    assert.equal(memorySize('W25Q32J (4 MB SPI). JEDEC ID `C2 20 16` (Macronix, 32 Mbit)'), '4 MB');
    assert.equal(memorySize('ZB25VQ32BSIG - Zbit Semi 32 Mbit SPI NOR Flash'), '32 Mbit');
    assert.equal(memorySize('512 KB on-chip SRAM'), '512 KB');
    assert.equal(memorySize('DDR2 325MHz'), '');
    assert.equal(memorySize('NAND (256KB block) + eMMC'), '');
    assert.equal(memorySize('2x 512MB DDR3L-1866 NT5CC128M16JR-EK'), '2x 512 MB');
    assert.equal(memorySize('?'), '');
    assert.equal(memorySize(), '');
});

test('connectorClass gives the colour of the polish', () => {
    assert.equal(connectorClass('SC/APC'), 'fibre-plug apc');
    assert.equal(connectorClass('LC/UPC'), 'fibre-plug upc');
    for (const s of ['SC', '', 'SC/APC or SC/UPC']) assert.equal(connectorClass(s), undefined, s);
});

test('opticalConnector keeps only the connectors', () => {
    assert.equal(opticalConnector('SC/APC (Tx 1270 nm / Rx 1577 nm), laser driver MACOM M02180'), 'SC/APC');
    assert.equal(opticalConnector('SC/UPC or SC/APC (depends on the variant)'), 'SC/UPC, SC/APC');
    assert.equal(opticalConnector('SC'), 'SC');
    assert.equal(opticalConnector('SFP w/o MAC'), 'SFP w/o MAC');
    assert.equal(opticalConnector('Unknown'), '');
    assert.equal(opticalConnector(''), '');
});

test('manufacturer resolves the check mark to the vendor', () => {
    assert.equal(manufacturer('✅', 'CIG'), 'CIG');
    assert.equal(manufacturer('T&W', 'Zyxel'), 'T&W');
    assert.equal(manufacturer(undefined, 'ODI'), '');
});

test('knownText drops the placeholders', () => {
    for (const s of ['', ' ', '?', '-', 'Unknown', 'unknow (CIG?)']) assert.equal(knownText(s), '');
    assert.equal(knownText('HSGMII'), 'HSGMII');
});

test('ethernetSpeed finds the fastest port', () => {
    assert.equal(ethernetSpeed('', 'Yes (1x 10GE + 1x GE optional)'), '10G');
    assert.equal(ethernetSpeed('', '', '1x RJ-45 100M/1/2.5/5/10GBase-T'), '10G');
    assert.equal(ethernetSpeed('✅', ''), '2.5G');
    assert.equal(ethernetSpeed('', '', '2.5GBaseT'), '2.5G');
    assert.equal(ethernetSpeed('No (1x GE)'), '1G');
    assert.equal(ethernetSpeed('No', '', '1 × RJ45, 10/100/1000BASE-T'), '1G');
    assert.equal(ethernetSpeed('', '', '4x1G'), '1G');
    assert.equal(ethernetSpeed('No'), '1G');
    assert.equal(ethernetSpeed('Unknown'), '');
    assert.equal(ethernetSpeed(), '');
});

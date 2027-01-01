import test from 'node:test';
import assert from 'node:assert/strict';
import { parseWifi, wifiDeviceName, wifiGeneration, wifiSummary } from '../.vitepress/theme/lib/wifi.js';

const page = (...rows) => `# Hardware Specifications\n\n| | |\n| - | - |\n| Model | X |\n\n# Wi-Fi\n\n${rows.join('\n')}\n\n# Usage\n`;
const header = '| Band | Standard | MIMO | Max PHY rate | Chipset |';
const line = '| ---- | -------- | ---- | ------------ | ------- |';

test('parseWifi reads one radio per row', () => {
    const radios = parseWifi(page(header, line, '| 2.4 GHz | Wi-Fi 4 (802.11n) | 2x2 | 300 Mbps | RTL8192F |', '| 5 GHz | Wi-Fi 5 (802.11ac) | 2x2 | | |'));
    assert.deepEqual(radios, [
        { variant: '', band: '2.4 GHz', standard: 'Wi-Fi 4 (802.11n)', mimo: '2x2', rate: '300 Mbps', chipset: 'RTL8192F' },
        { variant: '', band: '5 GHz', standard: 'Wi-Fi 5 (802.11ac)', mimo: '2x2', rate: '', chipset: '' }
    ]);
    assert.equal(wifiSummary(radios), 'Wi-Fi 5');
});

test('parseWifi reads the variants', () => {
    const radios = parseWifi(page('| Version ' + header, '| --- ' + line, '| B | 5 GHz | Wi-Fi 7 (802.11be) | | | |', '| A | 5 GHz | Wi-Fi 5 (802.11ac) | | | |', '| A | 2.4 GHz | Wi-Fi 4 (802.11n) | | | |'));
    assert.deepEqual(radios.map((r) => r.variant), ['B', 'A', 'A']);
    assert.equal(wifiSummary(radios), 'Wi-Fi 5/7');
});

test('parseWifi ignores the pages without the table', () => {
    assert.deepEqual(parseWifi('# Wi-Fi\n\nText\n\n| a | b |\n'), []);
    assert.deepEqual(parseWifi('## Enable Wi-Fi\n\n| a | b |\n'), []);
    assert.equal(wifiSummary([]), '');
});

test('parseWifi explains the errors', () => {
    assert.throws(() => parseWifi(page('| Band | MIMO |', '| - | - |')), /columns/);
    assert.throws(() => parseWifi(page(header, line, '| 5GHz | | | | |')), /"5GHz" is not valid/);
    assert.throws(() => parseWifi(page(header, line, '| 5 GHz | Wi-Fi 6 | | | |')), /"Wi-Fi 6" is not valid/);
    assert.throws(() => parseWifi(page(header, line, '| 5 GHz | | 4T4R | | |')), /"4T4R" is not valid/);
    assert.throws(() => parseWifi(page(header, line, '| 5 GHz | | | 2.4 Gbps | |')), /"2.4 Gbps" is not valid/);
});

test('wifiGeneration knows only the exact names', () => {
    assert.equal(wifiGeneration('Wi-Fi 6 (802.11ax)'), 6);
    assert.equal(wifiGeneration('ax'), 0);
});

test('wifiDeviceName has the vendor and the model', () => {
    // SFP cages: the title is the vendor, the variants already tell the models apart
    assert.equal(wifiDeviceName({ title: 'Keenetic', models: ['Hero (KN-1013)'] }), 'Keenetic Hero (KN-1013)');
    assert.equal(wifiDeviceName({ title: 'Turris', models: ['Omnia', 'Mox'] }), 'Turris');
    // routers: the parent page is the vendor
    assert.equal(wifiDeviceName({ title: 'HG6145F1', vendor: 'FiberHome' }), 'FiberHome HG6145F1');
    assert.equal(wifiDeviceName({ title: 'ZTE F660', vendor: 'ZTE' }), 'ZTE F660');
    assert.equal(wifiDeviceName({ title: 'FreeBox Pop/IliadBox', vendor: 'Free/Iliad' }), 'FreeBox Pop/IliadBox');
});

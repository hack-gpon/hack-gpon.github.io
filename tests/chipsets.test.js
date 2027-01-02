import test from 'node:test';
import assert from 'node:assert/strict';
import { ponChipsets } from '../.vitepress/theme/lib/chipsets.js';

const table = (...rows) => ['| Chipset | PON | LAN speed | Notes |', '| ------- | --- | --------- | ----- |', ...rows].join('\n');

test('ponChipsets counts every name of a row once', () => {
    assert.deepEqual(ponChipsets(table('| A1, A2 | GPON | | |', '| A2, B1 | EPON | | |')), ['A1', 'A2', 'B1']);
});

test('ponChipsets skips the other names in brackets and the links', () => {
    assert.deepEqual(ponChipsets(table('| BCM6855 (BCM68252) | GPON | | |', '| [Zaram ZX300](/xgs/ont-zaram-zxos11npi) | XGS-PON | | |')), ['BCM6855', 'Zaram ZX300']);
});

test('ponChipsets skips the rows without PON and the CPU cores', () => {
    assert.deepEqual(ponChipsets(table('| EN7516 | | | DSL |', '| FA626TE | GPON | | |')), []);
});

test('ponChipsets finds the columns from the header', () => {
    assert.deepEqual(ponChipsets('| Die | Chipset | PON |\n| --- | --- | --- |\n| [D1](/x) | A1, A2 | GPON |\n| D1 | A3 | |'), ['A1', 'A2']);
});

test('ponChipsets reads only the tables of the chipsets', () => {
    const other = '| Device | PON |\n| --- | --- |\n| X1 | GPON |\n';
    assert.deepEqual(ponChipsets(`${other}\n${table('| A1 | GPON | | |')}\n\n${other}\n| Chipset | [Realtek RTL9601D](/chipset-realtek-rtl960x) |\n| System | Linux |`), ['A1']);
    assert.deepEqual(ponChipsets(), []);
});

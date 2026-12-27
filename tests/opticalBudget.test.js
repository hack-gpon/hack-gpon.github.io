import test from 'node:test';
import assert from 'node:assert/strict';
import { budgetState, classes, lineLoss } from '../.vitepress/theme/lib/opticalBudget.js';

test('lineLoss adds splitters, fibre and connectors', () => {
    const { parts, total } = lineLoss({ split1: 8, split2: 8, km: 10, connectors: 4 });
    assert.deepEqual(parts.map((p) => p.loss.toFixed(1)), ['21.0', '3.5', '1.2']);
    assert.equal(total.toFixed(1), '25.7');
    assert.equal(lineLoss({ split1: 1, split2: 1, km: 0, connectors: 0 }).total, 0);
});

test('budgetState compares the loss with the class', () => {
    const range = classes.GPON['B+'];
    assert.deepEqual([12.9, 13, 25, 25.1, 28, 28.1].map((x) => budgetState(x, range)), ['strong', 'good', 'good', 'edge', 'edge', 'weak']);
});

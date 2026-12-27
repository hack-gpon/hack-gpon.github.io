import test from 'node:test';
import assert from 'node:assert/strict';
import { budgetState, classes, lineLoss, receiveState } from '../.vitepress/theme/lib/opticalBudget.js';

test('lineLoss adds splitters, fibre and connectors', () => {
    const { parts, total } = lineLoss({ split1: 8, split2: 8, km: 10, connectors: 4 });
    assert.deepEqual(parts.map((p) => p.loss.toFixed(1)), ['21.0', '3.5', '1.2']);
    assert.equal(total.toFixed(1), '25.7');
    assert.equal(lineLoss({ split1: 1, split2: 1, km: 0, connectors: 0 }).total, 0);
});

test('budgetState compares the loss with the class', () => {
    const range = classes.GPON['B+'].loss;
    assert.deepEqual([12.9, 13, 25, 25.1, 28, 28.1].map((x) => budgetState(x, range)), ['strong', 'good', 'good', 'edge', 'edge', 'weak']);
});

test('receiveState compares the received power with the limits of the ONT', () => {
    const range = classes.GPON['B+'].ontRx;
    assert.deepEqual([-7, -8, -8.5, -9, -20, -24, -24.1, -27, -27.1].map((x) => receiveState(x, range)), ['strong', 'high', 'high', 'good', 'good', 'good', 'edge', 'edge', 'weak']);
});

test('the power of each class covers its loss, in the two directions', () => {
    for (const [pon, list] of Object.entries(classes)) {
        for (const [name, c] of Object.entries(list)) {
            if (!c.oltTx) continue;
            for (const [tx, rx] of [[c.oltTx, c.ontRx], [c.ontTx, c.oltRx]]) {
                assert.ok(tx[0] - rx[0] >= c.loss[1], `${pon} ${name}: too little light with the maximum loss`);
                assert.ok(tx[1] - rx[1] <= c.loss[0], `${pon} ${name}: too much light with the minimum loss`);
            }
        }
    }
});

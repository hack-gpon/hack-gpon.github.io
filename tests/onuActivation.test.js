import test from 'node:test';
import assert from 'node:assert/strict';
import { activationState, onuStates, scenarios, stepSeconds, stepTime } from '../.vitepress/theme/lib/onuActivation.js';

const states = (id) => scenarios.find((s) => s.id === id).steps.map((s) => s.state).filter((s, i, all) => s !== all[i - 1]);

test('the scenarios go through the states in the right order', () => {
    assert.deepEqual(states('normal'), ['O1', 'O2', 'O3', 'O4', 'O5']);
    assert.deepEqual(states('fake'), ['O3', 'O4', 'O5']);
    assert.deepEqual(states('loop'), ['O2', 'O3', 'O4', 'O5', 'O1']);
    assert.deepEqual(states('back'), ['O5', 'O1']);
    for (const { steps } of scenarios) for (const s of steps) assert.ok(onuStates.some((o) => o.id === s.state));
});

test('every message has a sender', () => {
    for (const { steps } of scenarios) for (const s of steps) assert.equal(!!s.message, !!s.from);
});

test('the time chooses the step, and the message goes from 0 to 1', () => {
    for (const { steps } of scenarios) {
        for (let t = 0; t < steps.length * stepSeconds * 2; t += 0.1) {
            const { index, at } = activationState(steps, t);
            assert.ok(index >= 0 && index < steps.length);
            assert.ok(at >= 0 && at <= 1);
        }
        steps.forEach((_, i) => assert.equal(activationState(steps, stepTime(i)).index, i));
        assert.equal(activationState(steps, stepTime(steps.length)).index, 0);
    }
});

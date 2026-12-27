import test from 'node:test';
import assert from 'node:assert/strict';
import { rj45Labels, rj45Scene, rj45Views, size } from '../.vitepress/theme/lib/rj45Model.js';

const x = (view, pin) => rj45Labels(view).find((l) => l.pin === pin).x;
const order = (view) => rj45Scene(view).map((i) => i.type);

test('contacts towards you and cable down: the pin 1 is on the left', () => {
    assert.ok(x({ yaw: 180, pitch: 80 }, 1) < x({ yaw: 180, pitch: 80 }, 8));
    assert.ok(x(rj45Views.contacts, 1) < x(rj45Views.contacts, 8));
    // the contacts are over the plug, the clip is behind
    assert.ok(order(rj45Views.contacts).indexOf('contact') > order(rj45Views.contacts).indexOf('body'));
    assert.ok(order(rj45Views.contacts).indexOf('clip') < order(rj45Views.contacts).indexOf('inside'));
});

test('clip towards you: the pin 1 is on the right', () => {
    assert.ok(x(rj45Views.clip, 1) > x(rj45Views.clip, 8));
    assert.ok(order(rj45Views.clip).indexOf('clip') > order(rj45Views.clip).indexOf('body'));
    assert.ok(order(rj45Views.clip).indexOf('contact') < order(rj45Views.clip).indexOf('inside'));
});

test('a box never shows more than three sides', () => {
    for (let yaw = 0; yaw < 360; yaw += 17) {
        for (let pitch = -90; pitch <= 90; pitch += 15) {
            const body = rj45Scene({ yaw, pitch }).find((i) => i.type === 'body');
            assert.ok(body.faces.length >= 1 && body.faces.length <= 3, `${yaw} ${pitch}`);
        }
    }
});

test('the texts are inside the drawing in all the views of the buttons', () => {
    for (const [name, view] of Object.entries(rj45Views)) {
        for (const l of rj45Labels(view)) {
            assert.ok(l.x > 12 && l.x < size.width - 12 && l.y > 12 && l.y < size.height - 12, `${name} ${l.text} ${l.x} ${l.y}`);
        }
    }
});

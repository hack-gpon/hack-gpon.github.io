import test from 'node:test';
import assert from 'node:assert/strict';
import { bandWidths, findLink, fitLink, fromQuery, isValid, linkRate, mloRate, modulations, toQuery } from '../.vitepress/theme/lib/wifiSpeed.js';

const link = (std, band, width, streams, mcs) => ({ std, band, width, streams, mcs });

test('linkRate gives the speeds of the standards', () => {
    for (const [l, rate] of [
        [link(4, '2.4', 20, 1, 7), 72], [link(4, '5', 40, 2, 7), 300], [link(4, '5', 40, 4, 7), 600],
        [link(5, '5', 80, 1, 9), 433], [link(5, '5', 160, 2, 9), 1733], [link(5, '5', 80, 3, 9), 1300], [link(5, '5', 160, 8, 9), 6933],
        [link(6, '2.4', 40, 2, 11), 574], [link(6, '5', 160, 2, 11), 2402], [link(6, '6', 160, 8, 11), 9608],
        [link(7, '5', 160, 2, 13), 2882], [link(7, '6', 320, 4, 13), 11529], [link(7, '6', 320, 8, 13), 23059]
    ]) {
        assert.ok(isValid(l));
        assert.equal(Math.round(linkRate(l)), rate);
    }
});

test('each band has its widest channel', () => {
    assert.deepEqual(bandWidths(7, '2.4'), [20, 40]);
    assert.equal(bandWidths(7, '5').at(-1), 160);
    assert.equal(bandWidths(7, '6').at(-1), 320);
    assert.equal(bandWidths(6, '6').at(-1), 160);
    assert.deepEqual(bandWidths(5, '2.4'), []);
    assert.ok(!isValid(link(7, '5', 320, 2, 13)));
    assert.ok(!isValid(link(5, '5', 20, 1, 9)));
});

test('modulations start with the right standard', () => {
    assert.deepEqual(modulations.map((m) => [m.name, m.since]), [['BPSK', 4], ['QPSK', 4], ['16-QAM', 4], ['64-QAM', 4], ['256-QAM', 5], ['1024-QAM', 6], ['4096-QAM', 7]]);
});

test('fitLink goes back into the limits', () => {
    assert.deepEqual(fitLink(link(7, '5', 320, 2, 13)), link(7, '5', 160, 2, 13));
    assert.deepEqual(fitLink(link(5, '6', 320, 8, 13)), link(5, '5', 160, 8, 9));
    assert.deepEqual(fitLink(link(4, '2.4', 160, 8, 13)), link(4, '2.4', 40, 4, 7));
    assert.deepEqual(fitLink(link(5, '5', 20, 2, 9)), link(5, '5', 20, 2, 8));
});

test('mloRate adds the links only when they are used together', () => {
    const links = [link(7, '6', 320, 2, 13), link(7, '5', 160, 2, 13)];
    assert.equal(Math.round(mloRate(links, true)), 8647);
    assert.equal(Math.round(mloRate(links, false)), 5765);
});

test('findLink reads the rounded speeds of the data sheets', () => {
    assert.deepEqual(findLink(7, '5', 2, 2882), link(7, '5', 160, 2, 13));
    assert.deepEqual(findLink(7, '6', 4, 11520), link(7, '6', 320, 4, 13));
    assert.deepEqual(findLink(6, '5', 4, 2402), link(6, '5', 80, 4, 11));
    assert.equal(findLink(6, '5', 2, 9999), undefined);
    assert.equal(findLink(0, '5', 2, 2402), undefined);
});

test('the address keeps the link and refuses the wrong ones', () => {
    const l = link(6, '2.4', 40, 2, 11);
    assert.deepEqual(fromQuery(toQuery(l)), l);
    for (const q of ['', 'std=7', toQuery(link(7, '5', 320, 2, 13)), toQuery(link(9, '5', 80, 2, 1)), toQuery(link(7, '5', 80, 0, 1)), toQuery(link(7, '5', 80, 2, 99))])
        assert.equal(fromQuery(q), undefined);
});

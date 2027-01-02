import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMarkup, parseRouterFreedom } from '../.vitepress/theme/lib/routerFreedom.js';

const intro = '** The NTP and Router Freedom **\n\nPositions **[[https://fsfe.org/ntp | (Point A, B and C)]]**, which directly affects Router Freedom. \n\n';
const outro = "\n\n** Further information **\n\n**[[https://nra.example/ | NRA's website ]]**\n\n** [[https://berec.example/ | BEREC Report]]**";
const country = (name, color, note) => ({ properties: { name, description: intro + note + outro, _umap_options: { color } } });

test('parseRouterFreedom keeps only the text of the country, and sorts by state', () => {
    const rows = parseRouterFreedom({ features: [
        country('Spain', 'DarkRed', '**Not defined**.'),
        country('Italy', 'Gold', '**Point A**. Exception for FTTH.'),
        country('The Netherlands', 'LimeGreen', '**Point A**.\n\n**[[https://fsfe.org/nl | FSFE report]]**'),
        country('Belgium', 'LimeGreen', '**Point A**.'),
        country('Malta', 'Blue', 'New colour.')
    ] });
    assert.deepEqual(rows.map((r) => [r.name, r.status]), [['Belgium', 'free'], ['Netherlands', 'free'], ['Italy', 'limited'], ['Spain', 'none'], ['Malta', 'unknown']]);
    assert.deepEqual(rows[2].note, [{ text: 'Point A. Exception for FTTH.' }]);
    assert.deepEqual(rows[1].note, [{ text: 'Point A. ' }, { text: 'FSFE report', url: 'https://fsfe.org/nl' }]);
    assert.match(rows[2].siteNote.map((part) => part.text).join(''), /only the external ONT/);
    assert.deepEqual(rows[3].siteNote, []);
    assert.equal(rows[0].regulator, 'https://nra.example/');
});

test('parseMarkup makes links only for http and https', () => {
    assert.deepEqual(parseMarkup('a [[javascript:alert(1) | b]] [[https://c.org]]'), [{ text: 'a ' }, { text: 'b' }, { text: ' ' }, { text: 'https://c.org', url: 'https://c.org' }]);
});

test('parseRouterFreedom refuses data that is not the map', () => {
    for (const data of [null, {}, { features: [] }, { features: [{ properties: { name: 'Italy' } }] }])
        assert.throws(() => parseRouterFreedom(data), /Router Freedom map/);
});

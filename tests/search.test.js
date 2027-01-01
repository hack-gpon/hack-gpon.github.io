import test from 'node:test';
import assert from 'node:assert/strict';
import MiniSearch from 'minisearch';
import { searchOptions, withPageTitle } from '../.vitepress/theme/lib/search.js';

const heading = (level, text, id) => `<h${level} id="${id}" tabindex="-1">${text} <a class="header-anchor" href="#${id}">&#8203;</a></h${level}>`;

test('withPageTitle puts the title of the page above its headings', () => {
    const html = withPageTitle(`<p>Intro</p>${heading(1, 'Hardware', 'hardware')}<p>x</p>${heading(2, 'Serial', 'serial')}`, { title: 'Huawei MA5671A' });
    assert.match(html, /^<h1>Huawei MA5671A <a href="#page-title"><\/a><\/h1>\s*<p>Intro<\/p>/);
    assert.match(html, /<h2 id="hardware".*?<\/h2><p>x<\/p><h3 id="serial".*<\/h3>$/);
});

test('withPageTitle indexes the alias and the description, escaped', () => {
    const html = withPageTitle('', { title: 'A & <B>', alias: 'CIG G-97S', description: 'Some text' });
    assert.match(html, /<h1>A &amp; &lt;B&gt; /);
    assert.match(html, /CIG G-97S/);
    assert.match(html, /Some text/);
});

test('withPageTitle leaves the pages without a title or with their own header as they are', () => {
    assert.equal(withPageTitle('<h1>x</h1>', {}), '<h1>x</h1>');
    assert.equal(withPageTitle('<h1>x</h1>', { title: 'Home', header: false }), '<h1>x</h1>');
});

/** Like VitePress: the functions reach the browser as text, so they cannot use anything outside of them. */
const overTheWire = (fn) => new Function(`return ${fn.toString()}`)();

test('the search finds the page of a model first, however it is written', () => {
    const index = new MiniSearch({ fields: ['title', 'titles', 'text'], storeFields: ['title'], tokenize: overTheWire(searchOptions.options.tokenize) });
    const doc = (id, title, text = '', titles = []) => index.add({ id, title, titles, text });
    doc('/ont-nokia-g-010s-a/#page-title', 'Nokia G-010S-A');
    doc('/ont-nokia-g-010s-p/#page-title', 'Nokia G-010S-P');
    doc('/firmware-huawei-ma5671a/#page-title', 'Huawei MA5671A original firmware', 'MA5671A MA5671A');
    doc('/ont-huawei-ma5671a/#page-title', 'Huawei MA5671A');
    doc('/ont-huawei-ma5671a/#eeprom', 'EEPROM tool for MA5671A', 'MA5671A', ['Huawei MA5671A']);
    doc('/router/ont-tozed/#wi-fi', 'Wi-Fi', 'a an all ac ax g gb ghz gain antenna');
    const { tokenize, prefix, boostDocument } = searchOptions.searchOptions;
    const options = { fuzzy: 0.2, boost: { title: 4, text: 2, titles: 1 }, tokenize: overTheWire(tokenize), prefix: overTheWire(prefix), boostDocument: overTheWire(boostDocument) };
    const find = (query) => index.search(query, options).map((r) => r.id);
    for (const query of ['g-010s-a', 'G-010S-A', 'g010sa', 'nokia g-010s-a', '010s-a', 'g 010s a']) {
        assert.equal(find(query)[0], '/ont-nokia-g-010s-a/#page-title', query);
    }
    assert.ok(!find('g-010s-a').includes('/router/ont-tozed/#wi-fi'));
    assert.equal(find('g-010s-p')[0], '/ont-nokia-g-010s-p/#page-title');
    assert.equal(find('ma5671a')[0], '/ont-huawei-ma5671a/#page-title');
    assert.equal(find('wi-fi')[0], '/router/ont-tozed/#wi-fi');
});

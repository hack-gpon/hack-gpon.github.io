import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { follow, issueUrl, start, steps } from '../.vitepress/theme/lib/diagnosis.js';

/** Same rule as VitePress for the id of a heading. */
const slugify = (text) => text.normalize('NFKD').replace(/[\u0300-\u036F]/g, '').replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, '-')
    .replace(/^-+|-+$/g, '').replace(/^(\d)/, '_$1').toLowerCase();

/** Ids of the headings of a page, as made by VitePress. */
const anchors = (file) => [...readFileSync(new URL(`../${file}`, import.meta.url), 'utf8').matchAll(/^#+ (.+?)\s*$/gm)]
    .map(([, title]) => /\{#([^}]+)\}$/.exec(title)?.[1] ?? slugify(title.replace(/\[\^[^\]]+\],?/g, '').replace(/`/g, '')));

const files = {
    '/faq': 'faq.md', '/clone-ont': 'clone-ont.md', '/find-ont': 'find-ont.md', '/gpon-auth': 'gpon/gpon-auth.md', '/optical-power': 'gpon/optical-power.md',
    '/slow-upload': 'gpon/slow-upload.md', '/congestion-control': 'gpon/congestion-control.md', '/chipset-realtek-rtl960x': 'chipset/chipset-realtek-rtl960x.md'
};

test('every step is reachable, and every answer leads to a step', () => {
    const seen = new Set();
    const visit = (name, before = []) => {
        assert.ok(steps[name], `step ${name}`);
        assert.ok(!before.includes(name), `loop on ${name}`);
        seen.add(name);
        for (const [, next] of steps[name].answers ?? []) visit(next, [...before, name]);
    };
    visit(start);
    assert.deepEqual(Object.keys(steps).filter((name) => !seen.has(name)), []);
});

test('a step is a question or a result with something to try', () => {
    for (const [name, step] of Object.entries(steps)) {
        if (step.question) assert.ok(step.answers.length > 1 && !step.title, name);
        else assert.ok(step.title && step.try.length && step.links.length, name);
    }
});

test('the anchors of the links exist', () => {
    for (const [, link] of Object.values(steps).flatMap((s) => s.links ?? [])) {
        const [page, anchor] = link.split('#');
        if (anchor) assert.ok(anchors(files[page]).includes(anchor), link);
    }
});

test('the answers go in the form of the issue', () => {
    const now = follow([0, 3, 1, 0]);
    assert.equal(now.name, 'fake');
    const url = new URL(issueUrl(now));
    assert.equal(url.searchParams.get('template'), 'problem.yml');
    assert.match(url.searchParams.get('problem'), /What is the state of the ONU\? O5, and it stays there/);
});

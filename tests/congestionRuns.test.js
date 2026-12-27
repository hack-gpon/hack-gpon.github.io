import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { paths, runs } from '../.vitepress/theme/lib/congestionRuns.js';

test('every path has the four runs of ten seconds, and the page shows the same averages', () => {
    const page = readFileSync(new URL('../gpon/congestion-control.md', import.meta.url), 'utf8');
    for (const path of paths) {
        const four = ['cubic', 'bbr'].flatMap((cc) => [1, 8].map((n) => runs.find((r) => r.path === path.id && r.cc === cc && r.connections === n)));
        assert.ok(four.every((r) => r?.speeds.length === 10), path.id);
        assert.ok(page.includes(`| ${four.map((r) => r.average).join(' | ')} |`), path.id);
    }
});

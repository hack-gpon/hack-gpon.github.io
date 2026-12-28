import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const list = (dir, end) => fs.readdirSync(dir, { recursive: true }).filter((f) => f.endsWith(end)).map((f) => `${dir}/${f}`);

test('the text of the SVG images is in Inter, that is inside the file', () => {
    for (const file of list('public/assets/img', '.svg')) {
        const svg = fs.readFileSync(file, 'utf8');
        if (!svg.includes('<text')) continue;
        for (const [, family] of svg.matchAll(/font-family="([^"]*)"/g)) assert.match(family, /^Inter\b/, file);
        assert.match(svg, /@font-face\{font-family:Inter;[^}]*url\(data:font\/woff2;base64,/, file);
    }
});

test('the drawings inside the pages use the font of the site', () => {
    for (const file of ['ont', 'ont-xgs', 'ont-epon', 'firmware'].flatMap((dir) => list(dir, '.md'))) {
        for (const [svg] of fs.readFileSync(file, 'utf8').matchAll(/<svg[\s\S]*?<\/svg>/g)) assert.doesNotMatch(svg, /font-family/, file);
    }
});

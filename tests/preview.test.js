import test from 'node:test';
import assert from 'node:assert/strict';
import { deviceRows, deviceSummary, firstImage, pageTopics } from '../.vitepress/theme/lib/preview.js';
import { pageCard, pictureNames, textWidth, wrapText } from '../.vitepress/theme/lib/previewCard.js';

test('deviceSummary writes only what is known', () => {
    const device = { type: 'GPON', kind: 'sfp', chips: [{ model: 'Realtek RTL9601D' }, { model: 'Realtek RTL9601D' }], speed: '2.5G', access: ['Web', 'Serial'] };
    assert.equal(deviceSummary(device), 'GPON SFP stick · Realtek RTL9601D · 2.5G Ethernet · access by Web, Serial. Hardware, login, commands and firmware.');
    assert.equal(deviceSummary({ type: '', kind: 'hgu', chips: [], speed: '', access: [] }), 'router. Hardware, login, commands and firmware.');
});

test('firstImage takes the first photo, also in a folder', () => {
    assert.equal(firstImage('<ImageFigure alt="x" file="a\\b.png" />\n<ImageFigure file="c.jpg" />'), 'a/b.png');
    assert.equal(firstImage('no photos'), undefined);
});

test('firstImage skips the screenshots and the diagrams', () => {
    assert.equal(firstImage('<ImageFigure file="a.png" alt="Status page of the PON line" />\n<ImageFigure file="b.jpg" alt="Front" />'), 'b.jpg');
    assert.equal(firstImage('<ImageFigure file="a.png" alt="Procedure for changing the SN" />'), undefined);
});

test('firstImage prefers the front, then the outside, then the board', () => {
    const tag = (file, alt = '') => `<ImageFigure file="${file}" alt="${alt}" />`;
    assert.equal(firstImage(tag('x_rear.jpg') + tag('x_inside.jpg') + tag('x_front.jpg')), 'x_front.jpg');
    assert.equal(firstImage(tag('pcb-top.jpg') + tag('x.jpg')), 'x.jpg');
    assert.equal(firstImage(tag('x_serial.jpg') + tag('pcb.jpg')), 'pcb.jpg');
    assert.equal(firstImage(tag('x_ttl.jpg', 'TTL Pads')), undefined);
});

test('deviceRows leaves empty what is not known', () => {
    const rows = Object.fromEntries(deviceRows({ chips: [{ model: 'ZTE ZX279128S' }], interfaces: '4×1G', wifi: 'Wi-Fi 5/6', flash: '', ram: '256 MB', optics: '', access: ['Web'] }));
    assert.deepEqual(rows, { Chipset: 'ZTE ZX279128S', Ethernet: '4×1G', 'Wi-Fi': '5/6', Memory: '256 MB RAM', Connector: '', Access: 'Web' });
});

test('pageTopics lists the main headings, without the comments of the code', () => {
    const source = '# Standards {#std}\n```sh\n# a comment\n```\n## Detail\n# State: `Ox`[^a],[^b]\n# References';
    assert.equal(pageTopics(source), 'Standards · State: Ox');
});

test('wrapText keeps the lines in the width and marks what is cut', () => {
    const text = 'Huawei MA5671A, Nokia G-010S-P, FS.com GPON-ONU-34-20BI, AVeryLongWordThatDoesNotFitInOneLineAtAll';
    for (const max of [1, 2, 9]) {
        const lines = wrapText(text, 12, max);
        assert.ok(lines.length <= max);
        for (const line of lines) assert.ok(textWidth(line) <= 12, line);
        assert.equal(lines.at(-1).endsWith('…'), max < 9);
    }
});

test('the cards are complete, and the text is escaped', () => {
    for (const picture of pictureNames) {
        const svg = pageCard({ title: 'T&W <b>', subtitle: 'GPON', rows: [['Chipset', 'A & B'], ['Wi-Fi', '']], text: 'x < y', picture });
        assert.doesNotMatch(svg, /undefined|NaN|\[object|&(?!amp;|lt;)|<b>|Wi-Fi/, picture);
    }
    assert.match(pageCard({ title: 'Nokia', drawing: 'nokia-g-010s-a' }), /class="sfp-drawing"/);
    assert.doesNotMatch(pageCard({ title: 'Nokia', photo: true }), /class="(picture|sfp-drawing)"/);
});

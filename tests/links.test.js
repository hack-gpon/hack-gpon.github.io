import test from 'node:test';
import assert from 'node:assert/strict';
import { MARKER, reportBroken } from '../scripts/lib/linkIssue.mjs';
import { extractLinks, linkStatus } from '../scripts/lib/links.mjs';

test('extractLinks finds the external links', () => {
    assert.deepEqual(extractLinks('[a](https://a.org/x_(y)) and <https://b.org/>. See https://c.org/d.'), ['https://a.org/x_(y)', 'https://b.org/', 'https://c.org/d']);
    assert.deepEqual(extractLinks('https://a.org/#one https://a.org/#two'), ['https://a.org/']);
});

test('extractLinks skips local addresses, code and the links marked as dead', () => {
    assert.deepEqual(extractLinks('http://192.168.1.1/ `https://a.org/$X` ~~[old](https://dead.org/)~~\n```sh\ncurl https://b.org/\n```\n'), []);
    assert.deepEqual(extractLinks('<svg xmlns="http://www.w3.org/2000/svg">'), []);
});

test('linkStatus calls broken only what surely is', () => {
    for (const [answer, state] of [[{ status: 200 }, 'ok'], [{ status: 404 }, 'broken'], [{ status: 410 }, 'broken'], [{ error: 'ENOTFOUND' }, 'broken'], [{ status: 403 }, 'unknown'], [{ status: 503 }, 'unknown'], [{ error: 'TimeoutError' }, 'unknown']])
        assert.equal(linkStatus(answer), state);
});

const broken = ['https://a.org/x', 'https://a.org/x/y'].map((url) => ({ url, line: `- 404: <${url}> (\`a.md\`)` }));
const bot = { login: 'github-actions[bot]' };
/** Fake GitHub with the given issues and comments: returns the requests that write. */
async function run(links, issues, comments = []) {
    const writes = [];
    const result = await reportBroken(links, async (method, path, body) => {
        if (method === 'POST') { writes.push([path, body]); return { number: 7 }; }
        return path.includes('/comments') ? comments : issues;
    });
    return { result, writes };
}

test('reportBroken opens an issue only when a link is broken', async () => {
    assert.equal((await run([], [])).writes.length, 0);
    const { writes } = await run(broken, [{ number: 1, body: 'another issue' }]);
    assert.equal(writes.length, 1);
    assert.equal(writes[0][0], '/issues');
    assert.ok(writes[0][1].body.includes(MARKER) && broken.every((b) => writes[0][1].body.includes(b.line)));
});

test('reportBroken adds only the new links to the open issue', async () => {
    const issue = { number: 3, body: `${MARKER}\n${broken[1].line}` };
    const { writes } = await run(broken, [issue]);
    assert.deepEqual(writes, [['/issues/3/comments', { body: `New broken links:\n\n${broken[0].line}` }]]);
    assert.equal((await run(broken, [issue], [{ user: bot, body: broken[0].line }])).writes.length, 0);
    // the comments of the other people do not hide a link
    assert.equal((await run(broken, [issue], [{ user: { login: 'someone' }, body: broken[0].line }])).writes.length, 1);
});

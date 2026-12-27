// Check the external links of the pages: `npm run check-links`, and every week
// from .github/workflows/check-links.yml. The internal links are already checked
// by `vitepress build`.
//
// A link is broken when the site answers 404 or 410, or when its domain does not
// exist. The sites that refuse the automatic requests (403, 429, timeouts, ...)
// are only listed: they have to be opened by hand.
//
// With GITHUB_TOKEN and GITHUB_REPOSITORY the broken links are written in an issue.
import { appendFile, readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { reportBroken } from './lib/linkIssue.mjs'
import { extractLinks, linkStatus } from './lib/links.mjs'

const CONCURRENCY = 16
const TIMEOUT = 20_000
const HEADERS = {
  'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36',
  accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
  'accept-language': 'en'
}

const files = execFileSync('git', ['ls-files', '*.md', '.vitepress/theme/**/*.vue'], { encoding: 'utf8' }).split('\n').filter(Boolean)
/** @type {Map<string, Set<string>>} pages of every link */
const links = new Map()
for (const file of files) {
  for (const url of extractLinks(await readFile(file, 'utf8'))) {
    if (!links.has(url)) links.set(url, new Set())
    links.get(url).add(file)
  }
}

async function request(url) {
  try {
    const response = await fetch(url, { headers: HEADERS, redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT) })
    await response.body?.cancel()
    return { status: response.status }
  } catch (error) {
    return { error: error.cause?.code ?? error.name }
  }
}

/** One request at a time for each host, or many sites answer 429. */
const hosts = new Map()
for (const url of links.keys()) {
  const host = new URL(url).host
  if (!hosts.has(host)) hosts.set(host, [])
  hosts.get(host).push(url)
}

const results = []
const queue = [...hosts.values()].sort((a, b) => b.length - a.length)
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length) {
      for (const url of queue.shift()) {
        let answer = await request(url)
        // a second try before calling it broken: a refusal does not change
        if (linkStatus(answer) !== 'ok' && ![401, 403, 429].includes(answer.status)) answer = await request(url)
        results.push({ url, answer: answer.status ?? answer.error, state: linkStatus(answer) })
      }
    }
  })
)

const list = (state) =>
  results
    .filter((r) => r.state === state)
    .sort((a, b) => a.url.localeCompare(b.url))
    .map((r) => ({ url: r.url, line: `- ${r.answer}: <${r.url}> (${[...links.get(r.url)].map((f) => `\`${f}\``).join(', ')})` }))
const broken = list('broken')
const unknown = list('unknown')

const report = [
  `# External links: ${links.size} checked, ${broken.length} broken`,
  ...(broken.length ? ['', '## Broken', '', ...broken.map((l) => l.line)] : []),
  ...(unknown.length ? ['', '## To open by hand', '', 'The site did not answer to the automatic request.', '', ...unknown.map((l) => l.line)] : []),
  ''
].join('\n')
console.log(report)
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, report)

const { GITHUB_TOKEN, GITHUB_REPOSITORY, GITHUB_API_URL = 'https://api.github.com' } = process.env
if (GITHUB_TOKEN && GITHUB_REPOSITORY) {
  const done = await reportBroken(broken, async (method, path, body) => {
    const response = await fetch(`${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}${path}`, {
      method,
      headers: { authorization: `Bearer ${GITHUB_TOKEN}`, accept: 'application/vnd.github+json' },
      body: body && JSON.stringify(body)
    })
    if (!response.ok) throw new Error(`${method} ${path}: ${response.status} ${await response.text()}`)
    return response.json()
  })
  console.log(done)
} else {
  process.exitCode = broken.length ? 1 : 0
}

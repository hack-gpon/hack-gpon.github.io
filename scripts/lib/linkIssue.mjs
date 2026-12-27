/** Hidden text that marks the issue of the broken links. */
export const MARKER = '<!-- check-links -->'
const BOT = 'github-actions[bot]'

/**
 * Report the broken links in an issue. If the issue is already open, the ones that it does not list yet
 * are added in a comment. Only the texts written by the workflow count: anybody can comment.
 *
 * @param {{ url: string, line: string }[]} broken
 * @param {(method: string, path: string, body?: object) => Promise<any>} api requests to /repos/{owner}/{repo}
 * @returns {Promise<string>} what has been done
 */
export async function reportBroken(broken, api) {
  if (!broken.length) return 'No broken links'
  const list = (links) => links.map((l) => l.line).join('\n')
  const open = await api('GET', `/issues?state=open&creator=${encodeURIComponent(BOT)}&per_page=100`)
  const issue = open.find((i) => !i.pull_request && i.body?.includes(MARKER))
  if (!issue) {
    const body = `${MARKER}\nThe weekly check found these broken links:\n\n${list(broken)}\n\nReplace them with a copy of the [Web Archive](https://web.archive.org/) or, if there is none, mark them as dead: \`~~[Name](https://...)~~\`. The new ones will be added below. Close the issue when they are all fixed.`
    const created = await api('POST', '/issues', { title: 'Broken external links', body })
    return `Opened the issue ${created.number}`
  }
  const known = [issue.body]
  for (let page = 1; ; page++) {
    const comments = await api('GET', `/issues/${issue.number}/comments?per_page=100&page=${page}`)
    known.push(...comments.filter((c) => c.user?.login === BOT).map((c) => c.body))
    if (comments.length < 100) break
  }
  const text = known.join('\n')
  const added = broken.filter((l) => !text.includes(`<${l.url}>`))
  if (!added.length) return `Nothing new for the issue ${issue.number}`
  await api('POST', `/issues/${issue.number}/comments`, { body: `New broken links:\n\n${list(added)}` })
  return `Added ${added.length} links to the issue ${issue.number}`
}

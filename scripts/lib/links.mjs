/** Addresses of the ONTs and of the local network, and the examples: nothing to check. */
const LOCAL = /^(localhost|(.+\.)?example\.(com|org|net)|10\..*|127\..*|192\.168\..*|172\.(1[6-9]|2\d|3[01])\..*|[^.]+)$/i

/**
 * External links of a Markdown page or of a component. The code blocks are skipped, and so are the links
 * already marked as dead: `~~[page](https://...)~~`.
 */
export function extractLinks(source) {
  const text = source.replace(/^([ \t]*)(`{3,}|~{3,})[\s\S]*?^\1\2[ \t]*$/gm, '').replace(/`[^`\n]*`/g, '').replace(/~~.*?~~/g, '')
  const found = new Set()
  for (const [match] of text.matchAll(/https?:\/\/[^\s<>"'`\\|\]]+/g)) {
    let url = match
    // the closing bracket of a Markdown link is not in the URL, unless the URL opens it: /wiki/JFFS_(2)
    let depth = 0
    for (let i = 0; i < url.length; i++) {
      if (url[i] === '(') depth++
      else if (url[i] === ')' && --depth < 0) url = url.slice(0, i)
    }
    url = url.replace(/[.,;:!*_]+$/, '').replace(/&amp;/g, '&')
    if (/[{}$]/.test(url) || !URL.canParse(url)) continue
    const parsed = new URL(url)
    if (LOCAL.test(parsed.hostname) || parsed.href.startsWith('http://www.w3.org/')) continue
    parsed.hash = ''
    found.add(parsed.href)
  }
  return [...found]
}

/** @returns {'ok' | 'broken' | 'unknown'} */
export function linkStatus({ status, error }) {
  if (status >= 200 && status < 300) return 'ok'
  if (status === 404 || status === 410 || error === 'ENOTFOUND') return 'broken'
  return 'unknown'
}

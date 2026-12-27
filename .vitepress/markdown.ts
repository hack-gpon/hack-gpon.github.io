import fs from 'node:fs'
import path from 'node:path'
import { Liquid } from 'liquidjs'
import type MarkdownIt from 'markdown-it'
import footnote from 'markdown-it-footnote'
import { resolveLink } from './pages'
import { renderConsole } from './theme/lib/console.js'
import { sfpInterfacesPage, splitSfpInterfaces } from './theme/lib/sfpInterfaces.js'
import { wifiBands, wifiGeneration } from './theme/lib/wifi.js'

const liquid = new Liquid()

/**
 * Parametrized partials.
 *
 *   <!--@partial: ./_partials/ont-nokia-use.md
 *   username: "ONTUSER"
 *   -->
 *
 * The partial is a Liquid template, the parameters are available as `include.<name>`.
 * Every parameter is on its own line: `name: value`, the value can be a JSON string.
 */
export function expandPartials(src: string, file: string, includes?: string[]): string {
  return src.replace(/<!--\s*@partial:\s*(\S+?)\s*(?:\n([\s\S]*?))?-->/g, (_, target: string, rawParams = '') => {
    const params: Record<string, unknown> = {}
    for (const line of rawParams.split(/\r?\n/)) {
      const kv = /^\s*([A-Za-z_][\w-]*):\s*(.*?)\s*$/.exec(line)
      if (!kv) continue
      try {
        params[kv[1]] = JSON.parse(kv[2])
      } catch {
        params[kv[1]] = kv[2]
      }
    }
    const partialFile = path.resolve(path.dirname(file), target)
    // registered as dependency of the page, like the VitePress includes: the dev server reloads it
    includes?.push(partialFile.replace(/\\/g, '/'))
    const template = fs.readFileSync(partialFile, 'utf8')
    return liquid.parseAndRenderSync(template, { include: params })
  })
}

/**
 * Internal links point to the canonical URL of the page, with the trailing slash (as Jekyll did),
 * and links to the redirect pages point directly to their destination.
 */
function canonicalLinks(md: MarkdownIt) {
  md.core.ruler.push('canonical_links', (state) => {
    for (const block of state.tokens) {
      for (const token of block.children ?? []) {
        if (token.type !== 'link_open') continue
        const href = token.attrGet('href')
        if (!href || !href.startsWith('/') || href.startsWith('//')) continue
        const url = resolveLink(href)
        if (url) token.attrSet('href', url)
      }
    }
  })
}

const hardwareSpecsHeading = /^#{1,6}[ \t]+Hardware Specifications[ \t]*$/m

/**
 * Markdown of the table under the "Hardware Specifications" heading, shown in the aside. A table with a
 * column for each variant of the device is too wide for the aside: it stays in the page.
 */
export function extractHardwareSpecs(src: string): string | undefined {
  const heading = hardwareSpecsHeading.exec(src)
  if (!heading) return
  const lines = src.slice(heading.index + heading[0].length).split(/\r?\n/)
  let i = 0
  while (i < lines.length && lines[i].trim() === '') i++
  const table: string[] = []
  while (i < lines.length && lines[i].trim().startsWith('|')) table.push(lines[i++])
  const columns = (table[1]?.match(/-+/g) ?? []).length
  return table.length > 2 && columns <= 2 ? table.join('\n') : undefined
}

/** Marks the "Hardware Specifications" table: only the one with a single variant is hidden, when it is in the aside. */
function hardwareSpecs(md: MarkdownIt) {
  md.core.ruler.push('hardware_specs', (state) => {
    const tokens = state.tokens
    const heading = tokens.findIndex(
      (t, i) => t.type === 'heading_open' && tokens[i + 1]?.content.trim() === 'Hardware Specifications'
    )
    if (heading === -1) return
    // the table must follow the heading directly
    const table = tokens[heading + 3]
    if (table?.type !== 'table_open') return
    const headerEnd = tokens.findIndex((t, i) => i > heading && t.type === 'thead_close')
    const columns = tokens.slice(heading, headerEnd).filter((t) => t.type === 'th_open').length
    table.attrJoin('class', columns > 2 ? 'hardware-specs-variants' : 'hardware-specs')
  })
  // the VitePress renderer of the tables drops the attributes
  const tableOpen = md.renderer.rules.table_open!
  md.renderer.rules.table_open = (tokens, idx, options, env, self) => {
    const html = tableOpen(tokens, idx, options, env, self)
    const cls = tokens[idx].attrGet('class')
    return cls ? html.replace('<table', `<table class="${cls}"`) : html
  }
}

/** "Wi-Fi" table: coloured bands and standards, one cell for all the bands of a variant, as in the `<WifiList />` component. */
function wifiSpecs(md: MarkdownIt) {
  md.core.ruler.push('wifi_specs', (state) => {
    const tokens = state.tokens
    const heading = tokens.findIndex((t, i) => t.type === 'heading_open' && tokens[i + 1]?.content.trim() === 'Wi-Fi')
    const table = heading + 3
    if (heading === -1 || tokens[table]?.type !== 'table_open') return
    tokens[table].attrJoin('class', 'wifi-specs')
    for (let i = table; tokens[i].type !== 'table_close'; i++) {
      const text = tokens[i].content
      const generation = wifiGeneration(text)
      if (tokens[i].type !== 'inline') continue
      const badge = wifiBands.includes(text)
        ? ['wifi-band', 'data-band', text]
        : generation
          ? ['wifi-standard', 'data-generation', String(generation)]
          : /^\d+ Mbps$/.test(text)
            ? ['wifi-rate']
            : undefined
      if (!badge) continue
      const open = new state.Token('span_open', 'span', 1)
      open.attrSet('class', badge[0])
      if (badge[1]) open.attrSet(badge[1], badge[2])
      tokens[i].children = [open, ...(tokens[i].children ?? []), new state.Token('span_close', 'span', -1)]
    }
    if (tokens.slice(table).find((t) => t.type === 'inline')?.content === 'Band') return
    // the first cell (td_open, inline, td_close) of the consecutive rows of the same variant
    let first: { cell: (typeof tokens)[number]; name: string; rows: number } | undefined
    for (let i = table; tokens[i].type !== 'table_close'; i++) {
      if (tokens[i].type !== 'tr_open' || tokens[i + 1].type !== 'td_open') continue
      const name = tokens[i + 2].content
      if (first?.name === name) {
        first.cell.attrSet('rowspan', String(++first.rows))
        tokens.splice(i + 1, 3)
      } else {
        first = { cell: tokens[i + 1], name, rows: 1 }
      }
    }
  })
}

// they explain the interfaces: a link on every name would only be noise
const sfpInterfacesExplained = ['sfp-interfaces.md', 'sfp-standard.md', 'ont-ethtool-print-eeprom.md']

/** Tooltip with the speed, and link to the "SFP interfaces" page, on the names of the interfaces (e.g. HSGMII). */
function sfpInterfaceTooltips(md: MarkdownIt) {
  md.core.ruler.push('sfp_interfaces', (state) => {
    if (sfpInterfacesExplained.includes(path.basename(state.env?.realPath ?? state.env?.path ?? ''))) return
    state.tokens.forEach((block, i) => {
      if (block.type !== 'inline' || state.tokens[i - 1]?.type === 'heading_open') return
      let links = 0
      block.children = (block.children ?? []).flatMap((token) => {
        if (token.type === 'link_open' || /^<a\b/i.test(token.content)) links++
        if (token.type === 'link_close' || /^<\/a>/i.test(token.content)) links--
        if (token.type !== 'text' || links > 0) return [token]
        return splitSfpInterfaces(token.content).flatMap(({ text, sfpInterface }) => {
          const content = new state.Token('text', '', 0)
          content.content = text
          if (!sfpInterface) return [content]
          const open = new state.Token('link_open', 'a', 1)
          open.attrSet('href', `${sfpInterfacesPage}#${sfpInterface.id}`)
          open.attrSet('class', 'sfp-interface')
          open.attrSet('title', sfpInterface.tooltip)
          return [open, content, new state.Token('link_close', 'a', -1)]
        })
      })
    })
  })
}

/** ```mermaid code blocks are rendered client side by the <Mermaid> component. */
function mermaid(md: MarkdownIt) {
  const fence = md.renderer.rules.fence!
  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const token = tokens[idx]
    if (token.info.trim() === 'mermaid') {
      return `<Mermaid code="${encodeURIComponent(token.content)}" />`
    }
    return fence(tokens, idx, options, env, self)
  }
}

/** ```console code blocks (terminal sessions) and ```output code blocks: only the commands are copied. */
function consoleBlocks(md: MarkdownIt) {
  const fence = md.renderer.rules.fence!
  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const { info, content } = tokens[idx]
    const lang = info.trim()
    if (lang === 'console' || lang === 'output') return renderConsole(content, lang === 'output')
    return fence(tokens, idx, options, env, self)
  }
}

export function configureMarkdown(md: MarkdownIt) {
  const parse = md.parse.bind(md)
  md.parse = (src, env) => {
    const file = env?.realPath ?? env?.path
    return parse(file ? expandPartials(src, file, env.includes) : src, env)
  }
  md.use(footnote)
  md.use(canonicalLinks)
  md.use(hardwareSpecs)
  md.use(wifiSpecs)
  md.use(sfpInterfaceTooltips)
  md.use(mermaid)
  md.use(consoleBlocks)
}

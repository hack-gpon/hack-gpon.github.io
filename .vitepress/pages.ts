/*
 * Index of the site pages, built from the markdown front matter.
 *
 * It reproduces the Jekyll / Just the Docs structure of the site:
 *  - the URL of every page (Jekyll collections permalinks), used by the VitePress rewrites
 *  - the navigation tree (`parent`, `has_children`, `nav_order`, `nav_exclude`), used by the sidebar
 */
import fs from 'node:fs'
import path from 'node:path'
import type { DefaultTheme } from 'vitepress'
import {
  checkKernel,
  compareVersions,
  kernelBranch,
  kernelSeries,
  operatingSystems,
  parseKernels,
  sdks,
  seriesInfo
} from './theme/lib/kernel.js'
import { expandPartials } from './partials'
import { eponSpeeds, documentedSettings, moduleAccess, moduleSpeed, defaultUni, parseUni, settingIds } from './theme/lib/ontFinder.js'
import { ethernetSpeed, isSfpModule, knownText, manufacturer, memorySize, opticalConnector } from './theme/lib/modules.js'
import { firmwareLinks, variantFirmwares } from './theme/lib/openFirmware.js'
import { ponChipsets } from './theme/lib/chipsets.js'
import { parseWifi, wifiDeviceName, wifiSummary } from './theme/lib/wifi.js'

export const root = path.resolve(__dirname, '..')

/** Collections, in sidebar order, with the URL prefix of their pages. */
export const collections = [
  { dir: 'ont', name: 'ONT GPON', prefix: '/' },
  { dir: 'ont-xgs', name: 'ONT XGS-PON', prefix: '/xgs/' },
  { dir: 'ont-epon', name: 'ONT EPON', prefix: '/epon/' },
  { dir: 'router', name: 'Router & HGU', prefix: '/router/' },
  { dir: 'sfp-cage', name: 'SFP cage', prefix: '/' },
  { dir: 'firmware', name: 'Firmware', prefix: '/' },
  { dir: 'chipset', name: 'Chipsets', prefix: '/' },
  { dir: 'tools', name: 'Tools', prefix: '/' },
  { dir: 'sfp', name: 'SFP Resources & standard', prefix: '/' },
  { dir: 'gpon', name: 'GPON Resources & standard', prefix: '/' }
]

/**
 * Groups of the menu for the pages that are not devices, firmwares or chipsets: they follow what the reader looks for
 * and not the folders. Each page chooses its place with the `section` key of its front matter.
 */
export const menu = [
  { name: 'Guides', sections: ['Guides'] },
  { name: 'Tools', sections: ['Calculators', 'Decoders and converters'] },
  { name: 'How it works', sections: ['PON', 'OMCI', 'SFP'] }
]
const sections = menu.flatMap((m) => m.sections)
/** Folders whose pages are only in the groups of the menu. */
const menuFolders = ['tools', 'sfp', 'gpon']

/** Markdown files that are not pages. */
export const srcExclude = ['README.md', 'CONTRIBUTING.md', '**/_partials/**', 'ont/ont-template.md']

export interface Page {
  /** source path relative to the project root, e.g. `ont/ont-zte.md` */
  file: string
  /** page URL with trailing slash, e.g. `/ont-zte/` */
  url: string
  collection?: string
  frontmatter: Record<string, any>
}

/**
 * Minimal parser for the flat `key: value` front matter used by the pages (it is enough for the
 * navigation keys). Lists and multi-line values are not supported and are reported.
 */
/** Keys always read as text: a version such as `3.10` must not become the number 3.1. */
const textKeys = new Set(['kernel', 'sdk', 'os'])

function parseFrontmatter(src: string, file: string): Record<string, any> {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(src)
  const data: Record<string, any> = {}
  if (!match) return data
  for (const line of match[1].split(/\r?\n/)) {
    if (line.trim() === '' || line.trimStart().startsWith('#')) continue
    const kv = /^([A-Za-z_][\w-]*):\s*(.*?)\s*$/.exec(line)
    if (!kv) {
      console.warn(`[pages] ${file}: unsupported front matter line, only "key: value" is read: ${line}`)
      continue
    }
    let value: any = kv[2]
    // trailing comment of an unquoted value
    if (!/^["']/.test(value)) value = value.replace(/\s+#.*$/, '')
    if (/^(["']).*\1$/.test(value)) value = value.slice(1, -1)
    else if (textKeys.has(kv[1])) value = String(value)
    else if (value === 'true' || value === 'false') value = value === 'true'
    else if (/^-?\d+(\.\d+)?$/.test(value)) value = Number(value)
    data[kv[1]] = value
  }
  return data
}

function readPage(file: string, collection?: (typeof collections)[number]): Page {
  const frontmatter = parseFrontmatter(fs.readFileSync(path.join(root, file), 'utf8'), file)
  const name = path.basename(file, '.md')
  const url = name === 'index' && !collection ? '/' : `${collection?.prefix ?? '/'}${name}/`
  return { file, url, collection: collection?.dir, frontmatter }
}

function loadPages(): Page[] {
  const pages: Page[] = []
  for (const f of fs.readdirSync(root)) {
    if (f.endsWith('.md') && !srcExclude.includes(f)) pages.push(readPage(f))
  }
  for (const c of collections) {
    for (const f of fs.readdirSync(path.join(root, c.dir))) {
      const file = `${c.dir}/${f}`
      if (f.endsWith('.md') && !srcExclude.includes(file)) pages.push(readPage(file, c))
    }
  }
  const seen = new Map<string, string>()
  for (const p of pages) {
    const key = p.url.toLowerCase()
    if (seen.has(key)) throw new Error(`URL ${p.url} is used by both ${seen.get(key)} and ${p.file}`)
    seen.set(key, p.file)
  }
  return pages
}

export const pages = loadPages()

const urls = new Set(pages.map((p) => p.url.toLowerCase()))

/** Returns the canonical URL (with trailing slash) of an internal link, if it points to a page. */
export function resolvePageUrl(pathname: string): string | undefined {
  if (pathname === '/' || pathname.endsWith('/')) return urls.has(pathname.toLowerCase()) ? pathname : undefined
  const withSlash = decodeURI(pathname).replace(/\.(md|html)$/, '') + '/'
  return urls.has(withSlash.toLowerCase()) ? encodeURI(withSlash) : undefined
}

const pagesByUrl = new Map(pages.map((p) => [p.url.toLowerCase(), p]))

/**
 * Old URLs of the pages, from their `redirect_from` key (comma separated): old URL -> current URL, both with
 * trailing slash. The build writes a redirect page for each one, so that the links from other sites keep working.
 */
export const redirects: Record<string, string> = {}

for (const p of pages) {
  for (const from of String(p.frontmatter.redirect_from ?? '').split(',').map((u) => u.trim()).filter(Boolean)) {
    const fail = (msg: string) => {
      throw new Error(`[redirect] ${p.file}: "redirect_from" ${from} ${msg}`)
    }
    if (!/^(\/[\w+.-]+)+\/?$/.test(from) || from.includes('..')) fail('must be a path such as /old-page')
    if (from !== from.toLowerCase() && urls.has(from.toLowerCase())) fail('is a page')
    const url = from.replace(/\/?$/, '/')
    if (urls.has(url.toLowerCase())) fail('is a page')
    if (Object.keys(redirects).some((r) => r.toLowerCase() === url.toLowerCase())) fail('is used by another page')
    redirects[url] = p.url
  }
}

export function isExternal(href: string) {
  return /^([a-z][a-z0-9+.-]*:)?\/\//i.test(href)
}

/**
 * Final destination of a link: canonical URL of the page, following the `redirect_to` of the
 * redirect pages. Returns undefined if the link does not point to a page of the site.
 */
export function resolveLink(href: string): string | undefined {
  const [, pathname, hrefRest] = /^([^?#]*)(.*)$/.exec(href)!
  let rest = hrefRest
  let url = resolvePageUrl(pathname) ?? redirects[pathname.replace(/\/?$/, '/')]
  for (let i = 0; url && i < 10; i++) {
    const redirect: string | undefined = pagesByUrl.get(url.toLowerCase())?.frontmatter.redirect_to
    if (!redirect) return url + rest
    if (isExternal(redirect)) return redirect
    const [, target, targetRest] = /^([^?#]*)(.*)$/.exec(redirect)!
    // the anchor of the original link wins over the one of the redirect
    rest = rest || targetRest
    url = resolvePageUrl(target)
    if (!url) return redirect
  }
  return url && url + rest
}

const rewriteMap = new Map(pages.filter((p) => p.url !== '/').map((p) => [p.file, `${p.url.slice(1)}index.md`]))

/** VitePress rewrites: `ont/ont-zte.md` -> `ont-zte/index.md` */
export function rewrites(file: string) {
  return rewriteMap.get(file) ?? file
}

/** Just the Docs ordering: pages with `nav_order` first, then the others sorted by title. */
function byNavOrder(a: Page, b: Page) {
  const oa = a.frontmatter.nav_order
  const ob = b.frontmatter.nav_order
  if (oa !== undefined && ob !== undefined) return oa - ob
  if (oa !== undefined) return -1
  if (ob !== undefined) return 1
  const ta = String(a.frontmatter.title ?? '')
  const tb = String(b.frontmatter.title ?? '')
  return ta < tb ? -1 : ta > tb ? 1 : 0
}

function link(page: Page) {
  return resolveLink(page.url) ?? page.frontmatter.redirect_to ?? page.url
}

function sidebarItems(list: Page[], parent?: string): DefaultTheme.SidebarItem[] {
  return list
    .filter((p) => (parent === undefined ? !p.frontmatter.parent : p.frontmatter.parent === parent))
    .sort(byNavOrder)
    .map((p) => {
      const items = p.frontmatter.has_children ? sidebarItems(list, p.frontmatter.title) : []
      return {
        text: String(p.frontmatter.nav_title ?? p.frontmatter.title),
        link: link(p),
        ...(items.length ? { items, collapsed: true } : {})
      }
    })
}

/** The GPON and XGS-PON devices that also work on EPON: they stay in their folder, the EPON group has a link. */
function alsoEpon(visible: Page[]): DefaultTheme.SidebarItem[] {
  const list = visible.filter((p) => ['ont', 'ont-xgs'].includes(p.collection ?? '') && /\bEPON\b/.test(String(p.frontmatter.pon ?? '')))
  const items = list.sort((a, b) => String(a.frontmatter.title).localeCompare(String(b.frontmatter.title))).map((p) => ({ text: String(p.frontmatter.nav_title ?? p.frontmatter.title), link: link(p) }))
  return items.length ? [{ text: 'Also GPON or XGS-PON', collapsed: true, items }] : []
}

export function sidebar(): DefaultTheme.SidebarItem[] {
  const visible = pages.filter((p) => !p.frontmatter.nav_exclude && p.frontmatter.title)
  for (const p of visible) {
    const { section } = p.frontmatter
    if (section ? !sections.includes(section) : menuFolders.includes(p.collection ?? '')) {
      throw new Error(`[sidebar] ${p.file}: \`section\` must be one of ${sections.join(', ')}`)
    }
  }
  const groups = menu.map((m) => {
    const items = m.sections.map((s) => ({ text: s, items: sidebarItems(visible.filter((p) => p.frontmatter.section === s)) }))
    return { text: m.name, collapsed: true, items: items.length > 1 ? items : items[0].items }
  })
  return [
    ...sidebarItems(visible.filter((p) => !p.collection && !p.frontmatter.section)),
    groups[0],
    ...collections
      .filter((c) => !menuFolders.includes(c.dir))
      .map((c) => ({
        text: c.name,
        collapsed: true,
        items: [...sidebarItems(visible.filter((p) => p.collection === c.dir && !p.frontmatter.section)), ...(c.dir === 'ont-epon' ? alsoEpon(visible) : [])]
      })),
    ...groups.slice(1)
  ]
}

/** Menu at the top of the site, with the same groups of the sidebar. */
export function nav(): DefaultTheme.NavItem[] {
  const groups = sidebar()
  return [
    { text: 'Quick Start', link: '/quick-start/' },
    { text: 'Find an ONT', link: '/find-ont/' },
    ...menu.map((m) => ({ text: m.name, items: groups.find((g) => g.text === m.name)!.items as (DefaultTheme.NavItemWithLink | DefaultTheme.NavItemChildren)[] }))
  ]
}

/**
 * Firmware index, built from the front matter of the pages of the `firmware` collection:
 *
 *   badge: foss-verified           # one of `firmwareBadges`
 *   platform: Lantiq SDK (OpenWrt) # free text, optional
 *   source: https://...            # source code, required by the `foss*` badges
 *   maintained: false              # optional, the firmware is no longer maintained
 *   devices: ont-huawei-ma5671a:works, ont-nokia-g-010s-p:reported
 *
 * `devices` lists the device pages (URL without slashes, e.g. `ont-huawei-ma5671a` or
 * `xgs/ont-nokia-xs-010x-q`) with their compatibility status: `works` (default), `procedure` (works
 * after a procedure described in the firmware page), `reported` (single report), `untested` (technically
 * possible, nobody tried it yet) or `broken`. The
 * device pages show their firmwares with the `<FirmwareList />` component.
 */

/** Badges, from the best to the worst: the order is the one of the lists. */
export const firmwareBadges = ['foss-verified', 'foss', 'maintainers', 'contributors', 'stock', 'unverified'] as const
export type FirmwareBadge = (typeof firmwareBadges)[number]

export const compatibilityStatuses = ['works', 'procedure', 'reported', 'untested', 'broken'] as const
export type CompatibilityStatus = (typeof compatibilityStatuses)[number]

export interface FirmwareDevice {
  url: string
  title: string
  status: CompatibilityStatus
}

export interface Firmware {
  url: string
  title: string
  badge: FirmwareBadge
  platform?: string
  source?: string
  maintained: boolean
  devices: FirmwareDevice[]
}

function readFirmware(page: Page): Firmware {
  const fm = page.frontmatter
  const fail = (msg: string) => {
    throw new Error(`[firmware] ${page.file}: ${msg}`)
  }
  if (!firmwareBadges.includes(fm.badge)) fail(`"badge" must be one of ${firmwareBadges.join(', ')}`)
  if (String(fm.badge).startsWith('foss') && !fm.source) fail(`the "${fm.badge}" badge needs the "source" of the firmware`)
  const devices = String(fm.devices ?? '')
    .split(',')
    .map((d) => d.trim())
    .filter(Boolean)
    .map((entry): FirmwareDevice => {
      const [name, status = 'works'] = entry.split(':').map((s) => s.trim())
      if (!compatibilityStatuses.includes(status as CompatibilityStatus)) {
        fail(`unknown status "${status}" of ${name}, it must be one of ${compatibilityStatuses.join(', ')}`)
      }
      const device = pages.find((p) => p.url === `/${name}/` && p.collection !== 'firmware' && !p.frontmatter.redirect_to)
      if (!device) fail(`device page "${name}" not found`)
      return { url: device!.url, title: String(device!.frontmatter.title).trim(), status: status as CompatibilityStatus }
    })
  if (!devices.length) fail('"devices" is empty')
  return {
    url: page.url,
    title: String(fm.title).trim(),
    badge: fm.badge,
    platform: fm.platform || undefined,
    source: fm.source || undefined,
    maintained: fm.maintained !== false,
    devices
  }
}

export const firmwares: Firmware[] = pages
  .filter((p) => p.collection === 'firmware' && p.frontmatter.badge !== undefined && !p.frontmatter.redirect_to)
  .map(readFirmware)
  .sort((a, b) => firmwareBadges.indexOf(a.badge) - firmwareBadges.indexOf(b.badge) || a.title.localeCompare(b.title))

/**
 * Chipset families. Every family has a page in the `chipset` collection, and the device pages link
 * it from the `Chipset` row of their "Hardware Specifications" table, e.g.
 *
 *   | Chipset | [Realtek RTL9601D](/chipset-realtek-rtl960x) |
 *
 * The family pages list their devices with the `<ChipsetDevices />` component. The OS and the SDK
 * (e.g. `Linux 3.18 (Luna SDK 3.3)`) go in the `System` row, not in the `Chipset` one.
 */

/** Device collections that have a "Hardware Specifications" table, with their label. */
const deviceCollections: Record<string, string> = {
  ont: 'GPON',
  'ont-xgs': 'XGS-PON',
  'ont-epon': 'EPON',
  router: 'Router & HGU'
}

export interface ChipsetDevice {
  url: string
  title: string
  type: string
  /** chip model: the text of the link in the `Chipset` row */
  model: string
  system?: string
}

export interface Chipset {
  url: string
  title: string
  devices: ChipsetDevice[]
}

/** Plain text of a table cell: no links, code spans, footnotes or HTML. */
export function cellText(cell: string) {
  return cell
    .replace(/\[\^[^\]]*\]/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/`/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Rows of the "Hardware Specifications" table, by label (all the cells after the label). */
export function specRows(src: string): Map<string, string[]> {
  const rows = new Map<string, string[]>()
  const heading = /^#{1,6}[ \t]+Hardware Specifications[ \t]*$/m.exec(src)
  if (!heading) return rows
  const lines = src.slice(heading.index + heading[0].length).split(/\r?\n/)
  let i = 0
  while (i < lines.length && lines[i].trim() === '') i++
  for (; i < lines.length && lines[i].trim().startsWith('|'); i++) {
    const cells = lines[i].trim().replace(/^\||\|$/g, '').split('|')
    const label = cells[0].trim()
    if (label && !rows.has(label)) rows.set(label, cells.slice(1))
  }
  return rows
}

const chipsetPages = pages.filter((p) => p.collection === 'chipset' && !p.frontmatter.redirect_to)
const chipsetDevices = new Map<string, ChipsetDevice[]>(chipsetPages.map((p) => [p.url, []]))
/**
 * The pages with a "Hardware Specifications" table: SFP modules (ONT pages with "SFP" in the `Form Factor`
 * row), other ONTs, and routers and HGUs (`router` collection, the devices with Wi-Fi). The statistics page
 * lists them with `<ModuleList kind="sfp | ont | hgu" />`.
 */
export interface FirmwareLink {
  title: string
  url: string
}

export interface OntModule {
  kind: 'sfp' | 'ont' | 'hgu'
  url: string
  title: string
  type: string
  /** speed of EPON, download/upload in Gbps, empty when it is not known */
  epon: string
  /** original manufacturer (`ODM` row) and its product code */
  manufacturer: string
  code: string
  chips: DeviceChip[]
  flash: string
  ram: string
  /** SFP interfaces, speed of the fastest Ethernet port of an ONT, or Ethernet ports of a router */
  interfaces: string
  /** speed of the Ethernet side, for the search: `1G`, `2.5G`, `10G`, or empty */
  speed: string
  /** port shown to the OLT: `PPTP`, `VEIP` or both, empty for the EPON devices */
  uni: string[]
  /** documented ways to enter the device: `Web`, `SSH`, `Telnet`, `Serial` */
  access: string[]
  /** settings that the page explains how to change, with the link to their section */
  settings: Record<string, string>
  /** `Open source firmware` row */
  openFirmwares: FirmwareLink[]
  /** Wi-Fi generation, only for the routers */
  wifi: string
  optics: string
}

/** Radio of a device: a row of its "Wi-Fi" table, see `theme/lib/wifi.js`. */
export interface WifiRadio {
  variant: string
  band: string
  standard: string
  mimo: string
  rate: string
  chipset: string
  openFirmwares: FirmwareLink[]
}

export interface WifiDevice {
  url: string
  title: string
  radios: WifiRadio[]
}

const wifiRadios = new Map<string, WifiRadio[]>()
/** Names with the vendor and the model, by page URL. */
const wifiNames = new Map<string, string>()

for (const page of pages) {
  if (!['router', 'sfp-cage'].includes(page.collection ?? '') || page.frontmatter.redirect_to) continue
  try {
    const source = fs.readFileSync(path.join(root, page.file), 'utf8')
    const radios = parseWifi(source) as WifiRadio[]
    const rows = specRows(source)
    const open = (variant: string) => variantFirmwares(rows.get('Model') ?? [], rows.get('Open source firmware') ?? [], variant)
    if (!radios.length) continue
    wifiRadios.set(page.url, radios.map((r) => ({ ...r, chipset: cellText(r.chipset), openFirmwares: open(r.variant) })))
    const title = String(page.frontmatter.title).trim()
    wifiNames.set(page.url, wifiDeviceName(
      page.collection === 'sfp-cage'
        ? { title, models: (rows.get('Model') ?? []).map(cellText).filter(Boolean) }
        : { title, vendor: String(page.frontmatter.parent ?? '').trim() }
    ))
  } catch (e) {
    throw new Error(`[wifi] ${page.file}: ${(e as Error).message}`)
  }
}

/** The statistics page lists them with the `<WifiList />` component. */
export const wifiDevices: WifiDevice[] = pages
  .filter((p) => wifiRadios.has(p.url))
  .map((p) => ({ url: p.url, title: wifiNames.get(p.url)!, radios: wifiRadios.get(p.url)! }))
  .sort((a, b) => a.title.localeCompare(b.title))

/** Values of the `pon` key of the router pages (comma separated). */
const ponStandards = ['GPON', 'XGS-PON', 'EPON']

const moduleList: OntModule[] = []

/** Chips of every device page, by page URL, for the system statistics. */
const deviceChips = new Map<string, DeviceChip[]>()

for (const page of pages) {
  const type = page.collection && deviceCollections[page.collection]
  if (!type || page.frontmatter.redirect_to) continue
  const source = fs.readFileSync(path.join(root, page.file), 'utf8')
  const rows = specRows(source)
  const chipset = rows.get('Chipset') ?? []
  const system = rows.get('System') ?? []
  const chips: DeviceChip[] = []
  // only the device pages, the ones with a "Hardware Specifications" table
  if (rows.size) deviceChips.set(page.url, chips)
  chipset.forEach((cell, i) => {
    if (![...cell.matchAll(/\(\/chipset-/g)].length) {
      const text = cellText(cell)
      if (text && text !== '-' && !/^unknown$/i.test(text)) chips.push({ model: text })
    }
    for (const [, label, target] of cell.matchAll(/\[([^\]]+)\]\((\/chipset-[^)#]*)(?:#[^)]*)?\)/g)) {
      const url = resolvePageUrl(target)
      const devices = url && chipsetDevices.get(url)
      if (!devices) throw new Error(`[chipset] ${page.file}: the chipset page ${target} does not exist`)
      // tables with more columns (hardware revisions): the System cell of the same column
      const sys = cellText(system[i] ?? system[0] ?? '')
      chips.push({ model: cellText(label), family: url })
      devices.push({
        url: page.url,
        title: String(page.frontmatter.title).trim(),
        type,
        model: cellText(label),
        system: sys && sys !== '-' ? sys : undefined
      })
    }
  })
  // tables with more columns (hardware revisions): the values of all of them
  const cell = (...labels: string[]) =>
    labels.map((l) => [...new Set((rows.get(l) ?? []).map(cellText).filter(Boolean))].join('; ')).find(Boolean) ?? ''
  const pon = String(page.frontmatter.pon ?? '').split(',').map((p) => p.trim()).filter(Boolean)
  // the other devices have the PON of their folder: "pon" is only for the ones that also work on another
  if (pon.length && page.collection !== 'router' && pon[0] !== type) throw new Error(`[pon] ${page.file}: "pon" must start with ${type}`)
  const unknownPon = pon.find((p) => !ponStandards.includes(p))
  if (unknownPon) throw new Error(`[pon] ${page.file}: unknown "pon" ${unknownPon}, it must be one of ${ponStandards.join(', ')}`)
  const epon = String(page.frontmatter.epon ?? '')
  if (epon && (!eponSpeeds.includes(epon) || !(type === 'EPON' || pon.includes('EPON')))) {
    throw new Error(`[epon] ${page.file}: "epon" is only for the devices with EPON, and must be one of ${eponSpeeds.join(', ')}`)
  }
  if (rows.size) {
    const kind = page.collection === 'router' ? 'hgu' : isSfpModule(cell('Form Factor')) ? 'sfp' : 'ont'
    const speed = ethernetSpeed(cell('2.5GBaseT', '2.5GbaseT'), cell('10GBaseT'), cell('Ethernet ports', 'Ethernet', 'LAN'))
    const interfaces = knownText(cell('SFP interfaces'))
    const settings: Record<string, string> = {}
    for (const { id, anchor } of documentedSettings(expandPartials(source, path.join(root, page.file)))) settings[id] = `${page.url}#${anchor}`
    // the settings explained in another page, e.g. the EEPROM editor
    for (const id of String(page.frontmatter.settings ?? '').split(',').map((s) => s.trim()).filter(Boolean)) {
      const url = resolvePageUrl(String(page.frontmatter.settings_page ?? ''))
      if (!settingIds.includes(id) || !url) throw new Error(`[settings] ${page.file}: unknown setting "${id}", or missing "settings_page"`)
      settings[id] ??= url
    }
    let uni: string[]
    try {
      uni = parseUni(page.frontmatter.uni)
      if (!uni.length) uni = defaultUni(kind, pon.join(', ') || (kind === 'hgu' ? '' : type))
    } catch (e) {
      throw new Error(`[uni] ${page.file}: ${(e as Error).message}`)
    }
    moduleList.push({
      kind,
      url: page.url,
      title: String(page.frontmatter.title).trim(),
      type: pon.join(', ') || (kind === 'hgu' ? '' : type),
      epon,
      manufacturer: manufacturer(cell('ODM'), cell('Vendor/Brand', 'Vendor')),
      code: knownText(cell('ODM Product Code')),
      chips,
      flash: memorySize(cell('Flash', 'Flash Size')),
      ram: memorySize(cell('RAM', 'DRAM')),
      interfaces:
        kind === 'sfp'
          ? interfaces
          : (kind === 'hgu' && knownText(cell('Ethernet ports', 'Ethernet'))) || speed,
      speed: kind === 'sfp' ? moduleSpeed(interfaces) : speed,
      uni,
      access: moduleAccess({ Web: cell('Web Gui', 'Web GUI'), SSH: cell('SSH'), Telnet: cell('Telnet'), Serial: cell('Serial') }),
      settings,
      openFirmwares: (rows.get('Open source firmware') ?? []).flatMap(firmwareLinks),
      wifi: kind === 'hgu' ? wifiSummary(wifiRadios.get(page.url) ?? []) : '',
      optics: opticalConnector(cell('Optics'))
    })
  }
}

const typeOrder = Object.values(deviceCollections)

const ponOrder = (m: OntModule) => (m.kind === 'hgu' ? 0 : typeOrder.indexOf(m.type.split(', ')[0]))
export const modules: OntModule[] = moduleList.sort(
  (a, b) => ponOrder(a) - ponOrder(b) || a.title.localeCompare(b.title)
)

export const chipsets: Chipset[] = chipsetPages
  .filter((p) => p.file !== 'chipset/chipset.md')
  .map((p) => ({
    url: p.url,
    title: String(p.frontmatter.title).trim(),
    devices: chipsetDevices
      .get(p.url)!
      .sort((a, b) => typeOrder.indexOf(a.type) - typeOrder.indexOf(b.type) || a.title.localeCompare(b.title))
  }))
  .sort((a, b) => a.title.localeCompare(b.title))

/** Number of PON chipsets in the tables of the Chipsets page, for the home page. */
const chipsetIndex = path.join(root, 'chipset/chipset.md')
export const ponChipsetCount = ponChipsets(expandPartials(fs.readFileSync(chipsetIndex, 'utf8'), chipsetIndex)).length

/**
 * Software of the devices, from the front matter of the device pages:
 *
 *   kernel: 3.10.12, 3.10.49    # Linux versions found in the firmware, numbers only
 *   sdk: Lantiq FALC ON SDK     # one of the SDK names in `.vitepress/theme/lib/kernel.js`
 *   os: ecos                    # only for devices that do not run Linux: ecos, rtems, bare-metal
 *
 * The statistics page shows them with the `<SystemStats />` component. When a page has an `sdk`
 * but no `kernel`, the kernel branch of the SDK (if the registry knows it) is used and marked as
 * inferred.
 */

export interface DeviceChip {
  model: string
  /** URL of the chipset family page, if the `Chipset` row links it */
  family?: string
}

export interface SystemDevice {
  url: string
  title: string
  type: string
  chips: DeviceChip[]
  os?: string
  sdk?: string
  /** versions documented in the `kernel` key */
  kernels: string[]
  /** branches of the documented versions, or the branch inferred from the SDK */
  branches: string[]
  kernelSource?: 'documented' | 'sdk'
}

export interface KernelSeriesInfo {
  series: string
  released?: string
  eol: string | null
  maintained: boolean
}

export interface SystemStats {
  /** build date, YYYY-MM-DD: the end-of-life statuses refer to it */
  date: string
  devices: SystemDevice[]
  series: KernelSeriesInfo[]
  chipsetFamilies: { url: string; title: string }[]
}

function readSystem(page: Page, type: string): SystemDevice {
  const fm = page.frontmatter
  const fail = (msg: string) => {
    throw new Error(`[system] ${page.file}: ${msg}`)
  }
  const kernels = parseKernels(fm.kernel)
  for (const k of kernels) {
    const error = checkKernel(k)
    if (error) fail(error)
  }
  if (fm.os !== undefined && !operatingSystems.includes(fm.os)) fail(`"os" must be one of ${operatingSystems.join(', ')}`)
  if (fm.os && fm.os !== 'linux' && (kernels.length || fm.sdk)) fail(`a device with "os: ${fm.os}" cannot have "kernel" or "sdk"`)
  if (fm.sdk !== undefined && !(fm.sdk in sdks)) fail(`unknown "sdk" "${fm.sdk}", it must be one of: ${Object.keys(sdks).join(', ')}`)
  let branches = [...new Set(kernels.map((k) => kernelBranch(k)!))]
  let kernelSource: SystemDevice['kernelSource'] = branches.length ? 'documented' : undefined
  const inferred = fm.sdk && (sdks as Record<string, { kernel?: string }>)[fm.sdk].kernel
  if (!branches.length && inferred) {
    branches = [inferred]
    kernelSource = 'sdk'
  }
  return {
    url: page.url,
    title: String(fm.title).trim(),
    type,
    chips: deviceChips.get(page.url) ?? [],
    os: fm.os ?? (kernels.length || fm.sdk ? 'linux' : undefined),
    sdk: fm.sdk || undefined,
    kernels,
    branches,
    kernelSource
  }
}

const systemDevices = pages
  .filter((p) => p.collection && deviceCollections[p.collection] && !p.frontmatter.redirect_to && deviceChips.has(p.url))
  .map((p) => readSystem(p, deviceCollections[p.collection!]))
  .sort((a, b) => typeOrder.indexOf(a.type) - typeOrder.indexOf(b.type) || a.title.localeCompare(b.title))

const buildDate = new Date().toISOString().slice(0, 10)

export const systemStats: SystemStats = {
  date: buildDate,
  devices: systemDevices,
  series: [...new Set(systemDevices.flatMap((d) => d.branches.map(kernelSeries)))]
    .sort(compareVersions)
    .map((series) => ({ series, ...seriesInfo(series, buildDate) })),
  chipsetFamilies: chipsets.map((c) => ({ url: c.url, title: c.title }))
}

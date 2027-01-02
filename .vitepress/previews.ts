/*
 * Images for the previews of the links (`og:image`): every page has its own card with its name and its main
 * characteristics. The SFP sticks, and the other pages on them, have the whole drawing of the stick.
 */
import fs from 'node:fs'
import path from 'node:path'
import { cellText, chipsets, collections, firmwares, modules, pages, resolveLink, root, specRows, wifiDevices, type Page } from './pages'
import { badgeInfo } from './theme/lib/firmware'
import { deviceKind, deviceLine, deviceRows, firstImage, pageTopics } from './theme/lib/preview.js'
import { pageOnt } from './theme/lib/ontDrawings.js'
import { pageCard } from './theme/lib/previewCard.js'
import { pageDrawing, previewCard } from './theme/lib/sfpDrawings.js'
import { wifiSummary } from './theme/lib/wifi.js'

interface Card {
  /** file name, without the extension */
  name: string
  svg: string
  /** photo to add to the card, in `public/assets/img/` */
  photo?: string
}

const read = (page: Page) => fs.readFileSync(path.join(root, page.file), 'utf8')
const title = (page: Page) => String(page.frontmatter.title ?? 'Hack GPON').trim()
const cardName = (page: Page) => page.url.slice(1, -1).replace(/\//g, '-')
const count = (n: number, name: string) => `${n} ${name}${n === 1 ? '' : 's'}`

const moduleOf = new Map(modules.map((m) => [m.url, m]))
const collectionName = (page: Page) => collections.find((c) => c.dir === page.collection)?.name ?? 'Hack GPON'
const parentOf = (page: Page) =>
  pages.find((p) => p.collection === page.collection && page.frontmatter.parent && p !== page && title(p) === String(page.frontmatter.parent).trim())
const drawingOf = (url: string) => {
  const page = pages.find((p) => p.url === url)
  return page && pageDrawing(read(page))
}
const firstDrawing = (urls: string[]) => urls.map(drawingOf).find(Boolean)
const firstOnt = (urls: string[]) => urls.map((url) => pages.find((p) => p.url === url)).map((p) => p && pageOnt(read(p))).find(Boolean)

/** Names of the devices of a vendor, without the vendor. */
const shortNames = (list: { title: string }[], vendor = '') =>
  list.map((d) => (d.title.toLowerCase().startsWith(`${vendor.toLowerCase()} `) && !/^[/(]/.test(d.title.slice(vendor.length + 1)) ? d.title.slice(vendor.length + 1) : d.title).trim()).join(', ')

const unique = (list: string[]) => [...new Set(list)].join(', ')

/** The pages that have their own picture, by URL. */
const pagePictures: Record<string, string> = {
  '/ascii-hex/': 'hex',
  '/gpon-omci-vlan-parser/': 'vlan',
  '/omci-wireshark/': 'capture',
  '/ont-ethtool-print-eeprom/': 'eeprom',
  '/ont-lantiq-print-eeprom/': 'eeprom',
  '/optical-budget/': 'budget',
  '/speed-gpon-eth/': 'speed',
  '/ttl-uart-adapter/': 'usb',
  '/wifi-speed/': 'wifi',
  '/congestion-control/': 'congestion',
  '/slow-upload/': 'upload',
  '/epon-standard/': 'pon',
  '/g_984_series/': 'pon',
  '/fttr-standard/': 'house',
  '/gpon-auth/': 'states',
  '/mib/': 'mib',
  '/vendor-mib/': 'mib',
  '/optical-power/': 'gauge',
  '/pptp_veip/': 'uni',
  '/vendor/': 'vendor',
  '/ethernet-sfp-pins/': 'rj45',
  '/sfp-interfaces/': 'cage',
  '/sfp-standard/': 'cage',
  '/clone-ont/': 'swap',
  '/why-change-ont/': 'choice',
  '/faq/': 'faq',
  '/find-ont/': 'search',
  '/quick-start/': 'steps',
  '/statistics/': 'chart',
  '/privacy-policy/': 'shield'
}
for (const url of Object.keys(pagePictures)) {
  if (!pages.some((p) => p.url === url)) throw new Error(`[preview] the page ${url} of a picture does not exist`)
}

/** What is on the card of a page that is not on an SFP stick. */
function content(page: Page, source: string): Parameters<typeof pageCard>[0] {
  const { description, section, parent } = page.frontmatter
  const base = { title: title(page) }
  const text = description ? String(description) : pageTopics(source)

  const device = moduleOf.get(page.url)
  if (device) return { ...base, subtitle: deviceKind(device), rows: deviceRows(device), picture: device.kind === 'hgu' ? 'router' : 'ont' }

  // a page on the installation of a firmware has the characteristics of its firmware
  const firmware = firmwares.find((f) => f.url === page.url) ?? firmwares.find((f) => page.collection === 'firmware' && f.url === parentOf(page)?.url)
  if (firmware) {
    const named = firmware.url === page.url ? [] : firmware.devices.filter((d) => base.title.includes(d.title))
    const devices = named.length ? named : firmware.devices
    const rows = [
      ['Status', badgeInfo[firmware.badge].label + (firmware.maintained ? '' : ', no longer maintained')],
      ['Platform', firmware.platform ?? ''],
      ['Devices', devices.map((d) => d.title).join(', ')]
    ]
    return { ...base, subtitle: 'Firmware', rows, drawing: firstDrawing(devices.map((d) => d.url)), ont: firstOnt(devices.map((d) => d.url)), picture: 'firmware' }
  }

  if (page.collection === 'sfp-cage') {
    const cells = specRows(source)
    const row = (label: string) => unique((cells.get(label) ?? []).map((c) => cellText(c).replace(/ ,/g, ',')).filter(Boolean))
    const radios = wifiDevices.find((d) => d.url === page.url)?.radios ?? []
    const rows = [
      ['Models', row('Model')],
      ['SoC', row('SoC')],
      ['SFP', row('SFP')],
      ['Ethernet', row('Ethernet')],
      ['Wi-Fi', wifiSummary(radios).replace(/^Wi-Fi /, '')]
    ]
    return { ...base, subtitle: 'Device with an SFP cage', rows, text: rows.some((r) => r[1]) ? '' : text, picture: 'cage' }
  }

  const chipset = chipsets.find((c) => c.url === page.url)
  if (chipset) {
    const rows = [
      ['Chips', shortNames(unique(chipset.devices.map((d) => d.model)).split(', ').map((m) => ({ title: m })), base.title.split(' ')[0])],
      ['Devices', unique(chipset.devices.map((d) => d.title))]
    ]
    return { ...base, subtitle: `Chipset · ${count(chipset.devices.length, 'device')}`, rows, picture: 'chipset', mark: base.title.replace(/ \/ /g, ' ') }
  }

  // a procedure for a device
  const parentDevice = parent && moduleOf.get(parentOf(page)?.url ?? '')
  if (parentDevice) return { ...base, subtitle: parentDevice.title, rows: deviceRows(parentDevice), picture: parentDevice.kind === 'hgu' ? 'router' : 'ont' }

  // a vendor
  const children = pages.filter((p) => p.collection === page.collection && parentOf(p) === page)
  // a device sold with more names has its page in another vendor
  const devices = children.map((p) => ({ url: (resolveLink(p.url) ?? p.url).replace(/#.*/, ''), title: title(p) })).sort((a, b) => a.title.localeCompare(b.title))
  if (devices.length && ['ont', 'ont-xgs', 'ont-epon', 'router'].includes(page.collection ?? '')) {
    return {
      ...base,
      subtitle: `${collectionName(page)} · ${count(devices.length, 'device')}`,
      text: shortNames(devices, base.title),
      // better a stick with the name of the vendor
      drawing: firstDrawing(devices.filter((d) => d.title.startsWith(base.title)).map((d) => d.url)) ?? firstDrawing(devices.map((d) => d.url)),
      ont: firstOnt(devices.map((d) => d.url)),
      picture: page.collection === 'router' ? 'router' : 'ont'
    }
  }

  const pictures: Record<string, string> = { 'sfp-cage': 'cage', chipset: 'chipset', firmware: 'firmware', router: 'router', ont: 'ont', 'ont-xgs': 'ont', 'ont-epon': 'ont' }
  const picture = pagePictures[page.url] ?? (section ? 'guide' : undefined) ?? pictures[page.collection ?? ''] ?? 'guide'
  return { ...base, subtitle: section ?? collectionName(page), text, picture, mark: picture === 'chipset' ? 'GPON XGS-PON EPON' : '' }
}

function card(page: Page): Card {
  const source = read(page)
  const name = cardName(page)
  const own = pageDrawing(source)
  const parent = own ? undefined : parentOf(page)
  const drawing = own ?? (parent && moduleOf.has(parent.url) ? pageDrawing(read(parent)) : undefined)
  if (drawing) {
    const device = moduleOf.get((parent ?? page).url)
    return { name, svg: previewCard(drawing, title(page), device && deviceLine(device), !own) }
  }
  const parentSource = parent && moduleOf.has(parent.url) ? read(parent) : ''
  const ont = pageOnt(source) ?? pageOnt(parentSource)
  if (ont) return { name, svg: pageCard({ ...content(page, source), ont }) }
  const photo = firstImage(source) ?? firstImage(parentSource)
  return { name, photo, svg: pageCard({ ...content(page, source), photo: !!photo }) }
}

/** URL of the image of a page. The home page has the one of the site. */
export const previewImage = (page: Page) => (page.url === '/' ? '/preview.png' : `/assets/preview/${encodeURIComponent(cardName(page))}.jpg`)

/** The list of the cards: scripts/optimize-images.mjs makes the images and deletes it. */
export function writePreviews(outDir: string) {
  const cards = pages.filter((p) => p.url !== '/' && !p.frontmatter.redirect_to).map(card)
  const dir = path.join(outDir, 'assets/preview')
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'cards.json'), JSON.stringify(cards))
}

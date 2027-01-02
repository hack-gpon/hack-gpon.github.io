/** What is shown when a link to a page is pasted in a chat or in a forum. */

const kinds = { sfp: 'SFP stick', ont: 'ONT', hgu: 'router' }

/** "GPON SFP stick" */
export const deviceKind = ({ type, kind }) => [type, kinds[kind]].filter(Boolean).join(' ')

const deviceChipset = ({ chips }) => [...new Set(chips.map((c) => c.model))].slice(0, 2).join(', ')

/** Kind, chipset and speed of a device, in one line: only what is known. */
export function deviceLine(device) {
  return [deviceKind(device), deviceChipset(device), device.speed && `${device.speed} Ethernet`].filter(Boolean).join(' · ')
}

/** The description of a device, from its "Hardware Specifications". */
export function deviceSummary(device) {
  const access = device.access.length ? ` · access by ${device.access.join(', ')}` : ''
  return `${deviceLine(device)}${access}. Hardware, login, commands and firmware.`
}

/** Characteristics of a device for its card: label and value, empty when it is not known. */
export function deviceRows(device) {
  const memory = [device.flash && `${device.flash} flash`, device.ram && `${device.ram} RAM`].filter(Boolean).join(' · ')
  return [
    ['Chipset', deviceChipset(device)],
    ['Ethernet', device.interfaces],
    ['Wi-Fi', device.wifi.replace(/^Wi-Fi /, '')],
    ['Memory', memory],
    ['Connector', device.optics],
    ['Access', device.access.join(', ')]
  ]
}

/** The main headings of a page, for the pages without a description. */
export function pageTopics(source) {
  const text = source.replace(/^(`{3,}|~{3,})[\s\S]*?^\1/gm, '')
  const all = [...text.matchAll(/^(#{1,2})[ \t]+(.+)$/gm)]
  const top = all.filter((m) => m[1] === '#')
  return (top.length > 1 ? top : all)
    .map((m) => m[2].replace(/\{#[^}]*\}|\[\^[^\]]*\],?|<[^>]+>|[`*]/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').trim().replace(/,$/, ''))
    .filter((t) => t && !/^(miscellaneous links|references|notes|hardware specifications)$/i.test(t))
    .join(' · ')
}

// not photos of the device: screenshots, diagrams and connections of the serial console
const notPhotos = /screenshot|procedure|status page|schema|slide|patch|solder/i

/** File of the first photo of a page, in `public/assets/img/`. */
export function firstImage(source) {
  for (const [tag, file] of source.matchAll(/<ImageFigure\b[^>]*?\sfile="([^"]+\.(?:jpe?g|png))"[^>]*>/gi)) {
    if (!notPhotos.test(tag)) return file.replace(/\\/g, '/')
  }
}

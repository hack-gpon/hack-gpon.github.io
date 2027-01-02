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

// not photos of the device: screenshots, diagrams, and details such as the pins of the serial console
const notPhotos = /screenshot|procedure|status page|vermod|schema|diagram|slide|patch|solder|serial|uart|ttl|pinout|header|molex/i
const inside = /pcb|board|teardown|internal|inside/i
const outside = /\bfront|\btop\b|case|cover/i

/**
 * File of the photo that shows a device best, in `public/assets/img/`: its front, or else another photo of the
 * outside, or else its board.
 */
export function firstImage(source) {
  const photos = [...source.matchAll(/<ImageFigure\b[^>]*?\sfile="([^"]+\.(?:jpe?g|png))"[^>]*>/gi)].filter(([tag]) => !notPhotos.test(tag))
  // the underscores and the dots of the file names are not parts of the words
  const text = ([tag]) => tag.replace(/[_.]/g, ' ')
  const photo = photos.find((p) => outside.test(text(p)) && !inside.test(text(p))) ?? photos.find((p) => !inside.test(text(p))) ?? photos[0]
  return photo?.[1].replace(/\\/g, '/')
}

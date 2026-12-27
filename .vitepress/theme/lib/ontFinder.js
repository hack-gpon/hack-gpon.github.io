/*
 * Data and filters of the "Find an ONT" page. The settings of a device come from the headings of its page
 * ("Getting/Setting ONU GPON Serial Number", ...): a new section is found without touching this file.
 */
import { splitSfpInterfaces } from './sfpInterfaces.js'

/** Settings to search for, with the headings that explain how to change them. */
export const settings = [
  { id: 'serial', label: 'Serial number', short: 'Serial', pattern: /serial number|onu serial|\bS\/N\b|\bGPON SN\b/i },
  { id: 'ploam', label: 'PLOAM password or Registration ID', short: 'PLOAM', pattern: /ploam|registration id/i },
  { id: 'loid', label: 'LOID', short: 'LOID', pattern: /\bLOID\b/i },
  { id: 'vendor', label: 'Vendor ID', short: 'Vendor', pattern: /vendor id/i },
  { id: 'equipment', label: 'Equipment ID', short: 'Equipment', pattern: /equipment id/i },
  { id: 'hardware', label: 'Hardware version', short: 'HW version', pattern: /hardware version|\bHW\/SW version/i },
  { id: 'software', label: 'Software version', short: 'SW version', pattern: /software version|\bHW\/SW version/i },
  { id: 'mac', label: 'MAC address', short: 'MAC', pattern: /\bMAC address/i }
]
/** Kinds of port that an ONT shows to the OLT: front matter `uni` of its page. */
export const uniTypes = ['PPTP', 'VEIP']

/**
 * Without `uni`, an ONT has the PPTP and a router or HGU the VEIP. They are MEs of the OMCI: a device that is only
 * EPON has none.
 */
export function defaultUni(kind, type) {
  return !/PON/.test(type.replace(/\bEPON\b/g, '')) ? [] : [kind === 'hgu' ? 'VEIP' : 'PPTP']
}

export function parseUni(text = '') {
  const found = String(text ?? '').split(',').map((t) => t.trim()).filter(Boolean)
  const unknown = found.find((t) => !uniTypes.includes(t))
  if (unknown) throw new Error(`unknown "uni" ${unknown}, it must be one of ${uniTypes.join(', ')}`)
  return found
}

export const settingIds = settings.map((s) => s.id)

/** Anchor of a heading, as VitePress makes it. */
export function headingAnchor(text) {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036F]/g, '')
    .replace(/[\u0000-\u001f]/g, '')
    .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^(\d)/, '_$1')
    .toLowerCase()
}

/** Settings with a section "Setting ...", "Getting/Setting ..." or "Changing ...": `[{ id, anchor }]`. */
export function documentedSettings(markdown) {
  const found = new Map()
  // the comments of the shell commands are not headings
  const text = markdown.replace(/^([ \t]*)(`{3,})[\s\S]*?^[ \t]*\2[ \t]*$/gm, '')
  for (const [, heading] of text.matchAll(/^#{1,6}[ \t]+(.+?)[ \t]*$/gm)) {
    if (!/^(getting\s*(\/|and)\s*)?(setting|set|changing|change)\b/i.test(heading)) continue
    for (const { id, pattern } of settings) {
      if (!found.has(id) && pattern.test(heading)) found.set(id, headingAnchor(heading))
    }
  }
  return [...found].map(([id, anchor]) => ({ id, anchor }))
}

/** Fastest documented speed of the SFP interfaces of a stick. `1 Gbps only, no HSGMII` is 1G. */
export function moduleSpeed(interfaces = '') {
  if (/^1 ?Gbps only/i.test(interfaces)) return '1G'
  // only the speed is known, not the name of the interface
  const plain = /^(\d+(?:\.\d+)?) ?Gbps$/i.exec(interfaces.trim())
  if (plain) return `${plain[1]}G`
  const speeds = splitSfpInterfaces(interfaces).map((p) => parseFloat(p.sfpInterface?.tooltip ?? 0))
  const best = Math.max(0, ...speeds)
  return best ? `${best}G` : ''
}

/** Names of the rows marked as available in the "Hardware Specifications" table. */
export function moduleAccess(rows) {
  return Object.keys(rows).filter((name) => /^(✅|yes\b)/i.test(rows[name].trim()))
}

/** Download and upload of EPON in Gbps, the values of the `epon` key of the front matter. */
export const eponSpeeds = ['1/1', '10/1', '10/10']

/** PONs of a device, with the speed of EPON when it is known: `GPON, EPON 1/1`. */
export function ponNames(type = '', epon = '') {
  return type.split(', ').filter(Boolean).map((pon) => (pon === 'EPON' && epon ? `EPON ${epon}` : pon))
}

/** Whether a device passes the filters. An empty filter accepts everything. */
export function matches(module, { type = '', kind = '', speed = '', uni = '', settings: wanted = [], firmware = false, access = false, text = '' } = {}) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean)
  const name = [module.title, module.manufacturer, module.code, ...module.chips.map((c) => c.model)].join(' ').toLowerCase()
  return (
    (!type || module.type.split(', ').includes(type) || ponNames(module.type, module.epon).includes(type)) &&
    (!kind || module.kind === kind) &&
    (!speed || parseFloat(module.speed || 0) >= parseFloat(speed)) &&
    (!uni || module.uni.includes(uni)) &&
    wanted.every((id) => module.settings[id]) &&
    (!firmware || module.firmwares.length > 0) &&
    (!access || module.access.some((a) => a !== 'Web')) &&
    words.every((w) => name.includes(w))
  )
}

/*
 * Cells of the lists of the SFP and ONT modules, from the text of the "Hardware Specifications" rows.
 * An empty result means that the page does not document the value.
 */

/** Whether a form factor is an SFP or an SFP+. */
export function isSfpModule(text = '') {
  return /\bSFP\b/i.test(text)
}

/** Text of a cell, or an empty string for the placeholders of the unknown values. */
export function knownText(text = '') {
  const value = text.trim()
  return /^(\?|-|n\/a|unknown?\b.*)?$/i.test(value) ? '' : value
}

/** Memory sizes without the part number. A size in brackets, or in bits, counts only when there is no other. */
export function memorySize(text = '') {
  const find = (s, pattern, unit) => [...new Set([...s.matchAll(pattern)].map((m) => `${m[1] ?? ''}${m[2]} ${m[3]}${unit}`))]
  const outside = text.replace(/\([^)]*\)/g, ' ')
  const bytes = /\b(\d+x\s*)?(\d+)\s*([KMG])i?B\b(?!\s*(?:erase|block|sector))/g
  const bits = /\b(\d+x\s*)?(\d+)\s*([MG])(?:bit|b)\b/g
  const found = [find(outside, bytes, 'B'), find(text, bytes, 'B'), find(text, bits, 'bit')].find((l) => l.length)
  return (found ?? []).join(', ')
}

/** Fibre connectors, without wavelengths and laser drivers, or the whole text when it names none. */
export function opticalConnector(text = '') {
  return [...new Set([...text.matchAll(/\b[SL]C(?:\/[AU]PC)?(?![\w/])/g)].map((m) => m[0]))].join(', ') || knownText(text)
}

/** Class of a connector: APC is green and UPC is blue, a small plug of that colour is drawn before the name. */
export function connectorClass(name) {
  const [, polish] = /^[SL]C\/([AU]PC)$/.exec(name) ?? []
  return polish ? `fibre-plug ${polish.toLowerCase()}` : undefined
}

/**
 * Speed of the fastest Ethernet port of an ONT, from its `2.5GBaseT` and `10GBaseT` rows (yes or no) and
 * from the text of its other Ethernet rows. An ONT without 2.5GBaseT has a 1G port.
 */
export function ethernetSpeed(base2g5 = '', base10g = '', other = '') {
  const yes = (s) => /^(yes|✅)/i.test(s.trim())
  if (yes(base10g) || /\b10\s?G(base|be)/i.test(other)) return '10G'
  if (yes(base2g5) || /\b2\.5\s?G/i.test(other)) return '2.5G'
  if (/^no\b|\b1000|\b1\s?G|\dx1G|\bGb?E\b|gigabit/i.test(`${base2g5} ${other}`.trim())) return '1G'
  return ''
}

/** Original manufacturer: a check mark means that the vendor makes the module. */
export function manufacturer(odm = '', vendor = '') {
  return knownText(odm.includes('✅') ? vendor : odm)
}

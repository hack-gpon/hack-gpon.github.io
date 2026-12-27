/*
 * Cells of the SFP modules list, from the text of the "Hardware Specifications" rows.
 * An empty result means that the page does not document the value.
 */

/** Whether a form factor is an SFP or an SFP+. */
export function isSfpModule(text = '') {
  return /\bSFP\b/i.test(text)
}

/** Text of a cell, or an empty string for the placeholders of the unknown values. */
export function knownText(text = '') {
  const value = text.trim()
  return /^(\?|-|n\/a|unknown)?$/i.test(value) ? '' : value
}

/** Memory sizes without the part number. A size in brackets counts only when it is the only one. */
export function memorySize(text = '') {
  const sizes = (s) => [...new Set([...s.matchAll(/\b(\d+)\s*([MG])i?B\b/g)].map((m) => `${m[1]} ${m[2]}B`))]
  const outside = sizes(text.replace(/\([^)]*\)/g, ' '))
  return (outside.length ? outside : sizes(text)).join(' / ')
}

/** Fibre connectors, without wavelengths and laser drivers. */
export function opticalConnector(text = '') {
  return [...new Set([...text.matchAll(/\b[SL]C(?:\/[AU]PC)?(?![\w/])/g)].map((m) => m[0]))].join(', ')
}

/** Original manufacturer: a check mark means that the vendor makes the module. */
export function manufacturer(odm = '', vendor = '') {
  return knownText(odm.includes('✅') ? vendor : odm)
}

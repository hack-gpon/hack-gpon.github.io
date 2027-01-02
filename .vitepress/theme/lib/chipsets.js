/*
 * PON chipsets of the tables of the Chipsets page, for the counter of the home page.
 */

/** Names of the tables that are not a chipset: the FA626TE is the CPU core of some ZTE SoCs. */
const notChipsets = new Set(['FA626TE'])

/**
 * Commercial names in the `Chipset` column of the tables that also have a `PON` one. A row can hold more names, and a
 * name in brackets is another name of the same chip. The rows without the PON type are not counted: the chip has
 * no PON, or it is not known.
 */
export function ponChipsets(markdown = '') {
  const names = new Set()
  let columns = null
  for (const line of markdown.split(/\r?\n/)) {
    if (!/^\s*\|/.test(line)) {
      columns = null
      continue
    }
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
    const header = { chipset: cells.indexOf('Chipset'), pon: cells.indexOf('PON') }
    if (header.chipset >= 0 && header.pon > header.chipset) {
      columns = header
      continue
    }
    const pon = columns && cells[columns.pon]
    if (!pon || /^:?-+:?$/.test(pon)) continue
    const text = cells[columns.chipset].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\([^)]*\)/g, '')
    for (const name of text.split(',').map((n) => n.trim())) if (name && !notChipsets.has(name)) names.add(name)
  }
  return [...names]
}

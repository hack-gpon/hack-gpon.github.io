/*
 * PON chipsets of the tables of the Chipsets page, for the counter of the home page.
 */

/** Names of the tables that are not a chipset: the FA626TE is the CPU core of some ZTE SoCs. */
const notChipsets = new Set(['FA626TE'])

/**
 * Commercial names in the first column of the `| Chipset | PON | ...` tables. A row can hold more names, and a
 * name in brackets is another name of the same chip. The rows without the PON type are not counted: the chip has
 * no PON, or it is not known.
 */
export function ponChipsets(markdown = '') {
  const names = new Set()
  let inTable = false
  for (const line of markdown.split(/\r?\n/)) {
    if (!/^\s*\|/.test(line)) {
      inTable = false
      continue
    }
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
    if (cells[0] === 'Chipset' && cells[1] === 'PON') {
      inTable = true
      continue
    }
    if (!inTable || !cells[1] || /^:?-+:?$/.test(cells[1])) continue
    const text = cells[0].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\([^)]*\)/g, '')
    for (const name of text.split(',').map((n) => n.trim())) if (name && !notChipsets.has(name)) names.add(name)
  }
  return [...names]
}

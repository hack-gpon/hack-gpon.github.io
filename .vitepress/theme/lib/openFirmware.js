/*
 * "Open source firmware" row of the "Hardware Specifications" tables, with a link for each firmware:
 *
 *   |                      | Omnia                     | Mox                       |
 *   | Open source firmware | [OpenWrt](https://...)    | [OpenWrt](https://...)    |
 */

/** Links of a cell. */
export function firmwareLinks(cell = '') {
  return [...cell.matchAll(/\[([^\]^]+)\]\(([^)\s]+)\)/g)].map(([, title, url]) => ({ title, url }))
}

/**
 * Firmwares of a variant of the "Wi-Fi" table: the ones of the column with its name, e.g. `Mox` for
 * `Mox, SDIO add-on`, or of the only column of the table.
 */
export function variantFirmwares(models, cells, variant = '') {
  if (cells.length < 2) return firmwareLinks(cells[0])
  const names = models.map((m) => m.trim())
  const best = names.filter((n) => n && variant.startsWith(n)).sort((a, b) => b.length - a.length)[0]
  return best ? firmwareLinks(cells[names.indexOf(best)]) : []
}

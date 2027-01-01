/*
 * "Wi-Fi" table of the device pages: one row for each radio, with its band.
 *
 *   # Wi-Fi
 *
 *   | Band    | Standard           | MIMO | Max PHY rate | Chipset |
 *   | ------- | ------------------ | ---- | ------------ | ------- |
 *   | 2.4 GHz | Wi-Fi 6 (802.11ax) | 2x2  | 574 Mbps     | MT7976C |
 *
 * A column before `Band` tells the variants of the device apart (e.g. `Model`, `Version`). An empty cell means
 * that the value is not known.
 */

export const wifiBands = ['2.4 GHz', '5 GHz', '6 GHz']

/** Standards by generation. */
export const wifiStandards = {
  4: 'Wi-Fi 4 (802.11n)',
  5: 'Wi-Fi 5 (802.11ac)',
  6: 'Wi-Fi 6 (802.11ax)',
  7: 'Wi-Fi 7 (802.11be)'
}

const columns = ['Band', 'Standard', 'MIMO', 'Max PHY rate', 'Chipset']

/** Generation of a standard, 0 when it is not one of `wifiStandards`. */
export function wifiGeneration(standard = '') {
  return Number(Object.keys(wifiStandards).find((g) => wifiStandards[g] === standard) ?? 0)
}

const cells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())

/** Radios of the "Wi-Fi" table of a page, empty when the page does not have it. Throws on the unknown values. */
export function parseWifi(src) {
  const heading = /^#{1,6}[ \t]+Wi-Fi[ \t]*\r?\n\s*(?=\|)/m.exec(src)
  if (!heading) return []
  const lines = src.slice(heading.index + heading[0].length).split(/\r?\n/)
  const end = lines.findIndex((l) => !l.trim().startsWith('|'))
  const [header, , ...rows] = (end === -1 ? lines : lines.slice(0, end)).map(cells)
  const first = header.indexOf('Band')
  if (first < 0 || first > 1 || header.slice(first).join() !== columns.join()) {
    throw new Error(`the columns of the "Wi-Fi" table must be ${columns.join(', ')}, with at most one before them`)
  }
  return rows.map((row) => {
    const [band, standard, mimo, rate, chipset] = row.slice(first)
    const check = (valid, value, allowed) => {
      if (value && !valid) throw new Error(`"Wi-Fi" table: "${value}" is not valid, it must be ${allowed}`)
    }
    check(wifiBands.includes(band), band, wifiBands.join(', '))
    check(wifiGeneration(standard), standard, Object.values(wifiStandards).join(', '))
    check(/^([1-8])x[1-8]$/.test(mimo), mimo, 'like 2x2')
    check(/^\d+ Mbps$/.test(rate), rate, 'like 2402 Mbps')
    return { variant: first ? row[0] : '', band, standard, mimo, rate, chipset }
  })
}

/** Best generation of a device; all of them, e.g. `Wi-Fi 5/6`, when it depends on the variant. */
export function wifiSummary(radios) {
  const best = new Map()
  for (const r of radios) best.set(r.variant, Math.max(best.get(r.variant) ?? 0, wifiGeneration(r.standard)))
  const generations = [...new Set(best.values())].filter(Boolean).sort()
  return generations.length ? `Wi-Fi ${generations.join('/')}` : ''
}

/**
 * Name of a device with both its vendor and its model. The title of the SFP cage pages is the vendor: the only
 * model of the page is added (`models`), while more of them are told apart by the variants of the table. The
 * title of some router pages is only the model: the vendor is added, unless the title already has (a part of) it.
 */
export function wifiDeviceName({ title, vendor = '', models = [] }) {
  const has = (name) => title.toLowerCase().includes(name.trim().toLowerCase())
  const before = vendor && !vendor.split('/').some(has) ? `${vendor} ` : ''
  const after = models.length === 1 && !has(models[0]) ? ` ${models[0]}` : ''
  return before + title + after
}

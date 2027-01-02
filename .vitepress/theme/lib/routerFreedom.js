// The state of Router Freedom in each country, from the map of the FSFE on uMap.
// The FSFE publishes the texts of the map under CC0.

export const MAP_URL = 'https://umap.openstreetmap.fr/en/map/router-freedom-tracker_581123'
export const DATA_URL = 'https://umap.openstreetmap.fr/en/datalayer/581123/b3414dae-3117-44a4-859e-a75294bf59d7/'

/** The colours of the icons, as the legend of the map explains them. */
const statuses = { limegreen: 'free', gold: 'limited', darkred: 'none' }
const order = ['free', 'limited', 'none', 'unknown']

/** Our notes, shown after the text of the map: same markup, always with the source. */
const siteNotes = {
  Austria:
    'You have the right to use your own router: if the ISP gives a router with the modem inside, it must be possible to put it in bridge mode, and the ISP must explain how: [[https://www.rtr.at/nap | RTR, with the links to the instructions of the main ISPs]]. For the modem or the ONT there is no such rule: each ISP decides in its conditions where its network ends ([[https://elektro.at/wp-content/uploads/2023/11/Routerfreiheit_und_die_Lage_des_NAP.pdf | RTR, November 2023]]). For example fonira says that the ONT [[https://fonira.at/faq/technisch/welche-anforderungen-muss-mein-eigener-router-erfuellen-um-ihn-an-einem-glasfaseranschluss-anschluss-verwenden-zu-koennen/ | cannot be replaced]]. Two users report that an ONT of yours can work and then stop: on the network of A1 [[https://forum.fibra.click/d/43618-usare-fritz-5530-su-ftth-windtre/11 | after an update of the Huawei OLTs]]; on BBOÖ a cloned serial number worked for some months, [[https://www.lteforum.at/mobilfunk/bbooe-glasfaser-mit-sfp-gpon-adapter-moeglich.24022/ | with the risk of a block]] later.',
  Germany:
    'The procedure is over: on 22 January 2025 the Bundesnetzagentur refused the exception for the fibre. The free choice is valid also on the PON networks, so you can use your own ONT: [[https://www.bundesnetzagentur.de/SharedDocs/Pressemitteilungen/DE/2025/20250122_PON_Glasfaser.html | Bundesnetzagentur]].',
  Italy:
    'The ISP can impose only the external ONT, the converter from fibre to Ethernet, and not its router. If it gives a router with the ONT inside, you can ask for an external ONT and use your own router: [[https://www.agcom.it/sites/default/files/migration/comunicazione/Comunicazione%2002-07-2019.pdf | AGCOM, 2 July 2019]]. In 2025 AGCOM started to [[https://www.agcom.it/sites/default/files/provvedimenti/delibera/2025/DELIBERA%2031_25_CONS.pdf | review this rule]].'
}

/** Splits the uMap markup in plain texts and links. Only http(s) links are kept. */
export function parseMarkup(source) {
  const parts = []
  const add = (text, url) => {
    text = text.replaceAll('**', '').replace(/\s+/g, ' ')
    if (text) parts.push(url ? { text, url } : { text })
  }
  let end = 0
  for (const match of source.matchAll(/\[\[\s*([^\]|]+?)\s*(?:\|([^\]]*))?\]\]/g)) {
    add(source.slice(end, match.index))
    add((match[2] ?? match[1]).trim(), /^https?:\/\//.test(match[1]) ? match[1] : undefined)
    end = match.index + match[0].length
  }
  add(source.slice(end))
  // The space between two links stays, the one around the whole text does not
  if (parts.length) {
    parts[0].text = parts[0].text.trimStart()
    parts.at(-1).text = parts.at(-1).text.trimEnd()
  }
  return parts.filter((part) => part.text)
}

/**
 * The countries of the map, the free ones first. It throws when the data does not
 * look like the map any more, so that a wrong table is never published.
 */
export function parseRouterFreedom(geojson) {
  const features = geojson?.features
  if (!Array.isArray(features) || features.length === 0) throw new Error('Router Freedom map: no countries in the data')
  return features
    .map(({ properties }) => {
      const { name, description, _umap_options: options } = properties ?? {}
      if (!name || !description) throw new Error(`Router Freedom map: no name or description for ${name ?? 'a country'}`)
      // Each text starts with the same introduction and ends with the same links
      const note = description.split(/affects Router Freedom\./).pop().split(/\*\*\s*Further information/)[0]
      const regulator = parseMarkup(description).find((part) => part.url && /NRA's website/.test(part.text))
      const country = name.trim().replace(/^The /, '')
      return {
        name: country,
        status: statuses[options?.color?.toLowerCase()] ?? 'unknown',
        note: parseMarkup(note),
        siteNote: parseMarkup(siteNotes[country] ?? ''),
        regulator: regulator?.url
      }
    })
    .sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status) || a.name.localeCompare(b.name, 'en'))
}

import { DATA_URL, parseRouterFreedom } from './routerFreedom.js'

export interface RouterFreedomCountry {
  name: string
  status: 'free' | 'limited' | 'none' | 'unknown'
  note: { text: string; url?: string }[]
  /** What this site adds to the text of the FSFE. */
  siteNote: { text: string; url?: string }[]
  regulator?: string
}

export interface RouterFreedomData {
  /** Empty when the map could not be read. */
  countries: RouterFreedomCountry[]
  /** Last change of the data on the map, as YYYY-MM-DD. */
  updated?: string
}

declare const data: RouterFreedomData
export { data }

const ATTEMPTS = 3

async function read(): Promise<RouterFreedomData> {
  const response = await fetch(DATA_URL, { signal: AbortSignal.timeout(15_000) })
  if (!response.ok) throw new Error(`Router Freedom map: HTTP ${response.status}`)
  const changed = new Date(response.headers.get('last-modified') ?? '')
  return {
    countries: parseRouterFreedom(await response.json()) as RouterFreedomCountry[],
    updated: Number.isNaN(changed.getTime()) ? undefined : changed.toISOString().slice(0, 10)
  }
}

// Read at build time: uMap sends no CORS header, so the browser of the reader cannot do it
export default {
  async load(): Promise<RouterFreedomData> {
    let error: unknown
    for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
      try {
        return await read()
      } catch (e) {
        error = e
        if (attempt < ATTEMPTS) await new Promise((resolve) => setTimeout(resolve, 2000 * attempt))
      }
    }
    // The weekly build is only for this data: if it fails, the site online stays as it is.
    // The other builds must not depend on uMap: the page shows the link to the map.
    if (process.env.GITHUB_EVENT_NAME === 'schedule') throw error
    console.warn('The table of Router Freedom is left out:', error)
    return { countries: [] }
  }
}

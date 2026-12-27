import fs from 'node:fs'
import path from 'node:path'
import { Liquid } from 'liquidjs'

const liquid = new Liquid()

/**
 * Parametrized partials.
 *
 *   <!--@partial: ./_partials/ont-nokia-use.md
 *   username: "ONTUSER"
 *   -->
 *
 * The partial is a Liquid template, the parameters are available as `include.<name>`.
 * Every parameter is on its own line: `name: value`, the value can be a JSON string.
 */
export function expandPartials(src: string, file: string, includes?: string[]): string {
  return src.replace(/<!--\s*@partial:\s*(\S+?)\s*(?:\n([\s\S]*?))?-->/g, (_, target: string, rawParams = '') => {
    const params: Record<string, unknown> = {}
    for (const line of rawParams.split(/\r?\n/)) {
      const kv = /^\s*([A-Za-z_][\w-]*):\s*(.*?)\s*$/.exec(line)
      if (!kv) continue
      try {
        params[kv[1]] = JSON.parse(kv[2])
      } catch {
        params[kv[1]] = kv[2]
      }
    }
    const partialFile = path.resolve(path.dirname(file), target)
    // registered as dependency of the page, like the VitePress includes: the dev server reloads it
    includes?.push(partialFile.replace(/\\/g, '/'))
    const template = fs.readFileSync(partialFile, 'utf8')
    return liquid.parseAndRenderSync(template, { include: params })
  })
}

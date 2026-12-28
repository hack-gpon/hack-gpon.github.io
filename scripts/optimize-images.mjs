// Create a WebP copy of every JPEG/PNG in the built site, at most MAX_SIZE
// pixels on the longer side: <ImageFigure> serves it and links to the original.
// Then a small JPEG of the photos used as `og:image` by the pages, for the previews of the links,
// or a card with the drawing for the SFP sticks.
// Runs after `vitepress build`, so the images in the repository are untouched.
import { mkdir, readFile, readdir, stat } from 'node:fs/promises'
import { availableParallelism } from 'node:os'
import path from 'node:path'
import sharp from 'sharp'
import { previewCard } from '../.vitepress/theme/lib/sfpDrawings.js'

const IMG_DIR = path.resolve('.vitepress/dist/assets/img')
const MAX_SIZE = 1920
const QUALITY = 80

const files = (await readdir(IMG_DIR, { recursive: true }))
  .filter((file) => /\.(jpe?g|png)$/i.test(file))
  .map((file) => path.join(IMG_DIR, file))

let before = 0
let after = 0

async function convert(file) {
  const output = file.replace(/\.(jpe?g|png)$/i, '.webp')
  // rotate() applies the EXIF orientation, which is lost in the WebP copy
  await sharp(file)
    .rotate()
    .resize({ width: MAX_SIZE, height: MAX_SIZE, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(output)
  const [original, converted] = await Promise.all([stat(file), stat(output)])
  before += original.size
  after += converted.size
}

/** Runs the work on all the items, one for each CPU at a time. */
async function each(items, work) {
  const queue = [...items]
  await Promise.all(
    Array.from({ length: availableParallelism() }, async () => {
      while (queue.length) await work(queue.shift())
    })
  )
}

await each(files, convert)

const mb = (bytes) => (bytes / 1024 / 1024).toFixed(1)
console.log(`Converted ${files.length} images to WebP: ${mb(before)} MB -> ${mb(after)} MB`)

const DIST = path.resolve('.vitepress/dist')
const PREVIEW_DIR = path.join(DIST, 'assets/preview')
const names = new Map()
const meta = (html, property) => new RegExp(`<meta property="${property}" content="([^"]*)">`).exec(html)?.[1] ?? ''
await each((await readdir(DIST, { recursive: true })).filter((file) => file.endsWith('.html')), async (file) => {
  const html = await readFile(path.join(DIST, file), 'utf8')
  const name = /<meta property="og:image" content="[^"]*\/assets\/preview\/([^"]+)\.jpg">/.exec(html)?.[1]
  // the first sentence of the description is the summary of the device, if it has the dots
  const summary = meta(html, 'og:description').split('. ')[0].replace(/ · access by .*/, '')
  if (name) names.set(name, { title: meta(html, 'og:title'), text: summary.includes(' · ') ? summary : '' })
})
await each(names, async ([name, { title, text }]) => {
  const output = path.join(PREVIEW_DIR, `${name}.jpg`)
  await mkdir(path.dirname(output), { recursive: true })
  if (name.startsWith('sfp/')) {
    await sharp(Buffer.from(previewCard(name.slice(4), title, text))).jpeg({ quality: 88 }).toFile(output)
    return
  }
  const source = files.find((file) => path.relative(IMG_DIR, file).replace(/\\/g, '/').replace(/\.\w+$/, '') === name)
  if (!source) throw new Error(`The image of the preview ${name} does not exist`)
  await sharp(source)
    .rotate()
    .resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
    .flatten({ background: '#fff' })
    .jpeg({ quality: 75 })
    .toFile(output)
})
console.log(`Made ${names.size} images for the previews of the links`)

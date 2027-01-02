// Create a WebP copy of every JPEG/PNG in the built site, at most MAX_SIZE
// pixels on the longer side: <ImageFigure> serves it and links to the original.
// Then the JPEG cards used as `og:image` by the pages, for the previews of the links, from the list
// written by .vitepress/previews.ts.
// Runs after `vitepress build`, so the images in the repository are untouched.
import { readFile, readdir, rm, stat } from 'node:fs/promises'
import { availableParallelism } from 'node:os'
import path from 'node:path'
import sharp from 'sharp'
import { pictureArea } from '../.vitepress/theme/lib/previewCard.js'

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

/** The photo of a card, with round corners, in the middle of its space. */
async function photo(file) {
  const { x, y, w, h } = pictureArea
  const { data, info } = await sharp(path.join(IMG_DIR, file))
    .rotate()
    .resize({ width: w, height: h, fit: 'inside' })
    .flatten({ background: '#fff' })
    .png()
    .toBuffer({ resolveWithObject: true })
  const { width, height } = info
  const corners = (style) => Buffer.from(`<svg width="${width}" height="${height}"><rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="14" ${style}/></svg>`)
  const input = await sharp(data)
    .ensureAlpha()
    .composite([
      { input: corners('fill="#fff"'), blend: 'dest-in' },
      { input: corners('fill="none" stroke="#4b2fb5" stroke-width="2"') }
    ])
    .png()
    .toBuffer()
  return { input, left: Math.round(x + (w - width) / 2), top: Math.round(y + (h - height) / 2) }
}

const PREVIEW_DIR = path.resolve('.vitepress/dist/assets/preview')
const LIST = path.join(PREVIEW_DIR, 'cards.json')
const cards = JSON.parse(await readFile(LIST, 'utf8'))
await each(cards, async (card) => {
  await sharp(Buffer.from(card.svg))
    .composite(card.photo ? [await photo(card.photo)] : [])
    .jpeg({ quality: 85, chromaSubsampling: '4:4:4' })
    .toFile(path.join(PREVIEW_DIR, `${card.name}.jpg`))
})
await rm(LIST)
console.log(`Made ${cards.length} images for the previews of the links`)

/** Build the site's WebP images exclusively from originals in assets/. */
import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { films, gallery } from '../src/data.ts'

const root = path.resolve(import.meta.dirname, '..')
const originals = path.join(root, 'assets')
const output = path.join(root, 'public')

async function render(source, variants) {
  const bytes = await fs.readFile(path.join(originals, source))
  if (bytes.byteLength > 40 * 1024 * 1024) throw new Error(`Asset too large: ${source}`)
  const image = sharp(bytes, { limitInputPixels: 75_000_000 }).rotate()
  for (const [file, width, quality] of variants) {
    const target = path.join(output, file)
    await fs.mkdir(path.dirname(target), { recursive: true })
    const { size } = await image.clone()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 6 })
      .toFile(target)
    console.log(`${file} (${Math.round(size / 1024)} KB)`)
  }
}

// The showcase, theme cards and gallery share these URLs and the browser cache.
for (const { file, local } of gallery) {
  await render(file, [
    [`assets/${local}`, 1600, 70],
    [`assets/thumbs/${local}`, 720, 66],
  ])
}

for (const file of await fs.readdir(path.join(originals, 'mockups'))) {
  if (!file.endsWith('.webp')) continue
  await render(`mockups/${file}`, [
    [`assets/mockups/${file}`, file === 'workspace.webp' ? 1400 : 720, 72],
  ])
}

for (const { key, poster } of films) {
  await render(`posters/${key}.jpg`, [
    [poster, 1200, 70],
    [`videos/thumbs/${key}.webp`, 544, 66],
  ])
}

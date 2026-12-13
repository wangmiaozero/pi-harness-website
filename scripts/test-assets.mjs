import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import sharp from 'sharp'
import { films, gallery, screenshots, themes } from '../src/data.ts'

const root = new URL('../', import.meta.url)
const read = path => readFileSync(new URL(path, root))

function images(dir) {
  return readdirSync(new URL(dir, root), { withFileTypes: true }).flatMap(entry => {
    const file = `${dir}/${entry.name}`
    return entry.isDirectory() ? images(file) : /\.(png|jpe?g)$/i.test(file) ? [file.replace('assets/', '')] : []
  })
}

async function checkRender(source, output, maxWidth) {
  const bytes = read(`public/${output}`)
  const { format, width } = await sharp(bytes).metadata()
  assert.equal(format, 'webp', output)
  assert.equal(width, Math.min(maxWidth, (await sharp(source).metadata()).width), output)
  assert.ok(bytes.length < source.length, `expected a smaller render: ${output}`)
  return bytes
}

test('gallery covers every product screenshot and theme exactly once', () => {
  const files = gallery.map(item => item.file)
  assert.equal(new Set(files).size, files.length, 'duplicate gallery image')
  const originals = [...images('assets/docs/功能界面'), ...images('assets/docs/主题展示')]
  assert.deepEqual(files.sort(), originals.sort())
})

test('the showcase and themes reuse the corresponding gallery renders', () => {
  const byFile = new Map(gallery.map(item => [item.file, item.local]))
  for (const { file, local } of [...screenshots, ...themes]) {
    assert.equal(local, byFile.get(file), file)
  }
})

test('each local screenshot has a compressed preview and a smaller thumbnail', async () => {
  for (const { file, local } of gallery) {
    const full = await checkRender(read(`assets/${file}`), `assets/${local}`, 1600)
    await checkRender(full, `assets/thumbs/${local}`, 720)
  }
})

test('hero images and video posters use compressed local renders', async () => {
  for (const name of readdirSync(new URL('assets/mockups/', root))) {
    if (!name.endsWith('.webp')) continue
    await checkRender(read(`assets/mockups/${name}`), `assets/mockups/${name}`, name === 'workspace.webp' ? 1400 : 720)
  }
  for (const { key, poster } of films) {
    const full = await checkRender(read(`assets/posters/${key}.jpg`), poster, 1200)
    await checkRender(full, `videos/thumbs/${key}.webp`, 544)
  }
})

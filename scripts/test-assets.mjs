import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import sharp from 'sharp'

const root = new URL('../', import.meta.url)
const data = readFileSync(new URL('src/data.ts', root), 'utf8')
const gallery = data.slice(data.indexOf('export const gallery:'))
const galleryFiles = [...gallery.matchAll(/file: '([^']+)'/g)].map(match => match[1])
function images(dir) {
  return readdirSync(new URL(dir, root), { withFileTypes: true }).flatMap(entry => {
    const file = `${dir}/${entry.name}`
    return entry.isDirectory() ? images(file) : /\.(png|jpe?g)$/i.test(file) ? [file.replace('assets/', '')] : []
  })
}

test('gallery covers every product screenshot and theme exactly once', () => {
  assert.equal(new Set(galleryFiles).size, galleryFiles.length, 'duplicate gallery image')
  const screenshots = [...images('assets/docs/功能界面'), ...images('assets/docs/主题展示')]
  assert.deepEqual([...galleryFiles].sort(), screenshots.sort())
})

test('all gallery, showcase and theme images have sources and optimized renders', () => {
  for (const [, file, local] of data.matchAll(/file: '([^']+)', local: '([^']+)'/g)) {
    assert.ok(existsSync(new URL(`assets/${file}`, root)), `missing source: ${file}`)
    assert.ok(existsSync(new URL(`public/assets/${local}`, root)), `missing render: ${local}`)
  }
})

test('every gallery card has a smaller WebP thumbnail for the grid', async () => {
  for (const [, local] of gallery.matchAll(/local: '([^']+)'/g)) {
    const full = readFileSync(new URL(`public/assets/${local}`, root))
    const thumb = readFileSync(new URL(`public/assets/thumbs/${local}`, root))
    const { format, width } = await sharp(thumb).metadata()
    assert.equal(format, 'webp', local)
    assert.equal(width, Math.min(720, (await sharp(full).metadata()).width), local)
    assert.ok(thumb.length < full.length, `thumbnail is not smaller: ${local}`)
  }
})

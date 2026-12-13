/** Optimize every imported Pi-Harness screenshot, downloading only if no local copy exists. */
import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const root = path.resolve(import.meta.dirname, '..')
const output = path.join(root, 'public', 'assets')
const thumbnails = path.join(output, 'thumbs')
const localDocs = path.join(root, 'assets', 'docs')
const BASE = 'https://raw.githubusercontent.com/wangmiaozero/pi-harness/main/'

// Curated hero/showcase/theme renders keep their stable file names and sizes.
const sources = [
  ['workspace.webp','docs/功能界面/经典主题/工作区.png',1800],
  ['images.webp','docs/功能界面/经典主题/图像-热门.png',1800],
  ['harness.webp','docs/功能界面/经典主题/工具Harness-1.png',1800],
  ['agents.webp','docs/功能界面/经典主题/多智能体-团队.png',1800],
  ['architecture.webp','docs/功能界面/经典主题/项目架构-1.png',1800],
  ['models.webp','docs/功能界面/经典主题/Provider与模型-1.png',1800],
  ['chatgpt-sign-in.webp','docs/功能界面/经典主题/ChatGPT授权.png',1800],
  ['free-models.webp','docs/功能界面/经典主题/免费模型.png',1800],
  ['capabilities.webp','docs/功能界面/经典主题/能力中心-1.png',1800],
  ['voice.webp','docs/功能界面/经典主题/实时语音.png',1800],
  ['mcp.webp','docs/功能界面/经典主题/MCP市场.png',1800],
  ['subagents.webp','docs/功能界面/经典主题/子智能体.png',1800],
  ['remote-hosts.webp','docs/功能界面/经典主题/远程主机.png',1800],
  ['history.webp','docs/功能界面/经典主题/会话历史.png',1800],
  ['editor.webp','docs/功能界面/经典主题/代码编辑.png',1800],
  ['companion.webp','docs/功能界面/经典主题/桌宠设置.png',1800],
  ['theme-ming.webp','docs/主题展示/大明/月城书姬.png',1200],
  ['theme-christmas.webp','docs/主题展示/圣诞/圣诞雪人.png',1200],
  ['theme-starship.webp','docs/主题展示/星舰/霜星领航.png',1200],
  ['theme-liquid.webp','docs/主题展示/经典主题/macos27.png',1200],
]

/** Only product screenshots and themes belong in the public gallery. */
async function discover(dir, prefix = '') {
  const found = []
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    if (entry.name === '.DS_Store') continue
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) found.push(...await discover(path.join(dir, entry.name), rel))
    else if (/\.(png|jpe?g)$/i.test(entry.name)) found.push(rel)
  }
  return found.sort()
}

async function loadBytes(file) {
  const url = BASE + file.split('/').map(encodeURIComponent).join('/')
  const localFile = path.join(localDocs, file.slice('docs/'.length))
  try {
    const bytes = await fs.readFile(localFile)
    console.log(`Reading ${localFile}`)
    return bytes
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    console.log(`Downloading ${file}`)
    const r = await fetch(url, {signal: AbortSignal.timeout(60000)})
    if (!r.ok) throw new Error(`Download failed (${r.status}): ${url}`)
    return Buffer.from(await r.arrayBuffer())
  }
}

await fs.mkdir(thumbnails, { recursive: true })
let ok = 0
const jobs = sources.map(([out, file, width]) => ({ out, file, width }))
for (const section of ['功能界面', '主题展示']) {
  for (const rel of await discover(path.join(localDocs, section), section)) {
    const out = rel.replaceAll('/', '--').replace(/\.(png|jpe?g)$/i, '.webp')
    jobs.push({ out, file: `docs/${rel}`, width: 1800, gallery: true })
  }
}
for (const { out, file, width, gallery } of jobs) {
  const bytes = await loadBytes(file)
  if (bytes.byteLength > 40*1024*1024) throw new Error(`Asset too large: ${file}`)
  const image = sharp(bytes, {limitInputPixels: 75_000_000}).rotate()
  if (gallery) {
    // The desktop grid shows ~345 CSS pixels per card, including on 2x displays.
    await image.clone().resize({ width: 720, withoutEnlargement: true })
      .webp({ quality: 80, effort: 5 }).toFile(path.join(thumbnails, out))
  }
  const result = await image.resize({width,withoutEnlargement:true}).webp({quality:79,effort:5}).toBuffer()
  await fs.writeFile(path.join(output,out), result)
  console.log(`  ${out} (${Math.round(result.byteLength/1024)} KB)`)
  ok++
}
if(ok!==jobs.length) throw new Error('Not all images were processed')
console.log(`\nSynced ${ok} assets (curated + full gallery). The website uses local optimized WebP files by default.`)

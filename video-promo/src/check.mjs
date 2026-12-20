import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(new URL('..', import.meta.url).pathname)
const files = [
  path.join(root, 'dist', 'pi-harness-brand-film-4k.mp4'),
  path.join(root, 'dist', 'pi-harness-brand-film-1080p.mp4'),
  path.join(root, 'dist', 'pi-harness-brand-film.zh-CN.srt'),
  path.join(root, 'dist', 'pi-harness-brand-film-cover.jpg'),
]
for (const file of files) {
  if (!existsSync(file)) throw new Error(`missing ${file}`)
}
for (const file of files.slice(0, 2)) {
  const probe = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=width,height,r_frame_rate,codec_type,sample_rate,channels', '-of', 'json', file], { encoding: 'utf8' })
  console.log(`${path.basename(file)}\n${probe}`)
}
console.log('deliverables: PASS')

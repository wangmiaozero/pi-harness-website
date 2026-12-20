import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')
const PROJECT = path.resolve(HERE, '..')
const CACHE = path.join(PROJECT, 'cache')
const AUDIO = path.join(PROJECT, 'audio')
const DIST = path.join(PROJECT, 'dist')
for (const dir of [CACHE, AUDIO, DIST]) mkdirSync(dir, { recursive: true })

const W4K = 3840
const H4K = 2160
const FPS = 30
const XFADE = 0.42
const FONT_ZH = '/System/Library/AssetsV2/com_apple_MobileAsset_Font8/86ba2c91f017a3749571a82f2c6d890ac7ffb2fb.asset/AssetData/PingFang.ttc'
const FONT_LATIN = '/System/Library/Fonts/HelveticaNeue.ttc'
const logo = path.join(ROOT, 'assets/docs/assets/pi-harness-logo.png')
const asset = (...parts) => path.join(ROOT, ...parts)
const assets = {
  logo,
  hero: asset('assets/docs/assets/pi-harness-hero.png'),
  workspaceMockup: asset('assets/mockups/workspace.webp'),
  desktopMockup: asset('assets/mockups/desktop.webp'),
  startup: asset('public/videos/startup.mp4'),
  welcome: asset('public/videos/welcome.mp4'),
  workMode: asset('public/videos/work-mode.mp4'),
  workModeFull: asset('public/videos/work-mode-full.mp4'),
  demo: asset('public/videos/pi-harness-demo.mp4'),
  workspace: asset('assets/docs/功能界面/经典主题/工作区.png'),
  editor: asset('assets/docs/功能界面/经典主题/代码编辑.png'),
  harness: asset('assets/docs/功能界面/经典主题/工具Harness-1.png'),
  harnessDetail: asset('assets/docs/功能界面/经典主题/工具Harness-2.png'),
  models: asset('assets/docs/功能界面/经典主题/Provider与模型-1.png'),
  history: asset('assets/docs/功能界面/经典主题/会话历史.png'),
  architecture: asset('assets/docs/功能界面/经典主题/项目架构-1.png'),
  agents: asset('assets/docs/功能界面/经典主题/多智能体-团队.png'),
  dependencies: asset('assets/docs/功能界面/经典主题/多智能体-任务依赖.png'),
  subagents: asset('assets/docs/功能界面/经典主题/子智能体.png'),
  capabilities: asset('assets/docs/功能界面/经典主题/能力中心-1.png'),
  mcp: asset('assets/docs/功能界面/经典主题/MCP市场.png'),
  voice: asset('assets/docs/功能界面/经典主题/实时语音.png'),
  remote: asset('assets/docs/功能界面/经典主题/远程主机.png'),
  images: asset('assets/docs/功能界面/经典主题/图像-热门.png'),
  pet: asset('assets/docs/功能界面/经典主题/桌宠设置.png'),
  starship: asset('assets/docs/主题展示/星舰/霜星领航.png'),
  ming: asset('assets/docs/主题展示/大明/月城书姬.png'),
  jiangnan: asset('assets/docs/主题展示/新增主题/misty-jiangnan.jpg'),
  rainy: asset('assets/docs/主题展示/新增主题/rainy-retreat.jpg'),
  wuxia: asset('assets/docs/主题展示/新增主题/wuxia-wandering-swordsman.jpg'),
  sunset: asset('assets/docs/主题展示/新增主题/ming-yongle-sunset.jpg'),
  xp: asset('assets/docs/主题展示/新增主题/xp-classic.jpg'),
}

const mustExist = Object.entries(assets).filter(([, file]) => !existsSync(file)).map(([name, file]) => `${name}: ${file}`)
if (mustExist.length) throw new Error(`Missing assets\n${mustExist.join('\n')}`)

const args = process.argv.slice(2)
const preset = args.includes('--preset') ? args[args.indexOf('--preset') + 1] : 'all'
const render4k = preset === '4k' || preset === 'all'
const render1080 = preset === '1080' || preset === 'all'

function probeDuration(file) {
  return Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }).trim())
}

function run(command, argv) {
  console.log(`\\n$ ${command} ${argv.map((v) => String(v).includes(' ') ? `'${v}'` : v).join(' ')}`)
  execFileSync(command, argv, { stdio: 'inherit' })
}

function escapeText(text) {
  return String(text)
    .replaceAll('\\', '\\\\')
    .replaceAll(':', '\\:')
    .replaceAll("'", "\\'")
    .replaceAll(',', '\\,')
    .replaceAll('[', '\\[')
    .replaceAll(']', '\\]')
    .replaceAll('%', '\\%')
}

function commonFilters(duration, { contain = false, accent = '0x8b7dff', title = '', subtitle = '', kicker = '' } = {}) {
  const fit = contain
    ? `scale=3200:-2:force_original_aspect_ratio=decrease,pad=${W4K}:${H4K}:(ow-iw)/2:(oh-ih)/2:color=0x05070d`
    : `scale=${W4K}:${H4K}:force_original_aspect_ratio=increase,crop=${W4K}:${H4K}`
  const filters = [
    fit,
  ]
  if (kicker) filters.push(`drawtext=fontfile='${FONT_LATIN}':text='${escapeText(kicker)}':fontcolor=0xb9b4ff@0.95:fontsize=42:x=w*0.08:y=h*0.77:shadowcolor=black@0.65:shadowx=2:shadowy=2`)
  if (title) filters.push(`drawtext=fontfile='${FONT_LATIN}':text='${escapeText(title)}':fontcolor=white@0.98:fontsize=92:x=w*0.08:y=h*0.82:shadowcolor=black@0.7:shadowx=3:shadowy=3`)
  if (subtitle) filters.push(`drawtext=fontfile='${FONT_ZH}':text='${escapeText(subtitle)}':fontcolor=white@0.9:fontsize=52:x=w*0.08:y=h*0.88:shadowcolor=black@0.72:shadowx=2:shadowy=2`)
  filters.push(`fade=t=in:st=0:d=0.55`, `fade=t=out:st=${Math.max(0, duration - 0.65)}:d=0.65`, `vignette=PI/5`, `format=yuv420p`)
  return filters.join(',')
}

function renderStill(input, duration, name, options = {}) {
  const out = path.join(CACHE, `${name}.mp4`)
  if (existsSync(out)) return out
  const vf = commonFilters(duration, options)
  run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-loop', '1', '-i', input, '-t', duration.toFixed(3), '-vf', vf, '-an', '-r', FPS, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', out])
  return out
}

function renderVideo(input, start, duration, name, options = {}) {
  const out = path.join(CACHE, `${name}.mp4`)
  if (existsSync(out)) return out
  const vf = commonFilters(duration, options)
  run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-ss', start.toFixed(3), '-i', input, '-t', duration.toFixed(3), '-vf', vf, '-an', '-r', FPS, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', out])
  return out
}

function joinXfade(inputs, durations, name, transition = XFADE) {
  const out = path.join(CACHE, `${name}.mp4`)
  if (inputs.length === 1) return inputs[0]
  const actualDurations = inputs.map(probeDuration)
  const graph = []
  let current = '0:v'
  let cumulative = actualDurations[0]
  for (let i = 1; i < inputs.length; i += 1) {
    const next = `${i}:v`
    const label = `v${i}`
    const offset = cumulative - transition
    graph.push(`[${current}][${next}]xfade=transition=fade:duration=${transition}:offset=${offset.toFixed(3)}[${label}]`)
    current = label
    cumulative += actualDurations[i] - transition
  }
  const targets = {
    'act-01-awakening': 8.42,
    'act-02-workspace': 11.42,
    'act-03-control': 12.42,
    'act-04-orchestration': 12.42,
    'act-05-extensions': 11.42,
    'act-06-personal': 13.42,
  }
  const target = targets[name]
  const padding = target ? Math.max(0, target - cumulative) : 0
  const tail = target ? `[${current}]trim=duration=${target.toFixed(3)},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=${padding.toFixed(3)},format=yuv420p[v]` : `[${current}]format=yuv420p[v]`
  run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...inputs.flatMap((file) => ['-i', file]), '-filter_complex', `${graph.join(';')};${tail}`, '-map', '[v]', '-an', '-r', FPS, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', out])
  return out
}

function buildActs() {
  // Inputs are intentionally a little longer than the final act boundaries because the master xfade consumes 0.42 s per join.
  const act1 = joinXfade([
    renderStill(assets.logo, 2.95, 'a1-logo', { contain: true, accent: '0x9b85ff', kicker: 'PI-HARNESS', title: 'Beyond the Terminal', subtitle: '原生 Pi，超越终端。' }),
    renderVideo(assets.startup, 0.0, 5.89, 'a1-startup', { accent: '0x6e8dff', kicker: 'REAL STARTUP RECORDING', title: 'Pi wakes up.', subtitle: '真实开机实录，工作区正在启动。' }),
  ], [2.95, 5.89], 'act-01-awakening')

  const act2 = joinXfade([
    renderStill(assets.workspaceMockup, 4.05, 'a2-macbook', { accent: '0x8b7dff', kicker: 'ONE WORKSPACE', title: 'One Workspace.', subtitle: '一个工作台，连接所有工作流。' }),
    renderStill(assets.workspace, 3.55, 'a2-workspace', { accent: '0x719bff', kicker: 'CONVERSATIONS · PROJECTS · GIT', title: 'Everything in reach.', subtitle: '对话、项目文件、Git 与模型配置。' }),
    renderStill(assets.editor, 4.24, 'a2-editor', { accent: '0x9b85ff', kicker: 'CODE · CONTEXT · SESSION', title: 'Stay in the flow.', subtitle: '在同一个工作区里持续推进。' }),
  ], [4.05, 3.55, 4.24], 'act-02-workspace')

  const act3 = joinXfade([
    renderStill(assets.models, 4.10, 'a3-models', { accent: '0x72a5ff', kicker: 'PROVIDERS & MODELS', title: 'Choose the engine.', subtitle: '模型管理，清晰可见。' }),
    renderStill(assets.harness, 4.15, 'a3-harness', { accent: '0x9b85ff', kicker: 'HARNESS CONSOLE', title: 'Every run leaves a trace.', subtitle: 'Runs · Trace · Replay · Evaluation' }),
    renderStill(assets.harnessDetail, 4.59, 'a3-governance', { accent: '0x6e8dff', kicker: 'POLICY · BUDGET · CHECKPOINTS · RECOVERY', title: 'Control the unknown.', subtitle: '每一次运行，都有迹可循。' }),
  ], [4.10, 4.15, 4.59], 'act-03-control')

  const act4 = joinXfade([
    renderStill(assets.agents, 4.10, 'a4-team', { accent: '0x9b85ff', kicker: 'AGENT TEAMS', title: 'From Agent to Team.', subtitle: '从单个智能体，到高效协作团队。' }),
    renderStill(assets.dependencies, 4.15, 'a4-dag', { accent: '0x6e8dff', kicker: 'TASK DEPENDENCIES · DAG', title: 'Plan the handoffs.', subtitle: '规划、执行、审查，关系清晰。' }),
    renderStill(assets.architecture, 4.59, 'a4-architecture', { accent: '0x8b7dff', kicker: 'ISOLATED WORKTREES · REVIEW GATES', title: 'Order creates momentum.', subtitle: '示例展示执行前状态，协作从这里开始。' }),
  ], [4.10, 4.15, 4.59], 'act-04-orchestration')

  const act5 = joinXfade([
    renderStill(assets.capabilities, 3.00, 'a5-skills', { accent: '0x8b7dff', kicker: 'SKILLS · EXTENSIONS', title: 'Extend the core.', subtitle: '能力中心，让工作流不断生长。' }),
    renderStill(assets.mcp, 3.02, 'a5-mcp', { accent: '0x6e8dff', kicker: 'MCP MARKET', title: 'Connect more tools.', subtitle: 'MCP 市场与 Harness Plugins。' }),
    renderStill(assets.images, 3.05, 'a5-images', { accent: '0x9b85ff', kicker: 'CREATE · EDIT · ITERATE', title: 'Make ideas visible.', subtitle: '图像创作与编辑，也在同一张桌面上。' }),
    renderStill(assets.voice, 3.49, 'a5-voice', { accent: '0x72a5ff', kicker: 'VOICE · REMOTE HOSTS', title: 'Keep moving.', subtitle: '实时语音、远程主机，随时连接。' }),
  ], [3.00, 3.02, 3.05, 3.49], 'act-05-extensions')

  const act6 = joinXfade([
    renderStill(assets.starship, 3.00, 'a6-starship', { accent: '0x6e8dff', kicker: 'STARSHIP · FROSTSTAR NAVIGATOR', title: 'Powerful.', subtitle: '强大，也可以很美。' }),
    renderStill(assets.ming, 3.02, 'a6-ming', { accent: '0xb7885e', kicker: 'MING · MOON CITY SCHOLAR', title: 'Personal.', subtitle: '把工作台，变成你的工作世界。' }),
    renderStill(assets.jiangnan, 3.05, 'a6-jiangnan', { accent: '0x6e8dff', kicker: 'MISTY JIANGNAN', title: 'A world of your own.', subtitle: '烟雨江南，静入每一次思考。' }),
    renderStill(assets.rainy, 3.02, 'a6-rainy', { accent: '0x72a5ff', kicker: 'RAINY RETREAT', title: 'Find your focus.', subtitle: '雨屋书房，让专注有了质感。' }),
    renderStill(assets.pet, 3.41, 'a6-pet', { accent: '0x9b85ff', kicker: 'BIGFISH DESKTOP COMPANION', title: 'And a little warmth.', subtitle: '桌面伙伴，让工作更有温度。' }),
  ], [3.00, 3.02, 3.05, 3.02, 3.41], 'act-06-personal')

  const act7 = renderStill(assets.logo, 8.00, 'a7-closing', {
    contain: true,
    accent: '0x9b85ff',
    kicker: 'OPEN SOURCE · macOS · WINDOWS · LINUX',
    title: 'PI-HARNESS',
    subtitle: '不止是对话。让 Agent 真正尽在掌控。   github.com/wangmiaozero/pi-harness',
  })
  return [act1, act2, act3, act4, act5, act6, act7]
}

function masterJoin(acts) {
  const out = path.join(CACHE, 'master-4k-muted.mp4')
  const durations = acts.map(probeDuration)
  const graph = []
  let current = '0:v'
  let cumulative = durations[0]
  for (let i = 1; i < acts.length; i += 1) {
    const label = `m${i}`
    const offset = cumulative - XFADE
    graph.push(`[${current}][${i}:v]xfade=transition=fade:duration=${XFADE}:offset=${offset.toFixed(3)}[${label}]`)
    current = label
    cumulative += durations[i] - XFADE
  }
  const padding = Math.max(0, 75 - cumulative)
  run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...acts.flatMap((file) => ['-i', file]), '-filter_complex', `${graph.join(';')};[${current}]tpad=stop_mode=clone:stop_duration=${padding.toFixed(3)},setpts=PTS-STARTPTS,format=yuv420p[v]`, '-map', '[v]', '-an', '-r', FPS, '-t', '75.000', '-c:v', 'libx264', '-preset', 'fast', '-crf', '17', '-pix_fmt', 'yuv420p', out])
  return out
}

function generateAudio() {
  const music = path.join(AUDIO, 'pi-harness-original-score.wav')
  if (!existsSync(music)) run('python3', [path.join(HERE, 'generate_music.py'), music])

  const scripts = [
    '当 Agent 走出终端，工作就进入可见、可控的空间。Pi-Harness，原生 Pi 的桌面工作台。',
    '一个工作台，连接对话、代码、项目文件、Git，以及每一次会话。',
    '看见每一次运行，追踪每一条轨迹。用策略、预算、检查点与恢复，把控制权留在手中。',
    '从单个智能体，到协作团队。规划、执行、审查，让任务关系清晰可见。',
    '连接 Skills、MCP、扩展、插件、图像创作、实时语音与远程主机。让能力，不设边界。',
    '技术，也可以拥有自己的美学。星舰、月城书姬、烟雨江南，每一套主题，都是你的工作世界。',
    'Pi-Harness。不止是对话。让 Agent 真正尽在掌控。开源，跨平台。',
  ]
  const idealDurations = [8, 11, 12, 12, 11, 13, 8]
  const clips = []
  for (let i = 0; i < scripts.length; i += 1) {
    const aiff = path.join(AUDIO, `voice-${String(i + 1).padStart(2, '0')}.aiff`)
    const wav = path.join(AUDIO, `voice-${String(i + 1).padStart(2, '0')}.wav`)
    run('say', ['-v', 'Tingting', '-r', '190', '-o', aiff, scripts[i]])
    run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', aiff, '-filter_complex', `[0:a]atrim=0:${idealDurations[i].toFixed(3)},apad=whole_dur=${idealDurations[i].toFixed(3)},volume=1.0[a]`, '-map', '[a]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', wav])
    clips.push(wav)
  }
  const voice = path.join(AUDIO, 'pi-harness-voiceover.wav')
  run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...clips.flatMap((file) => ['-i', file]), '-filter_complex', `${clips.map((_, i) => `[${i}:a]`).join('')}concat=n=${clips.length}:v=0:a=1[a]`, '-map', '[a]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', voice])
  return { music, voice }
}

function muxVideo(muted, audio, out, crf) {
  run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', muted, '-i', audio.music, '-i', audio.voice, '-filter_complex', '[1:a]volume=0.24[music];[2:a]volume=1.0[voice];[music][voice]amix=inputs=2:duration=first:dropout_transition=0,alimiter=limit=0.92[a]', '-map', '0:v', '-map', '[a]', '-t', '75.000', '-r', FPS, '-c:v', 'libx264', '-preset', 'fast', '-crf', crf, '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', out])
}

function createSubtitles() {
  const srt = `1\n00:00:00,000 --> 00:00:03,000\nPI-HARNESS\nBeyond the Terminal\n\n2\n00:00:03,000 --> 00:00:08,000\n原生 Pi，超越终端。\nNative Pi, beyond the terminal.\n\n3\n00:00:08,000 --> 00:00:13,500\n一个工作台，连接所有工作流。\nOne workspace. Every moving part.\n\n4\n00:00:13,500 --> 00:00:19,000\n对话、代码、项目文件、Git 与会话。\nConversations, code, projects, Git, and sessions.\n\n5\n00:00:19,000 --> 00:00:25,000\n看见每一次运行，追踪每一条轨迹。\nSee every run. Follow every trace.\n\n6\n00:00:25,000 --> 00:00:31,000\nObserve. Control. Orchestrate.\n每一次运行，都有迹可循。\n\n7\n00:00:31,000 --> 00:00:37,000\n从单个智能体，到高效协作团队。\nFrom Agent to Team.\n\n8\n00:00:37,000 --> 00:00:43,000\n任务依赖、独立 Worktree 与审查门禁。\nTask DAGs, isolated worktrees, and review gates.\n\n9\n00:00:43,000 --> 00:00:49,000\n让能力，不设边界。\nExtend Your Possibilities.\n\n10\n00:00:49,000 --> 00:00:54,000\nSkills · MCP · Extensions · Voice · Remote Hosts\n\n11\n00:00:54,000 --> 00:01:00,500\n强大，也可以很美。\nPowerful. Personal. Beautiful.\n\n12\n00:01:00,500 --> 00:01:07,000\n每一套主题，都是你的工作世界。\nYour workspace, your world.\n\n13\n00:01:07,000 --> 00:01:12,000\n不止是对话。\nBeyond conversation.\n\n14\n00:01:12,000 --> 00:01:15,000\n让 Agent 真正尽在掌控。\nPut your Agent in your hands.\n`
  const out = path.join(DIST, 'pi-harness-brand-film.zh-CN.srt')
  writeFileSync(out, srt)
  return out
}

function createCover(master4k) {
  const out = path.join(DIST, 'pi-harness-brand-film-cover.jpg')
  run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-sseof', '-2.0', '-i', master4k, '-frames:v', '1', '-vf', 'scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0x05070d', '-q:v', '2', '-pix_fmt', 'yuvj420p', out])
  return out
}

const acts = buildActs()
const muted = masterJoin(acts)
const audio = generateAudio()
const final4k = path.join(DIST, 'pi-harness-brand-film-4k.mp4')
const final1080 = path.join(DIST, 'pi-harness-brand-film-1080p.mp4')
if (render4k) muxVideo(muted, audio, final4k, '17')
if (render1080) {
  const source = render4k && existsSync(final4k) ? final4k : muted
  run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', source, '-vf', 'scale=1920:1080:flags=lanczos', '-r', FPS, '-t', '75.000', '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', final1080])
}
const subtitle = createSubtitles()
const coverSource = render4k && existsSync(final4k) ? final4k : muted
const cover = createCover(coverSource)
console.log(JSON.stringify({ preset, final4k, final1080, subtitle, cover }, null, 2))

# Pi-Harness 品牌宣传片工程

这是放在官网仓库内的独立视频工程。它读取官网已有的真实素材，不修改 Vue 官网源码，也不生成虚假的产品界面。

## 目录

- `src/render.mjs`：可编辑的时间线、字幕叠加、FFmpeg 合成与导出脚本
- `src/generate_music.py`：本项目原创的程序化未来电子配乐生成器
- `audio/`：生成的旁白、音乐和混音中间文件
- `cache/`：分镜中间片段，可在修改单个镜头后复用
- `dist/`：4K、1080P、SRT 与封面

## 渲染

```bash
cd /Users/tree/codes/my-codes/pi-harness-website/video-promo
pnpm render:all
pnpm check
```

需要本机安装 `ffmpeg`、`ffprobe`、macOS `say` 和中文语音 `Tingting`。旁白由系统中文语音生成，配乐由 `src/generate_music.py` 离线合成，不使用第三方音乐文件。

## 素材来源

时间线使用 `/Users/tree/codes/my-codes/pi-harness-website` 内的 `assets/docs/assets/`、`assets/docs/功能界面/`、`assets/docs/主题展示/`、`assets/mockups/` 和 `public/videos/`。视频中保留了真实 UI 文本，启动录像静音处理，避免把原始录音或本机环境音带入正式版。

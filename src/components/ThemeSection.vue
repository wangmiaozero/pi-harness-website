<script setup lang="ts">
import { ArrowDown, ArrowUpRight } from 'lucide-vue-next'
import { SKINS, galleryThumbnail, picture, themes } from '../data'
import { useSite } from '../composables/useSite'
import SiteImage from './SiteImage.vue'

const { t, openImage, jumpTo } = useSite()

function open(item: (typeof themes)[number]) {
  openImage({ src: picture(item), thumbnail: galleryThumbnail(item), title: t(item.title) })
}
</script>

<template>
  <section id="themes" class="section reveal" aria-labelledby="themes-title">
    <div class="container">
      <header class="section-intro">
        <p class="kicker">{{ t('themes.kicker') }}</p>
        <h2 id="themes-title">{{ t('themes.title1') }}<br /><span class="quiet">{{ t('themes.title2') }}</span></h2>
        <div>
          <p class="lede">{{ t('themes.description') }}</p>
          <a class="text-link" :href="SKINS" target="_blank" rel="noopener noreferrer">{{ t('themes.create') }} <ArrowUpRight :size="15" /></a>
        </div>
      </header>
      <div class="portfolio">
        <button
          v-for="item in themes"
          :key="item.key"
          class="shot-button"
          type="button"
          :aria-label="t('showcase.enlargeLabel') + ' · ' + t(item.title)"
          @click="open(item)"
        >
          <div class="device media">
            <SiteImage :src="picture(item)" :thumbnail="galleryThumbnail(item)" :alt="t(item.title)" />
          </div>
          <span class="info">
            <small>{{ t(item.label) }}</small>
            <strong>{{ t(item.title) }}</strong>
            <em>{{ t(item.description) }}</em>
          </span>
        </button>
      </div>
      <p class="note"><span>{{ t('themes.footnote') }}</span> <a href="#gallery" @click.prevent="jumpTo('gallery')">{{ t('nav.gallery') }} <ArrowDown :size="13" /></a></p>
    </div>
  </section>
</template>

<style scoped>
.portfolio { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px 20px; align-items: start; }
.shot-button { display: flex; flex-direction: column; gap: 12px; }
.info { display: flex; flex-direction: column; gap: 4px; min-width: 0; text-align: left; }
.info small { color: var(--text-tertiary); font-size: 12px; font-weight: 500; }
.info strong { font-size: 16px; letter-spacing: -0.02em; }
.info em { color: var(--text-secondary); font-style: normal; font-size: 13px; line-height: 1.5; }
.shot-button:hover .device { transform: translateY(-2px); }
.device { transition: transform 0.25s var(--ease); }
.note { display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; margin: 18px 0 0; color: var(--text-tertiary); font-size: 13px; }
.note a { display: inline-flex; align-items: center; gap: 4px; color: var(--accent-text); font-weight: 600; }
@media (max-width: 900px) { .portfolio { grid-template-columns: 1fr; } }
</style>

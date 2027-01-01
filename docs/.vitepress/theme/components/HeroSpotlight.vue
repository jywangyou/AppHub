<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import Icon from './Icon.vue'

const activeSlide = ref(0)
const slides = [
  {
    first: '让好工具，', second: '成为好日常。', description: '认真挑选每一款应用，让工作更顺手，让生活多一点灵感。', href: '/collections', button: '探索精选应用', label: '发现好工具',
    workspace: 'My space', artIcon: 'obsidian', artFirst: 'Small tools.', artSecond: 'Big possibilities.', artEyebrow: 'YOUR IDEAS, CONNECTED', artSubtitle: 'A little space for everything you love.', cardTitle: 'Everything you need.', cardSubtitle: 'Good tools, a better day.', icons: ['figma', 'vscode', 'raycast'],
    theme: { '--hero-start': 'var(--hero-blue-wash)', '--hero-end': 'var(--hero-pink-wash)', '--hero-glow': 'var(--app-brand-pink, #e88dae)', '--hero-highlight': 'var(--app-primary-ink, #3d5998)', '--hero-accent': 'var(--app-brand-pink, #e88dae)', '--hero-secondary': 'var(--app-brand-blue, #8fabf5)', '--hero-panel': '#25344f', '--hero-panel-top': '#3c5073', '--hero-panel-side': '#263650', '--hero-panel-editor': '#2d3e5c' },
  },
  {
    first: '从灵感出发，', second: '把创意变成作品。', description: '收集稍纵即逝的灵感，把每一个好想法，变成看得见的作品。', href: '/collections', button: '发现创作工具', label: '给创意多一点空间',
    workspace: 'Creative studio', artIcon: 'figma', artFirst: 'A fresh idea.', artSecond: 'A new perspective.', artEyebrow: 'MAKE SOMETHING GOOD', artSubtitle: 'Bring a little more color to your day.', cardTitle: 'Made for your next idea.', cardSubtitle: 'From a spark to something real.', icons: ['figma', 'obsidian', 'snipaste'],
    theme: { '--hero-start': 'var(--hero-pink-wash)', '--hero-end': 'var(--hero-blue-wash)', '--hero-glow': 'var(--app-brand-blue, #8fabf5)', '--hero-highlight': 'var(--app-accent-ink, #9c496b)', '--hero-accent': 'var(--app-brand-blue, #8fabf5)', '--hero-secondary': 'var(--app-brand-pink, #e88dae)', '--hero-panel': '#3c303b', '--hero-panel-top': '#594653', '--hero-panel-side': '#3d313c', '--hero-panel-editor': '#483a46' },
  },
  {
    first: '少一点重复，', second: '多一点专注。', description: '用顺手的小工具，接管繁琐的日常，把时间留给真正喜欢的事。', href: '/apps/raycast', button: '认识效率好帮手', label: '让效率自然发生',
    workspace: 'Focus mode', artIcon: 'raycast', artFirst: 'Less busywork.', artSecond: 'More possibilities.', artEyebrow: 'MAKE ROOM FOR WHAT MATTERS', artSubtitle: 'One shortcut. A little more headspace.', cardTitle: 'Your day, in a better flow.', cardSubtitle: 'A little less effort, a lot more focus.', icons: ['raycast', 'localsend', 'vscode'],
    theme: { '--hero-start': 'var(--hero-blue-wash)', '--hero-end': 'var(--hero-blue-fade)', '--hero-glow': 'var(--app-brand-pink, #e88dae)', '--hero-highlight': 'var(--app-primary-ink, #3d5998)', '--hero-accent': 'var(--app-brand-blue, #8fabf5)', '--hero-secondary': 'var(--app-brand-pink, #e88dae)', '--hero-panel': '#22334d', '--hero-panel-top': '#3a5074', '--hero-panel-side': '#263750', '--hero-panel-editor': '#2b405e' },
  },
]
const current = computed(() => slides[activeSlide.value])
const userPaused = ref(false)
const isHovered = ref(false)
const hasFocus = ref(false)
const isTouching = ref(false)
const pageHidden = ref(false)
const isMounted = ref(false)
const reducedMotion = ref(false)
const canRotate = computed(() => isMounted.value && !userPaused.value && !isHovered.value && !hasFocus.value && !isTouching.value && !pageHidden.value)
let rotationTimer: ReturnType<typeof setTimeout> | undefined
let motionPreference: MediaQueryList | undefined
let touchStart: { x: number; y: number } | undefined

function clearRotationTimer() {
  if (rotationTimer !== undefined) clearTimeout(rotationTimer)
  rotationTimer = undefined
}
function scheduleRotation() {
  clearRotationTimer()
  if (!canRotate.value) return
  rotationTimer = setTimeout(() => {
    activeSlide.value = (activeSlide.value + 1) % slides.length
  }, 5000)
}
function selectSlide(index: number) {
  activeSlide.value = (index + slides.length) % slides.length
  scheduleRotation()
}
function handlePointerEnter(event: PointerEvent) {
  if (event.pointerType !== 'touch') isHovered.value = true
}
function handleFocusOut(event: FocusEvent) {
  hasFocus.value = event.relatedTarget instanceof Node && (event.currentTarget as HTMLElement).contains(event.relatedTarget)
}
function handleKeydown(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const target = event.target as HTMLElement
  if (target.closest('input, textarea, select, [contenteditable="true"]')) return
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  if (event.key === 'ArrowLeft') selectSlide(activeSlide.value - 1)
  else if (event.key === 'ArrowRight') selectSlide(activeSlide.value + 1)
  else selectSlide(event.key === 'Home' ? 0 : slides.length - 1)
}
function handleTouchStart(event: TouchEvent) {
  isTouching.value = true
  const touch = event.touches.length === 1 ? event.touches[0] : undefined
  touchStart = touch ? { x: touch.clientX, y: touch.clientY } : undefined
}
function handleTouchEnd(event: TouchEvent) {
  const touch = event.changedTouches[0]
  if (touch && touchStart) {
    const deltaX = touch.clientX - touchStart.x
    const deltaY = touch.clientY - touchStart.y
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.3) selectSlide(activeSlide.value + (deltaX < 0 ? 1 : -1))
  }
  isTouching.value = false
  touchStart = undefined
}
function cancelTouch() {
  isTouching.value = false
  touchStart = undefined
}
function handleVisibilityChange() { pageHidden.value = document.hidden }
function handleMotionPreference(event: MediaQueryListEvent) {
  reducedMotion.value = event.matches
  if (event.matches) userPaused.value = true
}
watch([canRotate, activeSlide], scheduleRotation)
onMounted(() => {
  motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion.value = motionPreference.matches
  // A visitor who requests less motion can explicitly start rotation with the play button.
  userPaused.value = motionPreference.matches
  pageHidden.value = document.hidden
  motionPreference.addEventListener('change', handleMotionPreference)
  document.addEventListener('visibilitychange', handleVisibilityChange)
  isMounted.value = true
})
onBeforeUnmount(() => {
  clearRotationTimer()
  motionPreference?.removeEventListener('change', handleMotionPreference)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})
</script>

<template>
  <section class="hero-spotlight" :class="'hero-theme-' + activeSlide" :style="current.theme" role="region" aria-label="每周精选应用" aria-roledescription="轮播" aria-describedby="hero-keyboard-help" tabindex="0" @pointerenter="handlePointerEnter" @pointerleave="isHovered = false" @focusin="hasFocus = true" @focusout="handleFocusOut" @keydown="handleKeydown" @touchstart.passive="handleTouchStart" @touchend.passive="handleTouchEnd" @touchcancel="cancelTouch">
    <span id="hero-keyboard-help" class="hero-sr-only">共 3 张推荐。使用左右方向键切换，或在触屏上左右轻扫；鼠标悬停、键盘聚焦时自动播放会暂停。</span>
    <div class="hero-text">
      <span class="hero-eyebrow"><span aria-hidden="true">✦</span> 每周精选 <span class="eyebrow-divider">·</span> 发现新可能</span>
      <div class="hero-copy-stage" :aria-live="canRotate ? 'off' : 'polite'" aria-atomic="true">
        <Transition name="hero-fade" mode="out-in" :css="!reducedMotion">
          <div :key="activeSlide" id="hero-current-slide" class="hero-copy" role="group" aria-roledescription="幻灯片" :aria-label="'第 ' + (activeSlide + 1) + ' 张，共 ' + slides.length + ' 张：' + current.label">
            <h1>{{ current.first }}<br /><span>{{ current.second }}</span></h1>
            <p>{{ current.description }}</p>
            <div class="hero-actions">
              <a :href="withBase(current.href)" class="hero-button">{{ current.button }}<Icon name="arrow-up-right" :size="15" /></a>
              <span class="hero-note">独立推荐 <span>·</span> 持续更新</span>
            </div>
          </div>
        </Transition>
      </div>
    </div>

    <div class="hero-art" aria-hidden="true">
      <span class="art-orbit orbit-one"></span>
      <span class="art-orbit orbit-two"></span>
      <span class="art-spark spark-one">✦</span>
      <span class="art-spark spark-two">+</span>
      <div class="knowledge-window">
        <div class="window-toolbar"><span class="window-dots"><i></i><i></i><i></i></span><span>YOUR EVERYDAY WORKSPACE</span><span class="toolbar-more">···</span></div>
        <div class="window-workspace">
          <div class="window-sidebar">
            <div class="workspace-name"><img :src="withBase('/images/icons/' + current.artIcon + '.svg')" alt="" /><span>{{ current.workspace }}</span></div>
            <span class="tiny-label">WORKSPACE</span>
            <span class="sidebar-item"><i>⌕</i> Quick search</span>
            <span class="sidebar-item"><i>▧</i> Daily notes</span>
            <span class="sidebar-item selected"><i>◇</i> Good ideas</span>
            <span class="sidebar-item"><i>⌘</i> Connections</span>
            <span class="sidebar-item"><i>▱</i> Reading list</span>
            <span class="sidebar-bottom"><span></span> All changes saved</span>
          </div>
          <div class="window-editor">
            <div class="editor-tabs"><span>✧ &nbsp; A better everyday</span><i>×</i></div>
            <div class="editor-heading"><span>{{ current.artEyebrow }}</span><strong>{{ current.artFirst }}<br />{{ current.artSecond }}</strong><p>{{ current.artSubtitle }}</p></div>
            <svg v-if="activeSlide === 0" class="knowledge-graph" viewBox="0 0 225 119" fill="none">
              <g stroke="#8fabf5" stroke-width=".7" opacity=".55"><path d="M110 57L50 25 23 66 57 100 110 57 161 21 201 56 169 94 110 57 107 11M50 25L107 11 161 21M23 66L110 57 201 56M57 100L169 94 201 56M50 25L169 94M23 66L107 11M161 21L57 100" /></g>
              <g fill="#8fabf5"><circle cx="50" cy="25" r="3.5" /><circle cx="23" cy="66" r="2.3" /><circle cx="57" cy="100" r="3" /><circle cx="161" cy="21" r="3" /><circle cx="201" cy="56" r="2.5" /><circle cx="169" cy="94" r="3.5" /><circle cx="107" cy="11" r="2" /></g>
              <circle cx="110" cy="57" r="14" fill="#e88dae" fill-opacity=".18" /><circle cx="110" cy="57" r="7" fill="#e88dae" /><circle cx="110" cy="57" r="2.5" fill="#fff1f6" />
              <text x="126" y="52" font-size="6" fill="#d8e3ff" font-family="sans-serif">new possibilities</text><text x="37" y="16" font-size="5" fill="#a5b9e7" font-family="sans-serif">inspiration</text><text x="172" y="108" font-size="5" fill="#a5b9e7" font-family="sans-serif">creative flow</text>
            </svg>
            <div v-else-if="activeSlide === 1" class="design-preview"><div class="design-board"><span>studio.</span><strong>A brighter<br />perspective.</strong><i></i><b></b></div><div class="design-swatches"><i></i><i></i><i></i><i></i></div><span class="design-cursor">↖ <b>Your next idea</b></span></div>
            <div v-else class="command-preview"><div class="command-search">⌕ &nbsp; Make something happen… <kbd>⌘ K</kbd></div><div class="command-row selected"><i>↗</i><span>Open a new possibility<small>A little more focus, every day</small></span><b>↵</b></div><div class="command-row"><i>▤</i><span>Find your next great idea</span><b>⌘ 2</b></div><div class="command-row"><i>✦</i><span>Start a better workflow</span><b>⌘ 3</b></div></div>
            <div class="editor-status"><span><i></i> Connected thinking</span><span>12 notes</span></div>
          </div>
        </div>
      </div>
      <div class="floating-card">
        <span class="floating-check"><Icon name="check" :size="13" /></span>
        <div><strong>{{ current.cardTitle }}</strong><span>{{ current.cardSubtitle }}</span></div>
        <div class="floating-icons"><img v-for="icon in current.icons" :key="icon" :src="withBase('/images/icons/' + icon + '.svg')" alt="" /></div>
      </div>
      <div class="floating-favicon"><img :src="withBase('/images/icons/' + current.artIcon + '.svg')" alt="" /></div>
    </div>

    <button type="button" class="hero-arrow hero-arrow-prev" aria-label="上一张推荐" aria-controls="hero-current-slide" @click="selectSlide(activeSlide - 1)"><Icon name="chevron-right" :size="18" /></button>
    <button type="button" class="hero-arrow hero-arrow-next" aria-label="下一张推荐" aria-controls="hero-current-slide" @click="selectSlide(activeSlide + 1)"><Icon name="chevron-right" :size="18" /></button>
    <div class="carousel-controls">
      <div class="slide-controls" role="group" aria-label="选择推荐主题">
        <button v-for="(slide, index) in slides" :key="slide.first" type="button" :class="{ active: activeSlide === index }" :aria-label="'第 ' + (index + 1) + ' 张：' + slide.label" :aria-pressed="activeSlide === index" aria-controls="hero-current-slide" @click="selectSlide(index)"><span></span></button>
      </div>
      <span class="controls-divider" aria-hidden="true"></span>
      <button type="button" class="rotation-toggle" :aria-label="userPaused ? '继续自动切换推荐，每 5 秒一张' : '暂停自动切换推荐'" :aria-pressed="userPaused" :title="userPaused ? '继续自动播放' : '暂停自动播放'" @click="userPaused = !userPaused"><svg v-if="userPaused" width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5 3.3a.6.6 0 0 1 .9-.5l6 4.2a1.2 1.2 0 0 1 0 2l-6 4.2a.6.6 0 0 1-.9-.5Z" /></svg><svg v-else width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="4" y="3" width="3" height="10" rx="1" /><rect x="9" y="3" width="3" height="10" rx="1" /></svg></button>
      <span class="slide-number" aria-hidden="true">0{{ activeSlide + 1 }} <span>/ 0{{ slides.length }}</span></span>
    </div>
    <span class="hero-bottom-label"><span></span> 找到你的下一款心头好</span>
  </section>
</template>

<style scoped>
.hero-spotlight{--hero-blue-wash:#e8efff;--hero-pink-wash:#fbeaf1;--hero-blue-fade:#dce7fc;--hero-ink:#2d3d5c;--hero-muted:#53647f;--hero-detail:#7d8ca7;--hero-button-bg:#fff;--hero-button-ink:#3d5998;--hero-button-hover:#edf2ff;--hero-control-bg:#ffffff85;--hero-start:var(--hero-blue-wash);--hero-end:var(--hero-pink-wash);--hero-highlight:var(--app-primary-ink, #3d5998);--hero-accent:var(--app-brand-pink, #e88dae);--hero-secondary:var(--app-brand-blue, #8fabf5);--hero-glow:var(--app-brand-pink, #e88dae);position:relative;isolation:isolate;min-height:348px;height:348px;overflow:hidden;touch-action:pan-y;border:1px solid #a8bce466;border-radius:17px;background:radial-gradient(ellipse at 83% 43%,color-mix(in srgb,var(--hero-glow) 19%,transparent),transparent 55%),linear-gradient(112deg,var(--hero-start),var(--hero-end));color:var(--hero-ink);box-shadow:0 10px 28px #748db51a;outline:none}
.hero-spotlight:before{content:"";position:absolute;inset:0;z-index:-1;opacity:.27;background-image:linear-gradient(#ffffff13 1px,transparent 1px),linear-gradient(90deg,#ffffff13 1px,transparent 1px);background-size:30px 30px;mask-image:linear-gradient(90deg,transparent 25%,#000 100%)}
.hero-spotlight:after{content:"";position:absolute;z-index:-1;width:300px;height:300px;right:-30px;top:-158px;border-radius:50%;background:var(--hero-glow);opacity:.22;filter:blur(60px)}
.hero-text{position:relative;z-index:3;box-sizing:border-box;width:54%;padding:28px 0 58px 41px}
.hero-eyebrow{display:inline-flex;align-items:center;gap:7px;border:1px solid #ffffff2e;background:#ffffff66;color:var(--hero-ink);font-size:10px;line-height:24px;padding:0 10px;border-radius:30px;letter-spacing:.5px;white-space:nowrap}
.hero-eyebrow>span:first-child{color:var(--hero-highlight);font-size:12px}.eyebrow-divider{color:var(--hero-detail)}
.hero-copy-stage{position:relative;min-height:230px}.hero-copy{width:100%}.hero-copy h1{margin:17px 0 12px!important;padding:0!important;border:0!important;font-size:35px!important;line-height:1.36!important;letter-spacing:1.1px!important;font-weight:650!important;color:var(--hero-ink)!important}.hero-copy h1 span{color:var(--hero-highlight)}
.hero-copy p{min-height:47px;max-width:303px;margin:0;color:var(--hero-muted);font-size:12px;line-height:1.95;letter-spacing:.25px}
.hero-actions{display:flex;align-items:center;gap:14px;margin-top:16px;white-space:nowrap}
.hero-button{display:inline-flex;align-items:center;justify-content:center;gap:13px;border:1px solid #ffffffc9;background:var(--hero-button-bg);padding:8px 13px;border-radius:7px;font-size:11px;font-weight:650;color:var(--hero-button-ink);text-decoration:none;line-height:20px;transition:background .18s,transform .18s,box-shadow .18s;box-shadow:0 4px 11px #435c8616}
.hero-button:hover{background:var(--hero-button-hover);transform:translateY(-2px);box-shadow:0 6px 16px #435c8624}.hero-spotlight:focus-visible,.hero-button:focus-visible,.slide-controls button:focus-visible,.hero-arrow:focus-visible,.rotation-toggle:focus-visible{outline:2px solid var(--hero-highlight);outline-offset:4px}.hero-spotlight:focus-visible{outline-color:var(--app-primary-ink, #3d5998);outline-offset:4px}
.hero-note{color:var(--hero-muted);font-size:9px;letter-spacing:.3px}.hero-note span{margin:0 3px;color:var(--hero-detail)}
.hero-art{position:absolute;z-index:1;right:-8px;top:18px;bottom:0;width:47%;perspective:900px;pointer-events:none}
.art-orbit{position:absolute;border:1px solid #8fabf52b;border-radius:50%;transform:rotate(-25deg)}.orbit-one{width:430px;height:360px;top:-26px;left:1px}.orbit-two{width:530px;height:450px;top:-72px;left:-42px}
.art-spark{position:absolute;color:var(--hero-highlight);font-size:18px;font-weight:300}.spark-one{top:25px;left:24px}.spark-two{right:27px;top:230px;color:var(--hero-accent);font-size:22px}
.knowledge-window{position:absolute;left:32px;top:44px;width:349px;height:221px;border:1px solid #b7caef6b;border-radius:10px;overflow:hidden;background:var(--hero-panel,#25344f);box-shadow:0 22px 35px #263c5d47,0 0 0 5px #dce7ff12;transform:rotateY(-11deg) rotateX(4deg) rotateZ(-5deg);transform-origin:center}
.window-toolbar{display:flex;align-items:center;justify-content:space-between;height:26px;padding:0 10px;color:#c4d2ee;font-size:5px;letter-spacing:1px;background:var(--hero-panel-top,#3c5073);border-bottom:1px solid #9ab4df2b}.window-dots{display:flex;gap:3px}.window-dots i{width:4px;height:4px;border-radius:50%;background:#ff7262}.window-dots i:nth-child(2){background:#ffc700}.window-dots i:nth-child(3){background:#0acf83}.toolbar-more{font-size:15px;line-height:1}
.window-workspace{display:flex;height:195px}.window-sidebar{position:relative;flex-shrink:0;box-sizing:border-box;width:106px;padding:12px 6px 0;background:var(--hero-panel-side,#263650);border-right:1px solid #8fabf52b}.workspace-name{display:flex;align-items:center;gap:5px;color:#e7eeff;font-size:8px;font-weight:600;margin:0 3px 17px}.workspace-name img{display:block;width:16px;height:19px;object-fit:contain}.tiny-label{font-size:4.5px;color:#9aafd6;letter-spacing:.8px;margin-left:5px}.sidebar-item{display:flex;align-items:center;gap:5px;height:20px;border-radius:4px;margin-top:3px;padding:0 5px;color:#b5c5e2;font-size:6px}.sidebar-item i{font-size:8px;font-style:normal;width:9px;color:#afc5ee}.sidebar-item.selected{background:#8fabf52b;color:#e7eeff}.sidebar-item.selected i{color:#e8b1ca}.sidebar-bottom{position:absolute;left:12px;bottom:10px;font-size:4.5px;color:#a4b8da;display:flex;gap:4px;align-items:center}.sidebar-bottom>span{width:3px;height:3px;border-radius:50%;background:#0acf83}
.window-editor{position:relative;flex:1;min-width:0;background:var(--hero-panel-editor,#2d3e5c)}.editor-tabs{height:23px;display:flex;justify-content:space-between;align-items:center;padding:0 11px;color:#cbd8ef;font-size:6px;border-bottom:1px solid #8fabf529;background:#ffffff04}.editor-tabs i{font-size:8px;font-style:normal;color:#a6bce2}.editor-heading{padding:12px 15px 0}.editor-heading>span{color:#e8b1ca;font-size:4.4px;letter-spacing:1px}.editor-heading strong{display:block;margin-top:5px;font-size:14px;line-height:1.3;font-weight:500;letter-spacing:.3px;color:#f0f4ff}.editor-heading p{font-size:5.5px;color:#b2c3e1;line-height:1.5;margin:6px 0 0}.knowledge-graph{position:absolute;right:4px;bottom:9px;width:216px;height:106px;opacity:.9}.editor-status{position:absolute;bottom:0;height:16px;left:0;right:0;display:flex;justify-content:space-between;align-items:center;border-top:1px solid #8fabf526;padding:0 10px;color:#aec3e5;font-size:4.5px;background:var(--hero-panel-editor,#2d3e5c)}.editor-status span:first-child{display:flex;align-items:center;gap:3px}.editor-status i{width:3px;height:3px;border-radius:50%;background:var(--hero-accent)}
.design-preview{position:absolute;left:16px;right:14px;bottom:23px;height:88px;background:#e88dae1c;border:1px solid #e88dae2b;border-radius:5px;padding:7px;box-sizing:border-box}.design-board{position:relative;width:138px;height:72px;overflow:hidden;box-sizing:border-box;padding:7px 10px;background:#f9e5ee;transform:rotate(-3deg)}.design-board>span{display:block;font-size:4px;color:#956079}.design-board>strong{position:relative;z-index:2;display:block;margin-top:6px;line-height:1.3;color:#78435c;font-size:10px;font-weight:650}.design-board>i{position:absolute;right:9px;top:20px;width:37px;height:37px;border-radius:50%;background:var(--app-brand-pink, #e88dae)}.design-board>b{position:absolute;right:0;bottom:-15px;width:48px;height:48px;border-radius:50% 0 0 0;background:var(--app-brand-blue, #8fabf5);transform:rotate(25deg)}.design-swatches{position:absolute;right:12px;top:12px;display:grid;grid-template-columns:repeat(2,15px);gap:4px}.design-swatches i{width:15px;height:15px;border-radius:4px;background:var(--app-brand-pink, #e88dae)}.design-swatches i:nth-child(2){background:#f2bbcf}.design-swatches i:nth-child(3){background:var(--app-brand-blue, #8fabf5)}.design-swatches i:nth-child(4){background:#c2d2fa}.design-cursor{position:absolute;right:16px;bottom:5px;color:var(--app-brand-blue, #8fabf5);font-size:22px;line-height:1}.design-cursor>b{display:inline-block;position:relative;left:-6px;top:5px;font-weight:500;font-size:5px;padding:3px 4px;border-radius:2px;background:var(--app-brand-blue, #8fabf5);color:#15304b;vertical-align:bottom}
.command-preview{position:absolute;left:14px;right:13px;bottom:24px;border:1px solid #95a7e64a;border-radius:6px;overflow:hidden;background:#243650;box-shadow:0 5px 9px #0e102220}.command-search{display:flex;align-items:center;justify-content:space-between;height:23px;padding:0 8px;border-bottom:1px solid #7389bb29;font-size:6px;color:#d5ddf4}.command-search kbd{font-size:4px;border:1px solid #8296c83b;border-radius:2px;padding:1px 3px;color:#8d9ac4}.command-row{display:flex;align-items:center;gap:5px;height:21px;padding:0 7px;color:#a0acd0;font-size:5px}.command-row.selected{background:#48547c66;color:#e8edff}.command-row>i{display:grid;place-items:center;width:12px;height:12px;font-size:8px;font-style:normal;background:#8fabf544;border-radius:3px;color:#b9cdfa}.command-row.selected>i{background:#e88dae33;color:#f1bad0}.command-row small{display:block;color:#8190b2;font-size:4px;margin-top:2px}.command-row>b{margin-left:auto;font-size:4px;font-weight:400;color:#9ca7c9}
.floating-card{position:absolute;left:3px;bottom:53px;display:flex;align-items:center;gap:7px;box-sizing:border-box;width:281px;padding:13px 11px;border:1px solid #ffffffb8;border-radius:10px;background:linear-gradient(115deg,#fff4f9,#f1f5ff);color:#445c87;box-shadow:0 13px 24px #253d6240;transform:rotate(-5deg)}.floating-check{display:grid;place-items:center;flex-shrink:0;width:24px;height:24px;border-radius:50%;background:#e5edff;color:#3d5998}.floating-card strong{display:block;white-space:nowrap;color:#40577e;font-family:Inter,Arial,sans-serif;font-size:8.5px;font-weight:600;letter-spacing:-.2px}.floating-card>div>span{display:block;margin-top:4px;white-space:nowrap;font-size:6px;color:#7384a3}.floating-icons{display:flex;gap:4px;align-items:center;margin-left:auto;padding-left:4px}.floating-icons img{width:19px;height:19px;background:white;padding:3px;box-sizing:content-box;border:1px solid #dae4f7;border-radius:7px;box-shadow:0 2px 5px #49668b12}.floating-icons img:nth-child(2){transform:translateY(-5px)}
.floating-favicon{position:absolute;right:37px;top:4px;display:grid;place-items:center;width:43px;height:43px;background:linear-gradient(130deg,#8fabf540,#e88dae14);border:1px solid #c0d0f36b;border-radius:11px;box-shadow:0 6px 11px #3a568536;transform:rotate(12deg);backdrop-filter:blur(8px)}.floating-favicon img{width:26px;height:26px;object-fit:contain}
.hero-arrow{position:absolute;top:48%;z-index:6;display:grid;place-items:center;width:30px;height:39px;padding:0;border:1px solid #ffffff36;border-radius:8px;background:var(--hero-control-bg);color:var(--hero-ink);box-shadow:0 3px 10px #263c5d0f;cursor:pointer;opacity:0;transform:translateY(-50%);pointer-events:none;backdrop-filter:blur(10px);transition:opacity .2s,background .2s,box-shadow .2s}.hero-arrow-prev{left:7px}.hero-arrow-next{right:7px}.hero-arrow-prev>svg{transform:rotate(180deg)}.hero-spotlight:hover .hero-arrow,.hero-spotlight:focus-within .hero-arrow,.hero-arrow:focus-visible{opacity:1;pointer-events:auto}.hero-arrow:hover{background:#ffffff2e;box-shadow:0 4px 13px #263c5d1f}
.carousel-controls{position:absolute;bottom:13px;left:33px;z-index:5;display:flex;align-items:center;gap:9px;height:29px}.slide-controls{display:flex;gap:1px}.slide-controls button{display:grid;place-items:center;width:23px;height:28px;background:transparent;border:0;cursor:pointer;padding:0;border-radius:4px}.slide-controls button>span{width:5px;height:5px;border-radius:5px;background:color-mix(in srgb,var(--hero-ink) 24%,transparent);transition:width .2s,background .2s}.slide-controls button.active>span{width:18px;background:var(--hero-highlight);box-shadow:0 0 9px color-mix(in srgb,var(--hero-highlight) 25%,transparent)}.slide-controls button:hover>span{background:var(--hero-ink)}.controls-divider{height:10px;width:1px;background:color-mix(in srgb,var(--hero-ink) 20%,transparent)}.rotation-toggle{display:grid;place-items:center;width:26px;height:26px;padding:0;border:1px solid color-mix(in srgb,var(--hero-ink) 14%,transparent);border-radius:6px;background:var(--hero-control-bg);color:var(--hero-ink);cursor:pointer;transition:background .2s}.rotation-toggle:hover{background:#ffffff24}.slide-number{font-family:var(--app-mono,ui-monospace,monospace);font-size:9px;letter-spacing:.7px;color:var(--hero-ink)}.slide-number>span{color:var(--hero-detail);margin-left:2px}
.hero-bottom-label{position:absolute;right:26px;bottom:22px;display:flex;align-items:center;gap:6px;font-size:8px;color:var(--hero-muted);letter-spacing:.5px}.hero-bottom-label>span{width:4px;height:4px;background:var(--hero-accent);box-shadow:0 0 7px color-mix(in srgb,var(--hero-accent) 55%,transparent);border-radius:50%}
.hero-fade-enter-active{transition:opacity .24s ease,transform .24s ease}.hero-fade-leave-active{transition:opacity .16s ease,transform .16s ease}.hero-fade-enter-from{opacity:0;transform:translateY(5px)}.hero-fade-leave-to{opacity:0;transform:translateY(-4px)}
.hero-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.dark .hero-spotlight{--hero-blue-wash:#202e49;--hero-pink-wash:#3b2b3b;--hero-blue-fade:#2d3e60;--hero-ink:#f2f5ff;--hero-muted:#c3cde1;--hero-detail:#a3b3cf;--hero-button-bg:#dce6fd;--hero-button-ink:#304b81;--hero-button-hover:#f3d9e5;--hero-control-bg:#ffffff12;border-color:#8fabf53b}.dark .hero-eyebrow{background:#ffffff09}.dark .hero-spotlight:after{opacity:.16}
@media(min-width:1500px){.hero-text{padding-left:43px}.hero-copy h1{font-size:37px!important}.hero-art{right:14px}.carousel-controls{left:35px}}
@media(max-width:1100px) and (min-width:769px){.hero-text{width:57%;padding-left:40px}.hero-copy h1{font-size:31px!important}.hero-copy p{max-width:278px;font-size:11px;min-height:44px}.hero-art{width:46%;right:-19px;transform:scale(.92);transform-origin:right center}.hero-note{display:none}.hero-bottom-label{font-size:7px}}
@media(max-width:768px){.hero-text{padding-left:40px;width:54%}.hero-art{right:0;width:47%;transform:scale(.94);transform-origin:right center}.hero-note{display:none}.hero-copy h1{font-size:31px!important}.hero-copy p{font-size:11px;min-height:44px}.hero-bottom-label{font-size:7px}.hero-copy-stage{min-height:230px}}
@media(max-width:600px){.hero-spotlight{min-height:352px;height:352px}.hero-text{padding:27px 44px 65px;width:100%}.hero-eyebrow{font-size:9px}.hero-copy h1{font-size:clamp(27px,7vw,34px)!important;letter-spacing:.8px!important;margin:19px 0 13px!important}.hero-copy p{max-width:310px;font-size:11px;min-height:46px}.hero-copy-stage{min-height:235px}.hero-art{display:none}.hero-actions{margin-top:18px}.hero-note{display:inline;font-size:8px}.hero-spotlight:before{opacity:.22;mask-image:linear-gradient(90deg,transparent,#000)}.hero-spotlight:after{right:-130px;top:110px;opacity:.3}.hero-bottom-label{right:22px;bottom:24px;font-size:7px}.carousel-controls{left:36px;bottom:14px}.hero-arrow{width:28px;height:36px;top:49%}.hero-arrow-prev{left:6px}.hero-arrow-next{right:6px}}
@media(max-width:420px){.hero-note{display:none}.hero-bottom-label{font-size:6px;letter-spacing:0;right:17px}.slide-number{font-size:8px}.carousel-controls{gap:7px;left:34px}.hero-text{padding-right:40px}.hero-copy h1{font-size:clamp(23px,6.6vw,28px)!important;letter-spacing:.4px!important;margin-bottom:12px!important}.hero-copy p{min-height:57px;font-size:10.5px;line-height:1.8}.hero-actions{margin-top:13px}}
@media(hover:none),(pointer:coarse){.hero-arrow{opacity:1;pointer-events:auto}.slide-controls button{min-width:25px;min-height:34px}.rotation-toggle{width:32px;height:32px}.hero-arrow{min-height:40px}.hero-spotlight:active .hero-arrow{opacity:1}}
@media(prefers-reduced-motion:reduce){.hero-button,.slide-controls button>span,.hero-arrow,.rotation-toggle,.hero-fade-enter-active,.hero-fade-leave-active{transition:none}.hero-fade-enter-from,.hero-fade-leave-to{transform:none}.hero-button:hover{transform:none}}
</style>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vitepress'

const route = useRoute()
const progress = ref(0)
const visible = ref(false)
const launching = ref(false)
const circumference = 2 * Math.PI * 45
const offset = computed(() => circumference * (1 - progress.value / 100))
let frame = 0
let launchTimer: ReturnType<typeof setTimeout> | undefined
let resizeObserver: ResizeObserver | undefined

function measure() {
  const distance = document.documentElement.scrollHeight - window.innerHeight
  progress.value = distance > 0 ? Math.round(Math.min(100, Math.max(0, window.scrollY / distance * 100))) : 0
  visible.value = window.scrollY > 300
}
function scheduleMeasure() {
  if (frame) return
  frame = window.requestAnimationFrame(() => { frame = 0; measure() })
}
function returnToTop() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  launching.value = !reduceMotion
  clearTimeout(launchTimer)
  launchTimer = setTimeout(() => { launching.value = false }, 750)
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
}
onMounted(() => {
  window.addEventListener('scroll', scheduleMeasure, { passive: true })
  window.addEventListener('resize', scheduleMeasure, { passive: true })
  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(scheduleMeasure)
    resizeObserver.observe(document.body)
  }
  measure()
})
watch(() => route.path, () => { if (typeof window !== 'undefined') scheduleMeasure() }, { flush: 'post' })
onBeforeUnmount(() => {
  window.removeEventListener('scroll', scheduleMeasure)
  window.removeEventListener('resize', scheduleMeasure)
  window.cancelAnimationFrame(frame)
  clearTimeout(launchTimer)
  resizeObserver?.disconnect()
})
</script>

<template>
  <Transition name="return-top">
    <button v-if="visible" type="button" class="scroll-top" :class="{ launching }" aria-label="返回顶部" @click="returnToTop">
      <span class="progress-glow" aria-hidden="true"></span>
      <span class="progress-particles" aria-hidden="true"><i v-for="n in 8" :key="n" :style="{ '--particle-index': n }"></i></span>
      <svg class="progress-ring" viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <linearGradient id="apphub-scroll-gradient" x1="0%" y1="0%" x2="100%" y2="100%"><stop stop-color="var(--top-blue)" /><stop offset=".5" stop-color="var(--top-blend)" /><stop offset="1" stop-color="var(--top-pink)" /></linearGradient>
          <filter id="apphub-scroll-soft-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <circle class="ring-track" cx="50" cy="50" r="45" />
        <circle class="ring-value" cx="50" cy="50" r="45" :stroke-dasharray="circumference" :stroke-dashoffset="offset" />
        <circle class="ring-inner" cx="50" cy="50" r="35" />
        <circle class="ring-decoration" cx="50" cy="50" r="35" stroke-dasharray="4 24" />
      </svg>
      <svg class="top-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4m-6 6 6-6 6 6" /></svg>
      <span class="progress-label" aria-hidden="true">{{ progress }}%</span>
      <span class="top-tooltip" aria-hidden="true">返回顶部</span>
      <span class="orbit-symbol symbol-one" aria-hidden="true"><span>⭐</span></span>
      <span class="orbit-symbol symbol-two" aria-hidden="true"><span>💖</span></span>
      <span class="orbit-symbol symbol-three" aria-hidden="true"><span>✨</span></span>
      <span class="orbit-symbol symbol-four" aria-hidden="true"><span>🚀</span></span>
      <span v-for="n in 6" :key="n" class="mini-star" :class="'star-' + n" aria-hidden="true"><span>{{ n % 2 ? '✦' : '✧' }}</span></span>
    </button>
  </Transition>
</template>

<style scoped>
.scroll-top { --top-blue: var(--app-brand-blue,#8fabf5); --top-pink: var(--app-brand-pink,#e88dae); --top-blend: color-mix(in srgb,var(--top-blue) 50%,var(--top-pink)); --top-face: #fff; position: fixed; right: 32px; bottom: max(34px,env(safe-area-inset-bottom)); z-index: 45; isolation: isolate; display: grid; place-items: center; width: 70px; height: 70px; padding: 0; overflow: visible; border: 2px solid #ffffffcc; border-radius: 50%; background: linear-gradient(135deg,#fff,#f8f9ff); box-shadow: 0 4px 20px #8fabf540,0 0 30px #8fabf51f,inset 0 2px 10px #ffffffcc,inset 0 -2px 5px #8fabf51a; color: var(--top-blue); cursor: pointer; -webkit-tap-highlight-color: transparent; transition: box-shadow .4s,border-color .4s; }
.scroll-top:is(:hover,:focus-visible) { border-color: #fffffff2; box-shadow: 0 8px 30px #8fabf566,0 0 20px #e88dae59,inset 0 2px 10px #ffffffe6,inset 0 -2px 5px #8fabf526; }
.scroll-top:focus-visible { outline: 2px solid var(--top-blue); outline-offset: 7px; }
.progress-glow { position: absolute; z-index: -1; inset: -14px; border-radius: 50%; background: radial-gradient(circle,#bc9cd28c 0%,#8fabf580 35%,transparent 72%); opacity: .5; filter: blur(10px); pointer-events: none; transition: background .4s,opacity .4s; }
.scroll-top:is(:hover,:focus-visible) .progress-glow { background: radial-gradient(circle,#e88dae99 0%,#8fabf599 35%,transparent 70%); opacity: .6; animation: halo-breathe 4s ease-in-out infinite alternate; }
.progress-ring { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 0 5px #8fabf566); pointer-events: none; }
.ring-track { fill: none; stroke: #8fabf526; stroke-width: 6; filter: blur(.5px); }
.ring-value { fill: none; stroke: url(#apphub-scroll-gradient); stroke-width: 6; stroke-linecap: round; transform: rotate(-90deg); transform-origin: center; transition: stroke-dashoffset .18s linear; filter: url(#apphub-scroll-soft-glow); }
.scroll-top:is(:hover,:focus-visible) .ring-value { animation: ring-shimmer 2s ease-in-out infinite alternate; }
.ring-inner { fill: var(--top-face); fill-opacity: .94; filter: drop-shadow(0 0 2px #ffffff80); }
.ring-decoration { fill: none; stroke: #bc9cd22b; stroke-width: 1; transform-origin: center; }
.scroll-top:is(:hover,:focus-visible) .ring-decoration { animation: ring-turn 15s linear infinite; }
.top-arrow { position: relative; width: 26px; height: 26px; filter: drop-shadow(0 1px 2px #8fabf51f); transition: color .3s,transform .3s; pointer-events: none; }
.scroll-top:is(:hover,:focus-visible) .top-arrow { color: var(--top-pink); transform: rotate(-5deg); }
.progress-label,.top-tooltip { position: absolute; z-index: 3; left: 50%; border-radius: 12px; background: var(--top-face); box-shadow: 0 2px 10px #8fabf533; font-size: 12px; font-weight: 600; line-height: 1.5; white-space: nowrap; color: var(--app-primary-ink,#3d5998); opacity: 0; pointer-events: none; transition: opacity .3s,transform .3s; }
.progress-label { bottom: -26px; padding: 2px 9px; transform: translate(-50%,0); }
.top-tooltip { top: -41px; padding: 6px 11px; transform: translate(-50%,6px); }
.scroll-top:is(:hover,:focus-visible) .progress-label { opacity: 1; transform: translate(-50%,-3px); }
.scroll-top:is(:hover,:focus-visible) .top-tooltip { opacity: 1; transform: translate(-50%,0); }
.orbit-symbol,.mini-star { position: absolute; z-index: 2; display: block; opacity: 0; line-height: 1; pointer-events: none; transform: scale(.25) rotate(-18deg); transition: opacity .3s,transform .4s cubic-bezier(.175,.885,.32,1.275); }
.orbit-symbol { font-family: 'Apple Color Emoji','Segoe UI Emoji',sans-serif; font-size: 24px; filter: drop-shadow(0 1px 3px #0003); }
.orbit-symbol > span,.mini-star > span { display: block; }
.symbol-one { left: -14px; top: -15px; }
.symbol-two { right: -21px; top: -1px; }
.symbol-three { left: -15px; bottom: -9px; }
.symbol-four { right: -17px; bottom: -15px; }
.mini-star { font-size: 14px; color: var(--top-blue); filter: drop-shadow(0 0 3px #8fabf566); }
.star-1 { left: 45%; top: -20px; } .star-2 { right: -21px; top: 44%; } .star-3 { left: -24px; top: 7px; }
.star-4 { left: -22px; top: 40%; } .star-5 { left: 8px; top: -14px; color: var(--top-pink); } .star-6 { right: 8px; bottom: -16px; color: var(--top-pink); }
.scroll-top:is(:hover,:focus-visible) :is(.orbit-symbol,.mini-star) { opacity: 1; transform: scale(1) rotate(0); }
.scroll-top:is(:hover,:focus-visible) .symbol-one > span { animation: star-dance 1.5s ease-in-out infinite alternate; }
.scroll-top:is(:hover,:focus-visible) .symbol-two > span { animation: heart-beat 1s ease-in-out infinite; }
.scroll-top:is(:hover,:focus-visible) .symbol-three > span { animation: sparkle-flash 2s ease-in-out infinite; }
.scroll-top:is(:hover,:focus-visible) .symbol-four > span { animation: rocket-wiggle 1.2s ease-in-out infinite; }
.scroll-top:is(:hover,:focus-visible) .mini-star > span { animation: star-twinkle 2.5s ease-in-out infinite alternate; }
.star-2 > span,.star-5 > span { animation-delay: -.8s !important; } .star-3 > span,.star-6 > span { animation-delay: -1.6s !important; }
.progress-particles { position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none; }
.progress-particles > i { --particle-angle: calc(var(--particle-index) * 45deg); position: absolute; top: calc(50% - 2px); left: calc(50% - 2px); width: 4px; height: 4px; border-radius: 50%; background: var(--top-blue); opacity: 0; transform: rotate(var(--particle-angle)) translateY(-26px); }
.progress-particles > i:nth-child(even) { background: var(--top-pink); }
.scroll-top:is(:hover,:focus-visible) .progress-particles > i { animation: particle-drift 2.6s ease-out infinite; animation-delay: calc(var(--particle-index) * -.325s); }
.launching .top-arrow { animation: arrow-launch .65s ease-in both; }
.return-top-enter-active,.return-top-leave-active { transition: opacity .3s,transform .3s; }
.return-top-enter-from,.return-top-leave-to { opacity: 0; transform: translateY(18px) scale(.75); }
.dark .scroll-top { --top-face: #292b45; --top-blue: color-mix(in srgb,var(--app-brand-blue,#8fabf5) 75%,#fff); --top-pink: color-mix(in srgb,var(--app-brand-pink,#e88dae) 75%,#fff); border-color: #abc0f838; background: linear-gradient(135deg,#30324e,#24263f); box-shadow: 0 4px 22px #8fabf52e,0 0 32px #bc9cd224,inset 0 2px 10px #ffffff0a,inset 0 -2px 5px #8fabf51a; }
.dark .scroll-top:is(:hover,:focus-visible) { border-color: #abc0f870; box-shadow: 0 8px 30px #8fabf54d,0 0 24px #e88dae40,inset 0 2px 10px #ffffff12; }
@keyframes halo-breathe { from { transform: scale(1); filter: blur(8px); opacity: .4; } to { transform: scale(1.12); filter: blur(11px); opacity: .65; } }
@keyframes ring-shimmer { from { filter: drop-shadow(0 0 3px #8fabf566) url(#apphub-scroll-soft-glow); } to { filter: drop-shadow(0 0 7px #e88dae99) url(#apphub-scroll-soft-glow); } }
@keyframes ring-turn { to { transform: rotate(360deg); } }
@keyframes heart-beat { 0%,40%,100% { transform: scale(1); } 14% { transform: scale(1.3); } 26% { transform: scale(1.04); } 32% { transform: scale(1.21); } }
@keyframes star-dance { from { transform: translateY(1px) rotate(-12deg) scale(.95); } to { transform: translateY(-3px) rotate(9deg) scale(1.2); } }
@keyframes sparkle-flash { 0%,100% { opacity: .55; transform: scale(.85) rotate(-12deg); } 50% { opacity: 1; transform: scale(1.12) rotate(10deg); } }
@keyframes rocket-wiggle { 0%,100% { transform: translate(0,0) rotate(15deg); } 50% { transform: translate(2px,-4px) rotate(27deg); } }
@keyframes star-twinkle { from { opacity: .25; transform: scale(.6) rotate(0); } to { opacity: .9; transform: scale(1.15) rotate(45deg); } }
@keyframes particle-drift { 0% { opacity: 0; transform: rotate(var(--particle-angle)) translateY(-26px) scale(.3); } 20% { opacity: .65; } 100% { opacity: 0; transform: rotate(calc(var(--particle-angle) + 18deg)) translateY(-54px) scale(.15); } }
@keyframes arrow-launch { 40% { transform: translateY(3px); } 100% { transform: translateY(-20px); opacity: 0; } }
@media(max-width:600px) { .scroll-top { right: 26px; bottom: max(30px,env(safe-area-inset-bottom)); width: 56px; height: 56px; } .top-arrow { width: 23px; height: 23px; } .orbit-symbol { font-size: 20px; } .symbol-two { right: -19px; } .symbol-four { right: -15px; } .top-tooltip { font-size: 11px; top: -37px; } }
@media(hover:none) {
  .progress-label { opacity: 1; transform: translate(-50%,0); font-size: 10px; padding: 1px 6px; bottom: -17px; }
  .scroll-top:not(:focus-visible) :is(.orbit-symbol,.mini-star,.top-tooltip) { visibility: hidden; }
  .scroll-top:not(:focus-visible) :is(.orbit-symbol > span,.mini-star > span,.progress-particles > i,.progress-glow,.ring-value,.ring-decoration) { animation: none; }
  .scroll-top:not(:focus-visible) .progress-particles > i { opacity: 0; }
}
@media(prefers-reduced-motion:reduce) { .scroll-top,.scroll-top * { animation: none !important; transition: none !important; } .return-top-enter-active,.return-top-leave-active { transition: none; } .return-top-enter-from,.return-top-leave-to { transform: none; } }
</style>

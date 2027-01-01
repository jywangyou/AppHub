<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import Icon from './Icon.vue'

interface SoftSelectOption {
  value: string
  label: string
  icon?: string
  hint?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<{
  modelValue: string
  options: Array<string | SoftSelectOption>
  label: string
  leadingIcon?: string
  align?: 'start' | 'end'
  variant?: 'soft' | 'quiet'
  disabled?: boolean
}>(), { leadingIcon: '', align: 'start', variant: 'soft', disabled: false })
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const uniqueId = useId()
const triggerId = 'soft-select-trigger-' + uniqueId
const listboxId = 'soft-select-list-' + uniqueId
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const listbox = ref<HTMLElement | null>(null)
const open = ref(false)
const activeIndex = ref(-1)
const opensUp = ref(false)
const menuMaxHeight = ref(300)
let typeahead = ''
let typeaheadTimer: number | undefined

const options = computed<SoftSelectOption[]>(() => props.options.map(option => typeof option === 'string' ? { value: option, label: option } : option))
const selected = computed(() => options.value.find(option => option.value === props.modelValue))
const selectedLabel = computed(() => selected.value?.label || props.modelValue || props.label)
const enabledIndexes = computed(() => options.value.flatMap((option, index) => option.disabled ? [] : [index]))
const activeId = computed(() => open.value && activeIndex.value >= 0 ? listboxId + '-option-' + activeIndex.value : undefined)

function updatePlacement() {
  if (!trigger.value) return
  const rect = trigger.value.getBoundingClientRect()
  const below = window.innerHeight - rect.bottom
  const desired = Math.min(options.value.length * 40 + 54, 330)
  opensUp.value = below < desired && rect.top > below
  menuMaxHeight.value = Math.max(72, Math.min(276, (opensUp.value ? rect.top : below) - 60))
}
function clearTypeahead() {
  typeahead = ''
  if (typeaheadTimer !== undefined) {
    window.clearTimeout(typeaheadTimer)
    typeaheadTimer = undefined
  }
}
async function revealActive() {
  await nextTick()
  if (open.value) listbox.value?.querySelector<HTMLElement>('[id="' + activeId.value + '"]')?.scrollIntoView({ block: 'nearest' })
}
async function openMenu(edge?: 'first' | 'last') {
  if (props.disabled || !enabledIndexes.value.length) return
  updatePlacement()
  const currentIndex = options.value.findIndex(option => option.value === props.modelValue && !option.disabled)
  activeIndex.value = edge === 'first' ? enabledIndexes.value[0]
    : edge === 'last' ? enabledIndexes.value[enabledIndexes.value.length - 1]
      : currentIndex >= 0 ? currentIndex : enabledIndexes.value[0]
  open.value = true
  await nextTick()
  if (!open.value) return
  listbox.value?.focus({ preventScroll: true })
  void revealActive()
}
function closeMenu(restoreFocus = false) {
  open.value = false
  clearTypeahead()
  if (restoreFocus) trigger.value?.focus({ preventScroll: true })
}
function toggleMenu() { if (open.value) closeMenu(); else void openMenu() }
function choose(index: number) {
  const option = options.value[index]
  if (!option || option.disabled) return
  emit('update:modelValue', option.value)
  closeMenu(true)
}
function moveActive(direction: number) {
  const indexes = enabledIndexes.value
  if (!indexes.length) return
  const current = indexes.indexOf(activeIndex.value)
  activeIndex.value = indexes[(current + direction + indexes.length) % indexes.length]
  void revealActive()
}
function handleTypeahead(character: string) {
  if (typeaheadTimer !== undefined) window.clearTimeout(typeaheadTimer)
  typeahead += character.toLocaleLowerCase()
  typeaheadTimer = window.setTimeout(clearTypeahead, 650)
  const match = options.value.findIndex(option => !option.disabled && option.label.toLocaleLowerCase().startsWith(typeahead))
  if (match >= 0) { activeIndex.value = match; void revealActive() }
}
function onKeydown(event: KeyboardEvent) {
  if (props.disabled || event.isComposing || event.keyCode === 229) return
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (!open.value) void openMenu()
    else moveActive(event.key === 'ArrowDown' ? 1 : -1)
  } else if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault()
    const edge = event.key === 'Home' ? 'first' : 'last'
    if (!open.value) void openMenu(edge)
    else { activeIndex.value = edge === 'first' ? enabledIndexes.value[0] ?? -1 : enabledIndexes.value[enabledIndexes.value.length - 1] ?? -1; void revealActive() }
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    if (open.value) choose(activeIndex.value)
    else void openMenu()
  } else if (event.key === 'Escape' && open.value) {
    event.preventDefault()
    event.stopPropagation()
    closeMenu(true)
  } else if (event.key === 'Tab' && open.value) {
    // Return to the trigger before the browser advances focus in either direction.
    closeMenu(true)
  } else if (open.value && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault()
    handleTypeahead(event.key)
  }
}
function onOutside(event: PointerEvent) {
  if (open.value && root.value && !root.value.contains(event.target as Node)) closeMenu()
}
async function onFocusOut() {
  await nextTick()
  if (open.value && root.value && !root.value.contains(document.activeElement)) closeMenu()
}
watch(() => props.modelValue, () => {
  if (open.value) activeIndex.value = options.value.findIndex(option => option.value === props.modelValue && !option.disabled)
})
watch(options, () => { if (open.value && !enabledIndexes.value.includes(activeIndex.value)) activeIndex.value = enabledIndexes.value[0] ?? -1 })
watch(() => props.disabled, disabled => { if (disabled) closeMenu() })
onMounted(() => {
  document.addEventListener('pointerdown', onOutside)
  window.addEventListener('resize', updatePlacement)
})
onBeforeUnmount(() => {
  if (typeof window === 'undefined') return
  clearTypeahead()
  document.removeEventListener('pointerdown', onOutside)
  window.removeEventListener('resize', updatePlacement)
})
</script>

<template>
  <div ref="root" class="soft-select" :class="[variant, { 'is-open': open, 'opens-up': opensUp, 'align-end': align === 'end' }]" @keydown="onKeydown" @focusout="onFocusOut">
    <button :id="triggerId" ref="trigger" type="button" class="select-trigger" :disabled="disabled" :aria-label="label + '，当前：' + selectedLabel" aria-haspopup="listbox" :aria-expanded="open" :aria-controls="open ? listboxId : undefined" @click="toggleMenu">
      <Icon v-if="leadingIcon" :name="leadingIcon" :size="14" class="trigger-icon" />
      <span class="selected-label">{{ selectedLabel }}</span>
      <Icon name="chevron-down" :size="13" class="trigger-chevron" />
    </button>
    <Transition name="soft-menu">
      <div v-if="open" class="select-popover" :style="{ '--select-max-height': menuMaxHeight + 'px' }">
        <div class="select-caption"><span>{{ label }}</span><span class="caption-dot"></span></div>
        <ul :id="listboxId" ref="listbox" class="select-list" role="listbox" :aria-labelledby="triggerId" :aria-activedescendant="activeId" tabindex="-1">
          <li v-for="(option, index) in options" :id="listboxId + '-option-' + index" :key="option.value" class="select-option" :class="{ 'is-selected': option.value === modelValue, 'is-active': activeIndex === index, 'is-disabled': option.disabled }" role="option" :aria-selected="option.value === modelValue" :aria-disabled="option.disabled || undefined" @pointerdown.prevent @mouseenter="!option.disabled && (activeIndex = index)" @click="choose(index)">
            <span v-if="option.icon" class="option-icon"><Icon :name="option.icon" :size="15" /></span>
            <span v-else class="option-dot"></span>
            <span class="option-label">{{ option.label }}</span>
            <span v-if="option.hint" class="option-hint">{{ option.hint }}</span>
            <span class="option-check"><Icon v-if="option.value === modelValue" name="check" :size="13" /></span>
          </li>
        </ul>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.soft-select { --select-accent: var(--app-primary, #8fabf5); --select-ink: var(--app-primary-ink, #4b65a1); position: relative; display: inline-block; flex-shrink: 0; font-family: inherit; }
.select-trigger { display: inline-flex; min-height: 35px; align-items: center; justify-content: center; gap: 8px; padding: 7px 11px; border: 1px solid color-mix(in srgb, var(--select-accent) 13%, var(--app-line, #ece7f5)); border-radius: 10px; background: color-mix(in srgb, var(--select-accent) 6%, var(--app-surface, #fff)); color: var(--app-text, #302b3e); font-family: inherit; font-size: 11px; font-weight: 550; line-height: 1.6; cursor: pointer; transition: border-color .2s, background .2s, box-shadow .2s; }
.trigger-icon { color: var(--select-ink); }
.selected-label { overflow: hidden; max-width: 135px; white-space: nowrap; text-overflow: ellipsis; }
.trigger-chevron { flex-shrink: 0; margin-left: 2px; color: var(--select-ink); opacity: .65; transition: transform .2s; }
.select-trigger:hover, .is-open .select-trigger { border-color: color-mix(in srgb, var(--select-accent) 35%, var(--app-line, #ece7f5)); background: color-mix(in srgb, var(--select-accent) 9%, var(--app-surface, #fff)); }
.is-open .select-trigger { box-shadow: 0 0 0 3px color-mix(in srgb, var(--select-accent) 8%, transparent); }
.is-open .trigger-chevron { transform: rotate(180deg); }
.select-trigger:focus-visible { outline: 2px solid var(--select-accent); outline-offset: 3px; }
.select-trigger:disabled { cursor: default; opacity: .45; }
.quiet .select-trigger { min-height: 32px; padding: 5px 9px; border-color: transparent; background: transparent; color: var(--app-muted, #8b8198); font-size: 11px; font-weight: 450; }
.quiet .select-trigger:hover, .quiet.is-open .select-trigger { border-color: var(--app-line, #ece7f5); background: var(--app-surface, #fff); }
.select-popover { position: absolute; top: calc(100% + 8px); left: 0; z-index: 35; min-width: max(208px, 100%); max-width: min(290px, calc(100vw - 40px)); overflow: hidden; padding: 7px; border: 1px solid color-mix(in srgb, var(--select-accent) 12%, var(--app-line, #ece7f5)); border-radius: 15px; background: var(--app-surface, #fff); box-shadow: 0 15px 45px color-mix(in srgb, var(--select-accent) 13%, transparent), 0 3px 12px #25184307; transform-origin: top left; }
.align-end .select-popover { right: 0; left: auto; transform-origin: top right; }
.opens-up .select-popover { top: auto; bottom: calc(100% + 8px); transform-origin: bottom left; }
.opens-up.align-end .select-popover { transform-origin: bottom right; }
.select-caption { display: flex; align-items: center; justify-content: space-between; padding: 8px 9px 11px; color: var(--app-faint, #aaa1b4); font-size: 9px; letter-spacing: .6px; }
.caption-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--select-accent); opacity: .5; }
.select-list { max-height: var(--select-max-height, 300px); overflow-y: auto; overscroll-behavior: contain; margin: 0; padding: 0; list-style: none; outline: none; scrollbar-width: thin; scrollbar-color: color-mix(in srgb, var(--select-accent) 22%, transparent) transparent; }
.select-option { display: flex; align-items: center; gap: 9px; min-height: 40px; padding: 7px 9px; border: 1px solid transparent; border-radius: 9px; color: var(--app-muted, #84798f); font-size: 11px; line-height: 1.6; cursor: pointer; transition: background .15s, color .15s; }
.select-option.is-active { background: color-mix(in srgb, var(--select-accent) 6%, var(--app-surface, #fff)); color: var(--app-text, #302b3e); }
.select-option.is-selected { background: color-mix(in srgb, var(--select-accent) 9%, var(--app-surface, #fff)); color: var(--select-ink); }
.select-option.is-selected.is-active { border-color: color-mix(in srgb, var(--select-accent) 16%, transparent); }
.select-option.is-disabled { cursor: default; opacity: .4; }
.option-icon { display: grid; width: 26px; height: 26px; flex-shrink: 0; place-items: center; border-radius: 7px; background: color-mix(in srgb, var(--select-accent) 8%, var(--app-surface, #fff)); color: var(--select-ink); }
.select-option:nth-child(4n + 2) .option-icon { background: color-mix(in srgb, var(--app-blue, #619cff) 12%, var(--app-surface, #fff)); color: var(--app-blue, #619cff); }
.select-option:nth-child(4n + 3) .option-icon { background: color-mix(in srgb, var(--app-coral, #ff907f) 13%, var(--app-surface, #fff)); color: var(--app-coral, #e88977); }
.select-option:nth-child(4n + 4) .option-icon { background: color-mix(in srgb, var(--app-lime, #a9c865) 14%, var(--app-surface, #fff)); color: var(--app-lime, #8eaa4c); }
.option-dot { width: 5px; height: 5px; flex-shrink: 0; margin: 0 6px 0 2px; border-radius: 50%; background: currentColor; opacity: .45; }
.option-label { flex: 1; white-space: nowrap; }
.option-hint { margin-left: 10px; color: var(--app-faint, #b4a9bd); font-family: var(--app-mono, monospace); font-size: 9px; white-space: nowrap; }
.option-check { display: grid; width: 15px; height: 15px; flex-shrink: 0; place-items: center; margin-left: 3px; border-radius: 5px; color: var(--select-ink); }
.soft-menu-enter-active, .soft-menu-leave-active { transition: opacity .15s, transform .15s; }
.soft-menu-enter-from, .soft-menu-leave-to { opacity: 0; transform: translateY(-4px) scale(.98); }
.opens-up .soft-menu-enter-from, .opens-up .soft-menu-leave-to { transform: translateY(4px) scale(.98); }
@media (max-width: 480px) { .select-trigger { min-height: 33px; gap: 6px; padding-right: 9px; padding-left: 9px; font-size: 10px; } .selected-label { max-width: 110px; } .quiet .select-trigger { font-size: 10px; } .select-popover { min-width: 195px; } }
@media (prefers-reduced-motion: reduce) { .soft-menu-enter-active, .soft-menu-leave-active, .trigger-chevron, .select-trigger { transition: none; } }
</style>

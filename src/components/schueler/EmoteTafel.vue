<script setup lang="ts">
/* Die Emotes der Kinder schweben links und rechts am Rand der Tafel hinauf. Während der Frage und bei der Erklärung ruht alles. */
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { quizEmotesHolen } from '../../api'
import { einreihen, SCHWEBE_DAUER, type Schweber } from '../../emotes/reihe'
import { emoteTeile } from '../../emotes/teile'
import { EMOTE_DAUER, istEmote, maleEmote, type Teile } from '../../emotes/zeichnen'

const props = defineProps<{ quizId: string; aktiv: boolean }>()
const an = defineModel<boolean>('an', { required: true })

const HOLEN_MS = 1000
const SEITE = 320
const schweber = ref<Schweber[]>([])
const huellen = new Map<number, HTMLElement>()
let teile: Teile | null = null
let nach: number | null = null
let timer: ReturnType<typeof setInterval> | null = null
let laeuft = false
let bild = 0
const uhr = () => performance.now() / 1000

async function holen() {
  if (laeuft || !props.aktiv) return
  laeuft = true
  const quiz = props.quizId
  try {
    const neu = await quizEmotesHolen(quiz, nach)
    if (quiz !== props.quizId) return
    nach = neu.neuste
    an.value = neu.an
    if (!props.aktiv || !neu.an) return
    const gueltig = neu.liste.flatMap((m) => (istEmote(m.emote) ? [{ id: m.id, emote: m.emote, name: m.name }] : []))
    if (!gueltig.length) return
    teile ??= await emoteTeile()
    schweber.value = einreihen(schweber.value, gueltig, uhr())
    if (!bild) bild = requestAnimationFrame(lauf)
  } catch {
    /* Beim nächsten Mal wieder versuchen: Emotes dürfen das Quiz nie stören */
  } finally {
    laeuft = false
  }
}

function lauf() {
  bild = 0
  const jetzt = uhr()
  if (schweber.value.some((s) => jetzt - s.start >= SCHWEBE_DAUER)) schweber.value = schweber.value.filter((s) => jetzt - s.start < SCHWEBE_DAUER)
  for (const s of schweber.value) {
    const el = huellen.get(s.id)
    const c = el?.querySelector('canvas')?.getContext('2d')
    if (!el || !c || !teile) continue
    const t = jetzt - s.start
    if (t < 0) { el.style.opacity = '0'; continue }
    /* Schnell hoch, dann ruhig weiter; oben löst es sich auf */
    const hoch = 22 * (1 - Math.exp(-t * 4)) + 52 * (t / SCHWEBE_DAUER)
    const sprung = s.anzahl > 1 ? 0.22 * Math.exp(-(jetzt - s.zuletzt) * 6) : 0
    const gross = 1 + 0.12 * Math.min(5, s.anzahl - 1) + sprung
    el.style.opacity = String(Math.min(1, Math.max(0, (SCHWEBE_DAUER - t) / 0.6)))
    el.style.transform = `translate(${Math.sin(t * 1.7 + s.id) * 0.5}vw, ${-hoch}vh) scale(${gross})`
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.clearRect(0, 0, SEITE, SEITE)
    c.scale(SEITE / 400, SEITE / 400)
    maleEmote(c, s.emote, Math.min(0.3 + t * 0.8, EMOTE_DAUER - 0.3), teile)
  }
  if (schweber.value.length) bild = requestAnimationFrame(lauf)
}
const merken = (id: number, el: unknown) => { if (el instanceof HTMLElement) huellen.set(id, el); else huellen.delete(id) }

/* Beginnt eine Frage (oder die Erklärung), verschwindet alles sofort */
const leeren = () => { schweber.value = [] }
watch(() => props.aktiv, (ja) => { if (ja) { nach = null; void holen() } else leeren() })
watch(() => props.quizId, () => { nach = null; leeren(); void nextTick(holen) })
watch(an, (ja) => { if (!ja) leeren() })
onMounted(() => { emoteTeile().catch(() => undefined); void holen(); timer = setInterval(holen, HOLEN_MS) })
onBeforeUnmount(() => { if (timer) clearInterval(timer); cancelAnimationFrame(bild) })
</script>

<template>
  <div class="et" aria-hidden="true">
    <div v-for="s in schweber" :key="s.id" :ref="(el) => merken(s.id, el)" class="et__eins" :class="s.seite ? 'et__eins--rechts' : 'et__eins--links'" style="opacity: 0">
      <canvas :width="SEITE" :height="SEITE" />
      <span v-if="s.anzahl > 1" class="et__mal">×{{ s.anzahl }}</span>
      <span v-else class="et__name">{{ s.name }}</span>
    </div>
  </div>
</template>

<style scoped>
.et { position: fixed; inset: 0; z-index: 102; overflow: hidden; pointer-events: none; }
.et__eins { position: absolute; bottom: -7vw; width: 8vw; display: flex; flex-direction: column; align-items: center; will-change: transform, opacity; }
.et__eins--links { left: 0.4vw; }
.et__eins--rechts { right: 0.4vw; }
.et__eins canvas { width: 100%; aspect-ratio: 1; filter: drop-shadow(0 0.4vw 0.5vw var(--emote-schatten)); }
.et__name, .et__mal { color: var(--emote-name); font-weight: 700; font-size: max(16px, 1.35vw); line-height: 1.1; white-space: nowrap; paint-order: stroke; -webkit-text-stroke: 5px var(--emote-rand); }
.et__mal { position: absolute; top: 0.4vw; font-size: max(24px, 2.4vw); font-weight: 800; color: var(--emote-mal); -webkit-text-stroke-width: 8px; }
.et__eins--links .et__mal { right: -1.4vw; }
.et__eins--rechts .et__mal { left: -1.4vw; }
</style>

<script setup lang="ts">
/* Die Aufgabe im Chat, genau wie das Kind sie beim Fragen sah: die echte Aufgabenseite mit seinem Stand, auf die Aufgabenkarte zugeschnitten.
   Sie lädt erst, wenn sie im Verlauf sichtbar wird. Nur zum Anschauen, nichts wird gespeichert. */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { loesungStand, type ChatAnsicht } from '../api'
import { aufgabeMitBildern } from '../composables/aufgabeBilder'

const emit = defineEmits<{ gemessen: [mehrHoehe: number] }>()
const props = defineProps<{ ansicht: ChatAnsicht; loesung?: boolean; gross?: boolean; ganzeBreite?: boolean; ohneKnoepfe?: boolean }>()

const grenze = (n: unknown, von: number, bis: number, sonst: number) => (typeof n === 'number' && Number.isFinite(n) ? Math.min(bis, Math.max(von, n)) : sonst)
/* Höchstens 1024 breit: am Computer hat die Karte sonst viel leeren Rand und würde zu klein */
const breite = grenze(props.ansicht.breite, 340, 1024, 1024)
const hoehe = ref(grenze(props.ansicht.hoehe, 600, 900, 800))
const adresse = useRouter().resolve('/schueler/vorschau').href
const rahmen = ref<HTMLElement | null>(null)
const fenster = ref<HTMLIFrameElement | null>(null)
const platz = ref(0)
const sichtbar = ref(false)
/** Die Seite im Rahmen ist da (nach dem Wegräumen beginnt das Laden neu) */
const da = ref(false)
const karte = ref<{ x: number; y: number; b: number; h: number } | null>(null)

/** Eine hohe Aufgabe (am Handy gefragt) wird schmaler gezeigt, damit die Frage darüber sichtbar bleibt. Gross gibt es sie mit einem Tipp */
const HOECHSTENS = 380
const maxBreite = computed(() => {
  if (props.gross) return breite * 1.15
  return karte.value && !props.ganzeBreite ? Math.min(breite, (HOECHSTENS * karte.value.b) / karte.value.h) : breite
})

let bereit = false
let taktgeber = 0
async function senden() {
  if (!bereit) return
  const v = props.ansicht
  const aufgabe = await aufgabeMitBildern(v.aufgabe)
  fenster.value?.contentWindow?.postMessage(
    JSON.parse(JSON.stringify({ typ: 'sidequests-vorschau', aufgabe, fachName: v.fach, themaName: v.thema, farbe: v.farbe, stand: props.loesung ? loesungStand(aufgabe) : v.stand, hinweise: v.hinweise })),
    window.location.origin,
  )
}
/** Wo die Karte auf der Seite liegt: nur sie ist zu sehen. Sie kann wachsen (Bilder, Rückmeldung), darum wird wiederholt gemessen. */
function messen() {
  const seite = fenster.value?.contentDocument
  if (props.ohneKnoepfe && seite?.head && !seite.getElementById('ohne-knoepfe')) {
    const stil = seite.createElement('style')
    stil.id = 'ohne-knoepfe'
    stil.textContent = '.hinweis-knopf { display: none !important; }'
    seite.head.append(stil)
  }
  const el = fenster.value?.contentDocument?.querySelector<HTMLElement>('.aufgabe .karte')
  const r = el?.getBoundingClientRect()
  if (!r?.width || !r.height) return
  da.value = true
  const alt = karte.value
  if (!alt || Math.abs(alt.x - r.x) + Math.abs(alt.y - r.y) + Math.abs(alt.b - r.width) + Math.abs(alt.h - r.height) > 1) {
    const vorher = rahmen.value?.offsetHeight ?? 0
    karte.value = { x: r.x, y: r.y, b: r.width, h: r.height }
    void nextTick(() => emit('gemessen', Math.max(0, (rahmen.value?.offsetHeight ?? 0) - vorher)))
  }
  if (r.bottom + 20 > hoehe.value && hoehe.value < 2400) hoehe.value = Math.min(2400, Math.ceil(r.bottom + 40))
}
function nachricht(e: MessageEvent) {
  if (e.origin !== window.location.origin || e.source !== fenster.value?.contentWindow) return
  if ((e.data as { typ?: string })?.typ !== 'sidequests-vorschau-bereit') return
  bereit = true
  void senden()
}

let groesse: ResizeObserver | null = null
let sicht: IntersectionObserver | null = null
onMounted(() => {
  window.addEventListener('message', nachricht)
  if (!rahmen.value) return
  groesse = new ResizeObserver(([x]) => (platz.value = x.contentRect.width))
  groesse.observe(rahmen.value)
  /* Weit weg vom sichtbaren Teil wird die Seite wieder weggeräumt (die Höhe bleibt): lange Verläufe bleiben leicht */
  sicht = new IntersectionObserver(([x]) => {
    if (x.isIntersecting === sichtbar.value) return
    sichtbar.value = x.isIntersecting
    clearInterval(taktgeber)
    if (sichtbar.value) taktgeber = window.setInterval(messen, 300)
    else bereit = da.value = false
  }, { rootMargin: '300px' })
  sicht.observe(rahmen.value)
})
onBeforeUnmount(() => {
  window.removeEventListener('message', nachricht)
  groesse?.disconnect()
  sicht?.disconnect()
  clearInterval(taktgeber)
})
watch(() => props.loesung, () => {
  void senden()
  /* Antwort und Lösung blenden weich ineinander */
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) fenster.value?.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' })
})
</script>

<template>
  <div ref="rahmen" class="aufgabe-bild" :style="{ maxWidth: `${maxBreite}px`, height: karte && platz ? `${(karte.h * platz) / karte.b}px` : undefined }">
    <span v-if="!da" class="laedt">Aufgabe wird geladen …</span>
    <iframe
      v-if="sichtbar"
      ref="fenster"
      :src="adresse"
      title="Die Aufgabe, wie der Schüler sie gesehen hat"
      inert
      tabindex="-1"
      :class="{ da }"
      :style="{ width: `${breite}px`, height: `${hoehe}px`, transform: karte ? `scale(${platz / karte.b}) translate(${-karte.x}px, ${-karte.y}px)` : undefined }"
    />
  </div>
</template>

<style scoped>
.aufgabe-bild { position: relative; overflow: hidden; width: 100%; margin-inline: auto; border-radius: 15px; background: var(--chat-feld); }
.aufgabe-bild:has(.laedt) { min-height: 120px; }
.laedt { position: absolute; inset: 0; display: grid; place-items: center; color: var(--chat-leise); font-size: var(--text-klein); }
iframe { position: absolute; top: 0; left: 0; border: 0; opacity: 0; pointer-events: none; transform-origin: 0 0; }
.da { opacity: 1; }
</style>

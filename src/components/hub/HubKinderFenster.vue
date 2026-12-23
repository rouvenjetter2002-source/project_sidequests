<script setup lang="ts">
/* Eine Aufgabe in der echten Aufgabenseite der Kinder (verkleinertes Fenster). Zum Anklicken und Ausprobieren, nichts wird gespeichert. */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import type { Aufgabe, PruefAnsicht } from '../../api'

const props = defineProps<{ aufgabe: Aufgabe; ansicht: PruefAnsicht; fachName: string; themaName: string }>()
const emit = defineEmits<{ blaettern: [schritt: 1 | -1] }>()

const GROESSE = { computer: { breite: 1024, hoehe: 720 }, handy: { breite: 390, hoehe: 740 } } as const
const adresse = useRouter().resolve('/schueler/vorschau').href
const fenster = ref<HTMLIFrameElement | null>(null)
const rahmen = ref<HTMLElement | null>(null)
const platz = ref({ breite: 0, hoehe: 0 })
/* Am Computer füllt das Fenster den ganzen Platz, das Handy behält seine Form */
const virtuell = computed(() => {
  const g = GROESSE[props.ansicht]
  if (props.ansicht === 'handy' || !platz.value.breite) return g
  return { breite: g.breite, hoehe: Math.max(g.hoehe, Math.round((platz.value.hoehe * g.breite) / platz.value.breite)) }
})
const massstab = computed(() => (platz.value.breite ? Math.min(1, platz.value.breite / virtuell.value.breite, platz.value.hoehe / virtuell.value.hoehe) : 0))

let bereit = false
function senden() {
  if (!bereit) return
  fenster.value?.contentWindow?.postMessage(
    JSON.parse(JSON.stringify({ typ: 'sidequests-vorschau', aufgabe: props.aufgabe, fachName: props.fachName, themaName: props.themaName, farbe: props.fachName === 'Deutsch' ? 'deutsch' : 'mathe' })),
    window.location.origin,
  )
}
/* Auch wenn man gerade in die Aufgabe geklickt hat, blättern die Pfeiltasten. Beim Tippen und am Zahlenstrahl gehören sie der Aufgabe. */
function taste(e: KeyboardEvent) {
  const schritt = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (!schritt || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
  const ziel = e.target as HTMLElement | null
  if (ziel && ziel.tagName !== 'BODY' && ziel.tagName !== 'BUTTON') return
  emit('blaettern', schritt)
}
function nachricht(e: MessageEvent) {
  if (e.origin !== window.location.origin || e.source !== fenster.value?.contentWindow) return
  if ((e.data as { typ?: string })?.typ !== 'sidequests-vorschau-bereit') return
  bereit = true
  fenster.value?.contentWindow?.addEventListener('keydown', taste)
  senden()
}
let beobachter: ResizeObserver | null = null
onMounted(() => {
  window.addEventListener('message', nachricht)
  if (!rahmen.value) return
  beobachter = new ResizeObserver(([x]) => (platz.value = { breite: x.contentRect.width, hoehe: x.contentRect.height }))
  beobachter.observe(rahmen.value)
})
onBeforeUnmount(() => {
  window.removeEventListener('message', nachricht)
  beobachter?.disconnect()
})
watch(() => props.aufgabe, senden)
/* Anderes Gerät: die Seite richtet sich beim Start ein und wird darum neu geladen (key im Template) */
watch(() => props.ansicht, () => (bereit = false), { flush: 'sync' })

defineExpose({ nochmals: senden })
</script>

<template>
  <div ref="rahmen" class="buehne">
    <div v-if="massstab > 0" class="geraet" :style="{ width: `${virtuell.breite * massstab}px`, height: `${virtuell.hoehe * massstab}px` }">
      <iframe
        ref="fenster"
        :key="ansicht"
        :src="adresse"
        title="Die Aufgabe, wie das Kind sie sieht"
        class="fenster"
        :style="{ width: `${virtuell.breite}px`, height: `${virtuell.hoehe}px`, transform: `scale(${massstab})` }"
      />
    </div>
  </div>
</template>

<style scoped>
.buehne {
  display: grid;
  place-items: center;
  height: var(--pruefer-hoehe);
}

.geraet {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius-gross);
  background: var(--farbe-feld);
  box-shadow: 0 0 0 var(--linie-duenn) var(--farbe-rand), var(--schatten-flaeche);
}

.fenster {
  position: absolute;
  top: 0;
  left: 0;
  border: 0;
  transform-origin: 0 0;
}
</style>

<script setup lang="ts">
/* Eine gelöste Aufgabe so ansehen, wie der Schüler sie gesehen hat: dieselbe Seite in einem verkleinerten Fenster */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import CheckInFrageFeld from '../schueler/CheckInFrageFeld.vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import { bildPfadAus, ergebnisText, hubBildAdressen, kontrollFrage, loesungStand, richtigeAntwort, type ProtokollEintrag } from '../../api'

const props = defineProps<{ eintrag: ProtokollEintrag }>()

/* Lernkontrolle: die Frage wird wie in der Auswertung des Kindes gezeigt */
const frage = computed(() => kontrollFrage(props.eintrag))
const antwort = computed(() => String(props.eintrag.versuche[0]?.stand?.antwort ?? ''))

/* Was im Bild steht: ein Versuch des Kindes (zuerst der erste) oder die richtige Lösung */
const zeigen = ref('0')
const wahl = computed(() => [
  ...props.eintrag.versuche.map((_, i) => ({ id: String(i), label: props.eintrag.versuche.length > 1 ? `${i + 1}. Versuch` : 'Antwort des Schülers' })),
  { id: 'loesung', label: 'Richtige Lösung' },
])

const BREITE = 1280
const HOEHE = 800
const adresse = useRouter().resolve('/schueler/vorschau').href
const fenster = ref<HTMLIFrameElement | null>(null)
const rahmen = ref<HTMLElement | null>(null)
const platz = ref(0)
const massstab = computed(() => (platz.value > 0 ? Math.min(1, platz.value / BREITE) : 0))
const klartext = (t: string) => t.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2')
const richtig = computed(() => richtigeAntwort(props.eintrag))

/* Bilder eigener Aufgaben brauchen eine neue Adresse */
async function aufgabeMitBildern() {
  const a = JSON.parse(JSON.stringify(props.eintrag.aufgabe)) as ProtokollEintrag['aufgabe']
  const teile = [a.bild, a.eigeneArt?.bild].filter((b): b is NonNullable<typeof b> => !!b)
  const pfade = teile.map((b) => bildPfadAus(b.url)).filter((p): p is string => !!p)
  if (pfade.length) {
    const neu = await hubBildAdressen(pfade).catch(() => new Map<string, string>())
    for (const b of teile) {
      const url = neu.get(bildPfadAus(b.url) ?? '')
      if (url) b.url = url
    }
  }
  return a
}

let bereit = false
async function senden() {
  if (!bereit) return
  const aufgabe = await aufgabeMitBildern()
  const e = props.eintrag
  fenster.value?.contentWindow?.postMessage(
    JSON.parse(JSON.stringify({ typ: 'sidequests-vorschau', aufgabe, fachName: '', themaName: zeigen.value === 'loesung' ? 'Richtige Lösung' : 'Antwort des Schülers', farbe: 'mathe', stand: zeigen.value === 'loesung' ? loesungStand(aufgabe) : e.versuche[Number(zeigen.value)]?.stand, hinweise: e.hinweise })),
    window.location.origin,
  )
}

function nachricht(e: MessageEvent) {
  if (e.origin !== window.location.origin || e.source !== fenster.value?.contentWindow) return
  if ((e.data as { typ?: string })?.typ !== 'sidequests-vorschau-bereit') return
  bereit = true
  void senden()
}
let beobachter: ResizeObserver | null = null
onMounted(() => {
  window.addEventListener('message', nachricht)
  if (!rahmen.value) return
  beobachter = new ResizeObserver(([x]) => (platz.value = x.contentRect.width))
  beobachter.observe(rahmen.value)
})
onBeforeUnmount(() => {
  window.removeEventListener('message', nachricht)
  beobachter?.disconnect()
})
watch(zeigen, () => void senden())
</script>

<template>
  <div class="ansehen">
    <AppPillGroup v-if="!frage" v-model="zeigen" :optionen="wahl" label="Was im Bild gezeigt wird" />
    <!-- Die Farben der Kinderseite gelten nur mit data-thema="schueler" -->
    <div v-if="frage" class="kind" data-thema="schueler">
      <CheckInFrageFeld :frage="frage" :antwort="antwort" auswertung />
    </div>
    <div v-else ref="rahmen" class="rahmen" :style="{ height: `${HOEHE * massstab}px` }">
      <iframe
        v-if="massstab > 0"
        ref="fenster"
        :src="adresse"
        title="Die Aufgabe, wie der Schüler sie gesehen hat"
        class="fenster"
        tabindex="-1"
        :style="{ width: `${BREITE}px`, height: `${HOEHE}px`, transform: `scale(${massstab})` }"
      />
    </div>
    <p class="kurz">{{ ergebnisText(eintrag) }}</p>
    <ul class="versuche">
      <li v-for="(v, i) in eintrag.versuche" :key="i">
        <span class="leise">{{ eintrag.versuche.length > 1 ? `${i + 1}. Versuch:` : 'Antwort:' }}</span> <span :class="klartext(v.text) === richtig ? 'gut' : 'schlecht'">{{ klartext(v.text) || 'keine Eingabe' }}</span>
      </li>
      <li v-if="richtig"><span class="leise">Richtig:</span> <span class="gut">{{ richtig }}</span></li>
    </ul>
  </div>
</template>

<style scoped>
.ansehen {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
}

p,
ul {
  margin: 0;
}

.kurz {
  font-weight: var(--gewicht-halbfett);
}

.versuche {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-1) var(--abstand-4);
  padding: 0;
  list-style: none;
  overflow-wrap: anywhere;
}

.leise {
  color: var(--farbe-text-leise);
}

.gut {
  color: var(--farbe-ok);
}

.schlecht {
  color: var(--farbe-fehler);
}

.kind {
  padding: var(--abstand-4);
  border-radius: var(--radius-gross);
  background: var(--farbe-seite);
  color: var(--aufg-frage-text);
}

.rahmen {
  position: relative;
  overflow: hidden;
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-gross);
}

.fenster {
  position: absolute;
  top: 0;
  left: 0;
  border: 0;
  transform-origin: top left;
}
</style>

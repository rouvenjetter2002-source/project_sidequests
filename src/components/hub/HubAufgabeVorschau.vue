<script setup lang="ts">
/*
 * Vorschau einer Aufgabe: hier läuft die echte Aufgabenseite der Kinder (in einem kleinen Fenster).
 * So sieht die Lehrperson genau das, was das Kind sieht, und kann es ausprobieren.
 * Die Aufgabe kommt aus dem Formular und wird mit derselben Umwandlung wie für die Kinder vorbereitet.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../../icons/AppIcon.vue'
import { eigeneAufgabeZuAufgabe, entwurfAlsZeile, hubBildAdressen, istNeueArt, neuFehler, type AufgabenEntwurf, type KursFarbe } from '../../api'

const props = defineProps<{
  entwurf: AufgabenEntwurf
  /** Name und Farbe des Kurses und Name des Themas (wie beim Kind oben auf der Seite) */
  kursName?: string
  themaName?: string
  farbe?: string
  /** Im Fenster mit eigenem Titel: den Titel hier weglassen */
  ohneTitel?: boolean
}>()

/* So gross ist das Fenster des Kindes (ein üblicher Laptop). Es wird auf die Breite der Spalte verkleinert. */
const ansichten = {
  computer: { breite: 1280, hoehe: 800, text: 'Computer' },
  handy: { breite: 390, hoehe: 780, text: 'Handy' },
} as const
type Ansicht = keyof typeof ansichten
const ansicht = ref<Ansicht>('computer')
const virtuell = computed(() => ansichten[ansicht.value])

const router = useRouter()
const adresse = router.resolve('/schueler/vorschau').href
const fenster = ref<HTMLIFrameElement | null>(null)
const rahmen = ref<HTMLElement | null>(null)
const platz = ref(0)
const massstab = computed(() => (platz.value > 0 ? Math.min(1, platz.value / virtuell.value.breite) : 0))
let beobachter: ResizeObserver | null = null
onMounted(() => {
  if (!rahmen.value) return
  beobachter = new ResizeObserver(([e]) => (platz.value = e.contentRect.width))
  beobachter.observe(rahmen.value)
})

/* Bilder vom Speicher (nur Adressen, die Bilder selbst lädt der Browser) */
const adressen = ref(new Map<string, string>())
watch(
  () => [props.entwurf.bild?.pfad, props.entwurf.erklaerungBild?.pfad],
  async (pfade) => {
    const da = pfade.filter((p): p is string => !!p)
    if (!da.length) return
    try {
      adressen.value = await hubBildAdressen(da)
    } catch {
      /* Ohne Bild weiter: die Vorschau bleibt brauchbar */
    }
  },
  { immediate: true },
)

/* Noch nicht alles ausgefüllt: die Aufgabe kann das Kind so noch nicht lösen */
const fehlt = computed(() => {
  const e = props.entwurf
  if (istNeueArt(e.art)) {
    if (!e.neu || Object.keys(neuFehler(e.neu)).length > 0) return 'Fülle links alle Felder aus. Dann erscheint hier die Aufgabe.'
    if (e.art === 'bildstelle' && !(e.bild && adressen.value.get(e.bild.pfad))) return 'Lade links ein Bild hoch. Dann erscheint hier die Aufgabe.'
  }
  return ''
})

function aufgabeJetzt() {
  if (fehlt.value) return null
  const zeile = entwurfAlsZeile(props.entwurf, 'vorschau')
  const a = eigeneAufgabeZuAufgabe(zeile, 'vorschau', adressen.value)
  if (!a) return null
  /* Platzhalter, solange die Frage leer ist */
  if (!a.frage.trim()) a.frage = props.entwurf.art === 'stimmt' ? 'Hier steht die Aussage.' : 'Hier steht die Frage.'
  return a
}

let bereit = false
function senden() {
  const ziel = fenster.value?.contentWindow
  const aufgabe = aufgabeJetzt()
  if (!ziel || !bereit || !aufgabe) return
  ziel.postMessage(
    JSON.parse(JSON.stringify({ typ: 'sidequests-vorschau', aufgabe, fachName: props.kursName ?? 'Mein Kurs', themaName: props.themaName ?? 'Thema', farbe: (props.farbe ?? 'mathe') as KursFarbe })),
    window.location.origin,
  )
}

function nachricht(e: MessageEvent) {
  if (e.origin !== window.location.origin || e.source !== fenster.value?.contentWindow) return
  if ((e.data as { typ?: string })?.typ !== 'sidequests-vorschau-bereit') return
  bereit = true
  senden()
}
onMounted(() => window.addEventListener('message', nachricht))
onBeforeUnmount(() => {
  window.removeEventListener('message', nachricht)
  beobachter?.disconnect()
  clearTimeout(warte)
})

/* Beim Tippen: kurz warten, dann die Aufgabe neu schicken (sie beginnt dabei von vorn) */
let warte = 0
watch(
  () => [JSON.stringify(props.entwurf), adressen.value],
  () => {
    clearTimeout(warte)
    warte = window.setTimeout(senden, 350)
  },
)

/* Neu laden: wichtig beim Wechsel zwischen Computer und Handy (die Seite richtet sich beim Start ein) */
const schluessel = ref(0)
function nochmals() {
  senden()
}
function ansichtWaehlen(a: Ansicht) {
  if (ansicht.value === a) return
  ansicht.value = a
  bereit = false
  schluessel.value++
}
</script>

<template>
  <div class="vorschau" aria-label="Vorschau für Schüler">
    <div class="kopf">
      <p class="titel">{{ ohneTitel ? '' : 'So sieht es der Schüler' }}</p>
      <div class="wahl" role="group" aria-label="Gerät">
        <button
          v-for="(a, id) in ansichten"
          :key="id"
          type="button"
          class="wahl__knopf"
          :class="{ 'wahl__knopf--aktiv': ansicht === id }"
          :aria-pressed="ansicht === id"
          @click="ansichtWaehlen(id)"
        >
          {{ a.text }}
        </button>
      </div>
      <button type="button" class="nochmals" title="Aufgabe nochmals von vorne" @click="nochmals">
        <AppIcon name="verlauf" :size="16" />
        Nochmals
      </button>
    </div>
    <div ref="rahmen" class="rahmen" :style="{ height: `${virtuell.hoehe * massstab}px`, maxWidth: `${virtuell.breite}px` }">
      <iframe
        v-if="massstab > 0"
        ref="fenster"
        :key="schluessel"
        :src="adresse"
        title="Vorschau: die Aufgabe, wie der Schüler sie sieht"
        class="fenster"
        :style="{ width: `${virtuell.breite}px`, height: `${virtuell.hoehe}px`, transform: `scale(${massstab})` }"
      />
      <p v-if="fehlt" class="fehlt">{{ fehlt }}</p>
    </div>
    <p class="leise">Zum Ausprobieren anklicken. Es wird nichts gespeichert.<template v-if="entwurf.art === 'auswahl' && entwurf.mischen"> Beim Schüler ist die Reihenfolge der Antworten gemischt.</template></p>
  </div>
</template>

<style scoped>
.vorschau {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
}

.vorschau p {
  margin: 0;
}

.kopf {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--abstand-2);
}

.titel {
  font-weight: var(--gewicht-halbfett);
  margin-right: auto !important;
}

.wahl {
  display: inline-flex;
  padding: var(--abstand-1);
  border-radius: var(--radius-rund);
  background: var(--farbe-feld);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
}

.wahl__knopf,
.nochmals {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-1);
  padding: var(--abstand-1) var(--abstand-3);
  border: 0;
  border-radius: var(--radius-klein);
  background: transparent;
  color: var(--farbe-text-leise);
  font: inherit;
  font-size: var(--text-klein);
  cursor: pointer;
}

.wahl__knopf--aktiv {
  background: var(--farbe-menue-aktiv);
  color: var(--farbe-text);
}

.nochmals {
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  background: var(--farbe-feld);
  color: var(--farbe-text);
}

.wahl__knopf:hover,
.nochmals:hover {
  background: var(--farbe-zeile-hover);
}

.wahl__knopf:focus-visible,
.nochmals:focus-visible {
  outline: var(--linie-aktiv) solid var(--farbe-fokus);
  outline-offset: var(--linie-mittel);
}

.rahmen {
  position: relative;
  width: 100%;
  margin-inline: auto;
  overflow: hidden;
  border-radius: var(--radius-gross);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  box-shadow: var(--schatten-flaeche);
  background: var(--farbe-feld);
}

.fenster {
  position: absolute;
  top: 0;
  left: 0;
  border: 0;
  transform-origin: 0 0;
}

.fehlt {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: var(--abstand-5);
  text-align: center;
  background: var(--farbe-feld);
  backdrop-filter: blur(var(--unschaerfe-kopf));
}

.leise {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}
</style>

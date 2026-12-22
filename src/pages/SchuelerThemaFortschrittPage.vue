<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, type LernzielStand, type LernzielUebersicht, type SchuelerFach, farbKlasse, farbStil } from '../api'
import Krumen from '../components/schueler/Krumen.vue'
import { testSchuelerId } from '../composables/testSchueler'

/* Fortschritt in einem Thema: eine Karte, eine Zeile pro Lernziel. */
type Zustand = 'neu' | 'ueben' | 'fast' | 'sicher'
interface Ziel { id: string; name: string; zustand: Zustand; satz: string }

const route = useRoute()
const router = useRouter()
const fach = ref<SchuelerFach | null>(null)
const uebersicht = ref<LernzielUebersicht | null>(null)
const stand = ref<LernzielStand[]>([])
const geladen = ref(false)
const thema = computed(() => fach.value?.themen.find((t) => t.themaId === String(route.params.themaId)) ?? null)

function zustandVon(s: LernzielStand | undefined): Zustand {
  if (!s || s.koennen === null) return 'neu'
  if (s.koennen >= 80) return 'sicher'
  if (s.koennen >= 50) return 'fast'
  return 'ueben'
}

function satzVon(z: Zustand, s: LernzielStand | undefined): string {
  if (z === 'neu') return 'Noch nicht gespielt.'
  if (z === 'sicher') return 'Sicher. Das kannst du.'
  if (z === 'fast') {
    const n = s?.naechste ?? null
    return n ? `Fast sicher. Noch ${n} sichere ${n === 1 ? 'Antwort' : 'Antworten'} bis «Sicher».` : 'Fast sicher.'
  }
  const gespielt = s ? s.sicher + s.mitHilfe + s.falsch : 0
  return `Das kannst du noch nicht sicher. ${s?.sicher ?? 0} von ${gespielt} richtig.`
}

const ziele = computed<Ziel[]>(() => {
  const t = uebersicht.value?.themen.find((x) => x.themaId === String(route.params.themaId))
  if (!t) return []
  const proId = new Map(stand.value.map((s) => [s.id, s]))
  return t.ziele.map((z) => {
    const s = proId.get(z.id)
    const zustand = zustandVon(s)
    return { id: z.id, name: z.name, zustand, satz: satzVon(zustand, s) }
  })
})
const anzahl = (z: Zustand) => ziele.value.filter((x) => x.zustand === z).length
const sicher = computed(() => anzahl('sicher'))
const teil = (z: Zustand) => (ziele.value.length ? `${(anzahl(z) / ziele.value.length) * 100}%` : '0%')
const SYMBOL: Record<Zustand, string> = { sicher: '✓', fast: '…', ueben: '!', neu: '?' }
const WORT: Record<Zustand, string> = { sicher: 'Sicher', fast: 'Fast sicher', ueben: 'Noch üben', neu: 'Noch nicht gespielt' }

function ueben(zielId: string) {
  router.push({ path: `/schueler/aufgabe/${route.params.fachId}/${route.params.themaId}`, query: { ziele: zielId } })
}

watch(
  [() => route.params.fachId, testSchuelerId],
  async ([fachId, kind]) => {
    geladen.value = false
    const [f, u, s] = await Promise.all([api.getSchuelerFach(kind, String(fachId)), api.getLernzielUebersicht(kind, String(fachId)), api.getLernzielStand(kind)])
    fach.value = f
    uebersicht.value = u
    stand.value = s
    geladen.value = true
  },
  { immediate: true },
)
</script>

<template>
  <div v-if="fach && thema" class="seite" :class="farbKlasse(fach.farbe)" :style="farbStil(fach.farbe)">
    <Krumen :weg="[{ name: 'Alle Kurse', ziel: '/schueler/kurse' }, { name: fach.name, ziel: `/schueler/kurse/${fach.fachId}` }, { name: 'Fortschritt' }]" />
    <header class="titel">
      <div class="klein">Fortschritt · {{ fach.name }}</div>
      <h1>{{ thema.name }}</h1>
    </header>

    <section class="karte" aria-label="Lernziele">
      <div class="karte__kopf">
        <b>{{ sicher }} von {{ ziele.length }} Lernzielen sicher</b>
        <span class="band" aria-hidden="true">
          <span class="band__teil zu-sicher" :style="{ width: teil('sicher') }" />
          <span class="band__teil zu-fast" :style="{ width: teil('fast') }" />
          <span class="band__teil zu-ueben" :style="{ width: teil('ueben') }" />
        </span>
      </div>
      <ul class="liste">
        <li v-for="z in ziele" :key="z.id" class="zeile">
          <span class="symbol" :class="`s-${z.zustand}`" role="img" :aria-label="WORT[z.zustand]">{{ SYMBOL[z.zustand] }}</span>
          <span class="text">
            <span class="name">{{ z.name }}</span>
            <span class="satz">{{ z.satz }}</span>
          </span>
          <button v-if="z.zustand === 'ueben' || z.zustand === 'fast'" type="button" class="ueben" @click="ueben(z.id)">Üben</button>
        </li>
      </ul>
      <p v-if="ziele.length === 0" class="leer">Zu diesem Thema gibt es noch keine Lernziele.</p>
    </section>
  </div>
  <div v-else-if="geladen" class="seite">
    <h1>Thema nicht gefunden</h1>
    <Krumen :weg="[{ name: 'Alle Kurse', ziel: '/schueler/kurse' }, { name: 'Nicht gefunden' }]" />
  </div>
</template>

<style scoped>
.seite { display: flex; flex-direction: column; gap: var(--abstand-5); color: var(--farbe-text-hell); }
.klein { font-size: var(--text-klein); font-weight: 800; text-transform: uppercase; color: var(--farbe-text-leise); }
h1 { margin: 0; font-size: var(--text-titel); }
.karte { display: flex; flex-direction: column; gap: var(--abstand-4); padding: var(--abstand-5); border-radius: var(--radius-gross); background: var(--farbe-flaeche); box-shadow: inset 0 0 0 1px var(--farbe-linie); }
.karte__kopf { display: flex; flex-direction: column; gap: var(--abstand-3); font-size: var(--text-gross); }
.band { display: flex; width: 100%; height: 10px; border-radius: 5px; background: var(--kurse-balken-leer); box-shadow: var(--kurse-balken-leer-schatten); overflow: hidden; }
.band__teil { height: 100%; }
.zu-sicher { background: var(--fort-sicher); }
.zu-fast { background: var(--fort-fast); }
.zu-ueben { background: var(--fort-ueben); }
.liste { display: flex; flex-direction: column; margin: 0; padding: 0; list-style: none; }
.zeile { display: flex; align-items: center; gap: var(--abstand-4); padding: var(--abstand-4) 0; border-top: 1px solid var(--farbe-linie); }
.symbol { flex: none; display: grid; place-items: center; width: 40px; height: 40px; border-radius: var(--radius-rund); font-size: var(--text-gross); font-weight: 800; box-sizing: border-box; }
.s-sicher { background: var(--fort-sicher); color: var(--farbe-flaeche); }
.s-fast { background: var(--fort-fast); color: var(--farbe-flaeche); }
.s-ueben { background: var(--fort-ueben); color: var(--farbe-flaeche); }
.s-neu { border: 2px dashed var(--fort-neu); color: var(--fort-neu); }
.text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.name { font-size: var(--text-gross); font-weight: 700; overflow-wrap: anywhere; }
.satz { font-size: var(--text-klein); color: var(--farbe-text-leise); }
.ueben { flex: none; min-height: var(--hoehe-bedienelement-klein); padding: 0 var(--abstand-5); border: 0; border-radius: var(--stein-radius); font-family: inherit; font-size: var(--text-normal); font-weight: var(--gewicht-fett); cursor: pointer; background: var(--aufg-knopf-flaeche); color: var(--aufg-knopf-text); box-shadow: var(--aufg-knopf-schatten); }
.ueben:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }
.leer { margin: 0; color: var(--farbe-text-leise); }
@media (max-width: 760px) {
  .karte { padding: var(--abstand-4); }
  .zeile { flex-wrap: wrap; }
  .ueben { width: 100%; min-height: var(--hoehe-bedienelement); }
}
</style>

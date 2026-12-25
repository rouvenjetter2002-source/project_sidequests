<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, type LernzielStand, type LernzielUebersicht, type SchuelerFach, farbKlasse, farbStil } from '../api'
import Krumen from '../components/schueler/Krumen.vue'
import SternReihe from '../components/schueler/SternReihe.vue'
import { sterneMax } from '../api'
import { testSchuelerId } from '../composables/testSchueler'

/* Fortschritt in einem Thema: oben, was sich jetzt zu üben lohnt, darunter die Level mit ihren Lernzielen. */
type Zustand = 'neu' | 'ueben' | 'fast' | 'sicher'
interface Ziel { id: string; name: string; stufe: number; zustand: Zustand; satz: string }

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
    return { id: z.id, name: z.name, stufe: s?.stufe ?? 0, zustand, satz: satzVon(zustand, s) }
  })
})
const sicher = computed(() => ziele.value.filter((z) => z.zustand === 'sicher').length)
/** Was sich jetzt am meisten lohnt: zuerst das Unsichere, dann das fast Sichere (höchstens drei) */
const jetzt = computed(() => [...ziele.value.filter((z) => z.zustand === 'ueben'), ...ziele.value.filter((z) => z.zustand === 'fast')].slice(0, 3))

interface Level { nr: number; ziele: Ziel[]; sicher: number }
const level = computed<Level[]>(() =>
  [...new Set(ziele.value.map((z) => z.stufe))].sort((a, b) => a - b).map((nr) => {
    const liste = ziele.value.filter((z) => z.stufe === nr)
    return { nr, ziele: liste, sicher: liste.filter((z) => z.zustand === 'sicher').length }
  }),
)
/** Offen ist zuerst das Level, an dem das Kind gerade arbeitet */
const aktuell = computed(() => Math.min((thema.value?.sterne ?? 0) + 1, level.value.at(-1)?.nr ?? 1))
const offen = ref<number | null>(null)
watch(aktuell, (nr) => { offen.value = nr }, { immediate: true })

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
      <h1>{{ thema.name }}</h1>
      <SternReihe class="titel__sterne" :sterne="thema.sterne" :max="sterneMax(thema)" />
    </header>

    <section v-if="jetzt.length" aria-labelledby="jetzt">
      <h2 id="jetzt">Das lohnt sich jetzt</h2>
      <div class="jetzt">
        <div v-for="z in jetzt" :key="z.id" class="stein">
          <span class="stein__feld"><span class="stein__name">{{ z.name }}</span></span>
          <span class="stein__fuss">
            <span class="jetzt__stand">{{ WORT[z.zustand] }}</span>
            <button type="button" class="stein-knopf" :aria-label="`Üben: ${z.name}`" @click="ueben(z.id)">Üben</button>
          </span>
        </div>
      </div>
    </section>

    <section v-if="ziele.length" aria-labelledby="level">
      <h2 id="level">Alle Level <small>{{ sicher }} von {{ ziele.length }} Lernzielen sicher</small></h2>
      <ul class="level">
        <li v-for="l in level" :key="l.nr" class="stufe" :class="{ 'stufe--spaeter': l.nr > aktuell }">
          <button type="button" class="stufe__kopf" :aria-expanded="offen === l.nr" @click="offen = offen === l.nr ? null : l.nr">
            <b>{{ l.nr ? `Level ${l.nr}` : 'Weitere' }}</b>
            <span class="felder" aria-hidden="true"><i v-for="z in l.ziele" :key="z.id" :class="`f-${z.zustand}`" /></span>
            <span class="stufe__zahl">{{ l.sicher }} von {{ l.ziele.length }}<span class="nur-vorlesen"> sicher</span></span>
            <svg class="pfeil" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </button>
          <ul v-if="offen === l.nr" class="ziele">
            <li v-for="z in l.ziele" :key="z.id" class="ziel">
              <i class="punkt" :class="`f-${z.zustand}`" aria-hidden="true" />
              <span class="ziel__name">{{ z.name }}</span>
              <span class="ziel__stand" :class="`t-${z.zustand}`" :title="z.satz">{{ WORT[z.zustand] }}</span>
              <button v-if="z.zustand === 'ueben' || z.zustand === 'fast'" type="button" class="ueben" :aria-label="`Üben: ${z.name}`" @click="ueben(z.id)">Üben</button>
            </li>
          </ul>
        </li>
      </ul>
    </section>
    <p v-else class="leer">Zu diesem Thema gibt es noch keine Lernziele.</p>
  </div>
  <div v-else-if="geladen" class="seite">
    <h1>Thema nicht gefunden</h1>
    <Krumen :weg="[{ name: 'Alle Kurse', ziel: '/schueler/kurse' }, { name: 'Nicht gefunden' }]" />
  </div>
</template>

<style scoped>
.seite { display: flex; flex-direction: column; gap: var(--abstand-5); padding-bottom: var(--abstand-5); color: var(--farbe-text-hell); }
.titel { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--abstand-3) var(--abstand-5); }
.titel__sterne { --stern-hoehe: 38px; --stern-abstand: 5px; }
/* Auf schwarzem Grund sind schwarze Sterne unsichtbar: hier grau */
.titel__sterne :deep(.aus) { filter: grayscale(1) brightness(0.55); opacity: 0.55; }
h1 { margin: 0; font-size: 52px; font-weight: 700; line-height: 1.05; overflow-wrap: anywhere; }
h2 { display: flex; align-items: baseline; justify-content: space-between; gap: var(--abstand-3); margin: 0 0 var(--abstand-3); font-size: 22px; font-weight: 700; }
h2 small { font-size: 17px; font-weight: 600; color: var(--farbe-text-leise); }

.jetzt { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 18px; }
.jetzt .stein { min-height: 150px; }
.jetzt .stein__name { font-size: 21px; hyphens: auto; }
.jetzt .stein__fuss { justify-content: space-between; min-height: 60px; padding-right: 10px; }
.jetzt .stein-knopf { min-height: 40px; padding: 0 18px; font-size: 18px; }

.level, .ziele { display: flex; flex-direction: column; margin: 0; padding: 0; list-style: none; }
.level { gap: 12px; }
.stufe { border-radius: var(--stein-radius); background: var(--stein-ruhig); box-shadow: 0 4px 0 var(--stein-ruhig-kante); overflow: hidden; }
.stufe__kopf { display: flex; align-items: center; gap: var(--abstand-5); width: 100%; min-height: 58px; padding: 0 20px; border: 0; background: none; font-family: inherit; font-size: 20px; text-align: left; color: inherit; }
.stufe__kopf b { flex: none; width: 5.2rem; }
.stufe--spaeter .stufe__kopf { color: var(--farbe-text-leise); }
.stufe__kopf:focus-visible { outline: var(--fokus-rahmen); outline-offset: -4px; }
.felder { flex: 1; display: flex; gap: 6px; }
.felder i { flex: 1; height: 12px; border-radius: 4px; }
.stufe__zahl { flex: none; min-width: 4.6rem; font-size: 17px; font-weight: 600; text-align: right; color: var(--farbe-text-leise); }
.pfeil { flex: none; color: var(--farbe-text-leise); transition: transform var(--dauer-kurz); }
[aria-expanded='true'] .pfeil { transform: rotate(180deg); }

.f-sicher { background: var(--fort-sicher); }
.f-fast { background: var(--fort-fast); }
.f-ueben { background: var(--fort-ueben); }
.f-neu { background: var(--fort-leer); }
.t-sicher { color: var(--fort-sicher); }
.t-fast { color: var(--fort-fast); }
.t-ueben { color: var(--fort-ueben); }
.t-neu { color: var(--farbe-text-leise); }

.ziele { padding: 0 20px 10px; }
.ziel { display: flex; align-items: center; gap: var(--abstand-3); min-height: 54px; border-top: 1px solid var(--quest-trenner); font-size: 18px; }
.punkt { flex: none; width: 12px; height: 12px; border-radius: 4px; }
.ziel__name { flex: 1; min-width: 0; font-weight: 600; overflow-wrap: anywhere; }
.ziel__stand { flex: none; font-size: 16px; font-weight: 600; }
.ueben { flex: none; min-height: 38px; padding: 0 16px; border: 0; border-radius: var(--stein-radius); background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); font-family: inherit; font-size: 17px; font-weight: var(--gewicht-fett); color: var(--aufg-knopf-text); }
.ueben:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }
.leer { margin: 0; color: var(--farbe-text-leise); }
@media (max-width: 760px) {
  h1 { font-size: 34px; }
  h2 { font-size: 20px; }
  h2 small { font-size: 15px; text-align: right; }
  .titel__sterne { --stern-hoehe: 28px; }
  .jetzt { gap: 12px; }
  .jetzt .stein { min-height: 0; }
  .jetzt .stein__name { font-size: 18px; }
  .stufe__kopf { gap: var(--abstand-3); padding: 0 14px; font-size: 18px; }
  .stufe__kopf b { width: 4.4rem; }
  .felder { gap: 4px; }
  .stufe__zahl { min-width: 0; font-size: 15px; }
  .ziele { padding: 0 14px 8px; }
  .ziel { flex-wrap: wrap; gap: 4px 10px; padding: 10px 0; font-size: 17px; }
  .ziel__name { flex-basis: calc(100% - 30px); }
  .ziel__stand { flex: 1; margin-left: 22px; }
}
</style>

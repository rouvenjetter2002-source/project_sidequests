<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { api, type KursUebersicht, type LernzielStand, type LernzielUebersicht, type SchuelerStart } from '../api'
import { symbolBilder } from '../assets/design'
import { testSchuelerId } from '../composables/testSchueler'
import RaengeAbzeichen from '../components/schueler/RaengeAbzeichen.vue'

type Zustand = 'neu' | 'ueben' | 'fast' | 'sicher'
interface Ziel { id: string; name: string; stufe: number; zustand: Zustand; sicher: number; gespielt: number; naechste: number | null }
interface Thema { themaId: string; name: string; ziele: Ziel[]; sicher: number; fast: number; ueben: number }
interface Fach { fachId: string; name: string; farbe: string; themen: Thema[] }

const router = useRouter()
const start = ref<SchuelerStart | null>(null)
const kurse = ref<KursUebersicht[]>([])
const faecher = ref<Fach[]>([])
const gewaehlt = ref<Record<string, string>>({})
const geladen = ref(false)

const WORT: Record<Zustand, string> = { neu: 'Noch nicht gespielt', ueben: 'Noch üben', fast: 'Fast sicher', sicher: 'Sicher' }
/** Die vier Stufen der Treppe, von links nach rechts */
const STUFEN: Zustand[] = ['neu', 'ueben', 'fast', 'sicher']
const RANG: Record<Zustand, number> = { ueben: 0, fast: 1, neu: 2, sicher: 3 }
const stufeNr = (z: Zustand) => STUFEN.indexOf(z)

function satz(z: Ziel): string {
  if (z.zustand === 'neu') return 'Spiele eine Runde, dann siehst du hier, wie viel du schon kannst.'
  const stand = `${z.sicher} von ${z.gespielt} letzten Aufgaben sicher richtig`
  if (z.zustand === 'sicher') return stand
  const n = z.naechste
  const bis = z.zustand === 'ueben' ? 'Fast sicher' : 'Sicher'
  return n ? `${stand}. Noch ${n} sichere ${n === 1 ? 'Antwort' : 'Antworten'} bis «${bis}».` : stand
}

function zustandVon(s: LernzielStand | undefined): Ziel['zustand'] {
  if (!s || s.koennen === null) return 'neu'
  if (s.koennen >= 80) return 'sicher'
  if (s.koennen >= 50) return 'fast'
  return 'ueben'
}

watch(
  testSchuelerId,
  async (id) => {
    geladen.value = false
    const [st, ku, stand] = await Promise.all([api.getSchuelerStart(id), api.getSchuelerKurse(id), api.getLernzielStand(id)])
    start.value = st
    kurse.value = ku
    const proId = new Map(stand.map((z) => [z.id, z]))
    const liste: Fach[] = []
    for (const k of ku) {
      const mix: LernzielUebersicht | null = await api.getLernzielUebersicht(id, k.fachId)
      if (!mix) continue
      const themen = mix.themen
        .map((t) => {
          const ziele = t.ziele.map((z) => {
            const s = proId.get(z.id)
            return { id: z.id, name: z.name, stufe: s?.stufe ?? 1, zustand: zustandVon(s), sicher: s?.sicher ?? 0, gespielt: s ? s.sicher + s.mitHilfe + s.falsch : 0, naechste: s?.naechste ?? null }
          })
          ziele.sort((a, b) => RANG[a.zustand] - RANG[b.zustand])
          const zaehle = (zu: Zustand) => ziele.filter((z) => z.zustand === zu).length
          return { themaId: t.themaId, name: t.name, ziele, sicher: zaehle('sicher'), fast: zaehle('fast'), ueben: zaehle('ueben') }
        })
        .filter((t) => t.ziele.length > 0)
      if (themen.length > 0) liste.push({ fachId: mix.fachId, name: mix.fachName, farbe: mix.farbe, themen })
    }
    faecher.value = liste
    gewaehlt.value = {}
    geladen.value = true
  },
  { immediate: true },
)

const gespielt = computed(() => faecher.value.some((f) => f.themen.some((t) => t.ziele.some((z) => z.zustand !== 'neu'))))
const kursVon = (fachId: string) => kurse.value.find((k) => k.fachId === fachId)
const summe = (f: Fach) => ({ sicher: f.themen.reduce((a, t) => a + t.sicher, 0), alle: f.themen.reduce((a, t) => a + t.ziele.length, 0) })
const themaVon = (f: Fach) => f.themen.find((t) => t.themaId === gewaehlt.value[f.fachId]) ?? f.themen[0]
const teil = (n: number, von: number) => (von ? `${(n / von) * 100}%` : '0%')

function ueben(fachId: string, themaId: string, zielId: string) {
  router.push({ path: `/schueler/aufgabe/${fachId}/${themaId}`, query: { ziele: zielId } })
}
</script>

<template>
  <div class="fort">
    <p v-if="geladen && !gespielt" class="leer">Spiele eine Runde, dann siehst du hier deinen Fortschritt.</p>

    <section v-for="f in faecher" :key="f.fachId" class="fach" :class="`farbe-${f.farbe}`">
      <div class="kopf">
        <div>
          <div class="kopf__klein">Fortschritt</div>
          <h1>{{ f.name }}</h1>
        </div>
        <div class="kopf__rechts">
          <span class="stat">
            <span class="stat__text">
              <b>{{ summe(f).sicher }} von {{ summe(f).alle }}</b>
              <span>Lernzielen sicher</span>
            </span>
          </span>
          <span v-if="kursVon(f.fachId)" class="stat">
            <img :src="symbolBilder.stern" alt="" />
            <span class="stat__text">
              <b>{{ kursVon(f.fachId)!.sterne }} von {{ kursVon(f.fachId)!.sterneMax }}</b>
              <span>Sternen</span>
            </span>
          </span>
        </div>
      </div>

      <div class="themen">
        <button
          v-for="t in f.themen"
          :key="t.themaId"
          type="button"
          class="thema"
          :class="{ 'thema--aktiv': t.themaId === themaVon(f).themaId }"
          :aria-pressed="t.themaId === themaVon(f).themaId"
          @click="gewaehlt[f.fachId] = t.themaId"
        >
          <span class="thema__balken" aria-hidden="true" />
          <span class="thema__name">{{ t.name }}</span>
          <span class="thema__zahl">{{ t.sicher }} von {{ t.ziele.length }}</span>
          <span class="thema__stufe">Lernziele sicher</span>
          <span class="band" aria-hidden="true">
            <span class="band__teil zu-sicher" :style="{ width: teil(t.sicher, t.ziele.length) }" />
            <span class="band__teil zu-fast" :style="{ width: teil(t.fast, t.ziele.length) }" />
            <span class="band__teil zu-ueben" :style="{ width: teil(t.ueben, t.ziele.length) }" />
          </span>
        </button>
      </div>

      <h2 v-if="themaVon(f)">Lernziele in {{ themaVon(f).name }}</h2>
      <ul v-if="themaVon(f)" class="ziele">
        <li v-for="z in themaVon(f).ziele" :key="z.id" class="ziel" :class="`ziel--${z.zustand}`">
          <span class="ziel__text">
            <span class="ziel__name">{{ z.name }}</span>
            <span v-if="z.stufe" class="ziel__level">Level {{ z.stufe }}</span>
          </span>
          <span class="ziel__stand" :class="`text-${z.zustand}`">{{ WORT[z.zustand] }}</span>
          <ol class="stufen" :aria-label="WORT[z.zustand]">
            <li
              v-for="(st, i) in STUFEN.slice(1)"
              :key="st"
              class="stufen__schritt"
              :class="{ 'stufen__schritt--jetzt': stufeNr(z.zustand) === i + 1 }"
            >
              <span class="stufen__balken" :class="stufeNr(z.zustand) > i ? `zu-${z.zustand}` : ''" />
              <span class="stufen__name">{{ WORT[st] }}</span>
            </li>
          </ol>
          <span class="ziel__fuss">
            <span class="ziel__satz">{{ satz(z) }}</span>
            <button v-if="z.zustand === 'ueben' || z.zustand === 'fast'" type="button" class="ueben" @click="ueben(f.fachId, themaVon(f).themaId, z.id)">Üben</button>
          </span>
        </li>
      </ul>
    </section>
    <RaengeAbzeichen />
  </div>
</template>

<style scoped>
.fort { display: flex; flex-direction: column; gap: 18px; color: var(--farbe-text-hell); }
button { font-family: inherit; cursor: pointer; color: inherit; }
.fach { display: flex; flex-direction: column; gap: 18px; }

.leer { margin: 0; padding: var(--abstand-4); border-radius: var(--radius-kachel); background: var(--fortschritt-flaeche); border: 2px solid var(--thema-rand); font-size: var(--text-gross); }

/* Kopf wie auf der Fach-Seite */
.kopf {
  position: relative;
  height: 196px;
  flex: none;
  border-radius: var(--radius-held);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 56px;
  box-sizing: border-box;
  background: var(--fach-kopf-glanz), linear-gradient(160deg, var(--k1) 0%, var(--k2) 45%, var(--k3) 100%);
  box-shadow:
    0 0 26px 0 color-mix(in srgb, var(--kg) 30%, transparent),
    0 0 60px -10px color-mix(in srgb, var(--kg) 24%, transparent),
    var(--fach-kopf-schatten);
}
.kopf__klein { font-size: 18px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--fach-kopf-text-leise); }
h1 { margin: 6px 0 0; font-size: 84px; font-weight: 700; line-height: 1; color: var(--farbe-text-hell); text-shadow: var(--kachel-text-schatten); }
.kopf__rechts { display: flex; align-items: center; gap: 36px; }
.stat { display: flex; align-items: center; gap: 10px; }
.stat img { height: 56px; width: auto; display: block; filter: var(--stat-schatten); }
.stat__text { display: flex; flex-direction: column; line-height: 1.05; }
.stat__text b { font-size: 38px; font-weight: 700; color: var(--farbe-text-hell); }
.stat__text span { font-size: 15px; font-weight: 600; color: var(--fach-kopf-text-leise); margin-top: 3px; }

h2 { margin: 6px 0 -6px; font-size: var(--text-alle-kurse); font-weight: 700; }

/* Themen-Kacheln wie auf der Fach-Seite */
.themen { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.thema {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 160px;
  padding: 0 16px;
  border-radius: var(--radius-kachel);
  overflow: hidden;
  background: var(--thema-flaeche);
  box-shadow: var(--thema-schatten);
  border: 2px solid var(--thema-rand);
  transition: transform 0.2s ease, filter 0.2s ease;
}
.thema:hover, .thema:focus-visible { transform: translateY(-3px); filter: brightness(1.08); }
.thema--aktiv { border-color: var(--k1); }
.thema__balken { position: absolute; left: 0; right: 0; top: 0; height: 4px; background: var(--k1); }
.thema__name { font-size: 28px; font-weight: 700; text-align: center; overflow-wrap: anywhere; }
.thema__zahl { font-size: 38px; font-weight: 700; color: var(--k1); line-height: 1.1; margin-top: 6px; }
.thema__stufe { font-size: 16px; font-weight: 500; color: var(--thema-stufe); }
.band { display: flex; width: 100%; height: 10px; margin-top: 8px; border-radius: 5px; background: var(--kurse-balken-leer); box-shadow: var(--kurse-balken-leer-schatten); overflow: hidden; }
.band__teil { height: 100%; }

/* Lernziele: gleiche dunkle Karten wie die Themen */
.ziele { display: flex; flex-direction: column; gap: 12px; margin: 0; padding: 0; list-style: none; }
.ziel {
  position: relative;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 10px 24px;
  align-items: center;
  padding: 18px 24px 18px 28px;
  border-radius: var(--radius-kachel);
  overflow: hidden;
  background: var(--thema-flaeche);
  box-shadow: var(--thema-schatten);
  border: 2px solid var(--thema-rand);
}
.ziel::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 6px; background: var(--fort-neu); }
.ziel--sicher::before { background: var(--fort-sicher); }
.ziel--fast::before { background: var(--fort-fast); }
.ziel--ueben::before { background: var(--fort-ueben); }
.ziel__text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.ziel__name { font-size: 22px; font-weight: 700; }
.ziel__level { font-size: 16px; font-weight: 500; color: var(--thema-stufe); }
.ziel__stand { font-size: 26px; font-weight: 700; text-align: right; }
.text-sicher { color: var(--fort-sicher); }
.text-fast { color: var(--fort-fast); }
.text-ueben { color: var(--fort-ueben); }
.text-neu { color: var(--thema-stufe); }

.stufen { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 0; padding: 0; list-style: none; }
.stufen__schritt { display: flex; flex-direction: column; gap: 6px; }
.stufen__balken { height: 10px; border-radius: 5px; background: var(--kurse-balken-leer); box-shadow: var(--kurse-balken-leer-schatten); }
.stufen__name { font-size: 15px; font-weight: 500; color: var(--thema-stufe); }
.stufen__schritt--jetzt .stufen__name { color: var(--farbe-text-hell); font-weight: 700; }
.zu-sicher { background: var(--fort-sicher); }
.zu-fast { background: var(--fort-fast); }
.zu-ueben { background: var(--fort-ueben); }
.stufen__balken.zu-sicher { background: var(--fort-sicher); }
.stufen__balken.zu-fast { background: var(--fort-fast); }
.stufen__balken.zu-ueben { background: var(--fort-ueben); }

.ziel__fuss { grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.ziel__satz { font-size: 16px; font-weight: 500; color: var(--thema-stufe); }
.ueben {
  flex: none;
  min-height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-5);
  border: 0;
  border-radius: var(--radius-rund);
  font-size: var(--text-normal);
  font-weight: var(--gewicht-fett);
  background: var(--aufg-knopf-flaeche);
  color: var(--aufg-knopf-text);
  box-shadow: var(--aufg-knopf-schatten);
}
.ueben:focus-visible, .thema:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }

@media (prefers-reduced-motion: reduce) {
  .thema { transition: none; }
}

@media (max-width: 760px) {
  .kopf { height: auto; flex-direction: column; align-items: flex-start; gap: 14px; padding: 18px 18px 20px; }
  .kopf__klein { font-size: 14px; }
  h1 { font-size: 44px; overflow-wrap: anywhere; }
  .kopf__rechts { gap: 18px; flex-wrap: wrap; }
  .stat img { height: 42px; }
  .stat__text b { font-size: 26px; }
  .stat__text span { font-size: 14px; }
  .themen { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .thema { min-height: 150px; padding: 14px 8px; }
  .thema__name { font-size: 18px; }
  .thema__zahl { font-size: 28px; }
  .thema__stufe { font-size: 14px; }
  .ziel { grid-template-columns: 1fr; padding: 16px 16px 16px 22px; }
  .ziel__stand { text-align: left; font-size: 20px; }
  .ziel__name { font-size: 18px; }
  .ziel__fuss { flex-direction: column; align-items: flex-start; }
  .ueben { align-self: stretch; min-height: var(--hoehe-bedienelement); }
}
</style>

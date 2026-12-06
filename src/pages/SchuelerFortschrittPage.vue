<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { api, type KursUebersicht, type LernzielStand, type MixAuswahl, type SchuelerStart } from '../api'
import { symbolBilder } from '../assets/design'
import { testSchuelerId } from '../composables/testSchueler'

type Zustand = 'neu' | 'ueben' | 'fast' | 'sicher'
interface Ziel { id: string; name: string; stufe: number; zustand: Zustand; sicher: number; gespielt: number; naechste: number | null }
interface Thema { themaId: string; name: string; ziele: Ziel[]; sicher: number; fast: number; ueben: number }
interface Fach { fachId: string; name: string; farbe: string; themen: Thema[] }

const router = useRouter()
const start = ref<SchuelerStart | null>(null)
const kurse = ref<KursUebersicht[]>([])
const faecher = ref<Fach[]>([])
const offen = ref<Set<string>>(new Set())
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
      const mix: MixAuswahl | null = await api.getMixAuswahl(id, k.fachId)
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
    offen.value = new Set()
    geladen.value = true
  },
  { immediate: true },
)

const alleZiele = computed(() => faecher.value.flatMap((f) => f.themen.flatMap((t) => t.ziele)))
const gespielt = computed(() => alleZiele.value.some((z) => z.zustand !== 'neu'))
const anzahl = (zu: Zustand) => alleZiele.value.filter((z) => z.zustand === zu).length
const teil = (n: number, von: number) => (von ? `${(n / von) * 100}%` : '0%')
const sterne = computed(() => kurse.value.reduce((a, k) => a + k.sterne, 0))
const sterneMax = computed(() => kurse.value.reduce((a, k) => a + k.sterneMax, 0))

function umschalten(schluessel: string) {
  const n = new Set(offen.value)
  if (n.has(schluessel)) n.delete(schluessel)
  else n.add(schluessel)
  offen.value = n
}

function ueben(fachId: string, themaId: string, zielId: string) {
  router.push({ path: `/schueler/aufgabe/${fachId}/${themaId}`, query: { ziele: zielId } })
}
</script>

<template>
  <div class="fort">
    <h1>Fortschritt</h1>

    <div v-if="start" class="gesamt">
      <p class="gesamt__zahl"><strong>{{ anzahl('sicher') }}</strong> von {{ alleZiele.length }} Lernzielen sicher</p>
      <div class="band" role="img" :aria-label="`${anzahl('sicher')} sicher, ${anzahl('fast')} fast sicher, ${anzahl('ueben')} noch üben`">
        <span class="band__teil zu-sicher" :style="{ width: teil(anzahl('sicher'), alleZiele.length) }" />
        <span class="band__teil zu-fast" :style="{ width: teil(anzahl('fast'), alleZiele.length) }" />
        <span class="band__teil zu-ueben" :style="{ width: teil(anzahl('ueben'), alleZiele.length) }" />
      </div>
      <ul class="legende">
        <li><span class="punkt zu-sicher" />Sicher</li>
        <li><span class="punkt zu-fast" />Fast sicher</li>
        <li><span class="punkt zu-ueben" />Noch üben</li>
      </ul>
      <p class="gesamt__sterne"><img :src="symbolBilder.stern" alt="" />{{ sterne }} von {{ sterneMax }} Sternen</p>
    </div>

    <p v-if="geladen && !gespielt" class="leer">Spiele eine Runde, dann siehst du hier deinen Fortschritt.</p>

    <section v-for="f in faecher" :key="f.fachId" class="fach" :class="`farbe-${f.farbe}`">
      <h2>{{ f.name }}</h2>
      <div class="themen">
        <div v-for="t in f.themen" :key="t.themaId" class="thema">
          <button
            type="button"
            class="thema__kopf"
            :aria-expanded="offen.has(f.fachId + t.themaId)"
            :aria-controls="`liste-${f.fachId}-${t.themaId}`"
            @click="umschalten(f.fachId + t.themaId)"
          >
            <span class="thema__name">{{ t.name }}</span>
            <span class="thema__stand">{{ t.sicher }} von {{ t.ziele.length }} Lernzielen sicher</span>
            <span class="band band--klein" aria-hidden="true">
              <span class="band__teil zu-sicher" :style="{ width: teil(t.sicher, t.ziele.length) }" />
              <span class="band__teil zu-fast" :style="{ width: teil(t.fast, t.ziele.length) }" />
              <span class="band__teil zu-ueben" :style="{ width: teil(t.ueben, t.ziele.length) }" />
            </span>
            <span class="pfeil" :class="{ 'pfeil--offen': offen.has(f.fachId + t.themaId) }" aria-hidden="true" />
          </button>

          <ul v-if="offen.has(f.fachId + t.themaId)" :id="`liste-${f.fachId}-${t.themaId}`" class="ziele">
            <li v-for="z in t.ziele" :key="z.id" class="ziel">
              <span class="ziel__text">
                <span class="ziel__name">{{ z.name }}</span>
                <span class="ziel__stufe">Level {{ z.stufe }}</span>
              </span>
              <span class="treppe" role="img" :aria-label="`${WORT[z.zustand]}, Stufe ${stufeNr(z.zustand) + 1} von 4`">
                <span
                  v-for="(st, i) in STUFEN"
                  :key="st"
                  class="treppe__stufe"
                  :class="[i <= stufeNr(z.zustand) && z.zustand !== 'neu' ? `zu-${z.zustand}` : '', i === stufeNr(z.zustand) && z.zustand !== 'neu' ? 'treppe__stufe--jetzt' : '']"
                  :style="{ height: `${12 + i * 9}px` }"
                />
              </span>
              <span class="marke" :class="`zu-${z.zustand}`">{{ WORT[z.zustand] }}</span>
              <button
                v-if="z.zustand === 'ueben' || z.zustand === 'fast'"
                type="button"
                class="ueben"
                @click="ueben(f.fachId, t.themaId, z.id)"
              >
                Üben
              </button>
              <p class="ziel__satz">{{ satz(z) }}</p>
            </li>
          </ul>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.fort {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-5);
  color: var(--farbe-text-hell);
}
h1 { margin: 0; font-size: var(--text-seite); }
h2 { margin: 0 0 var(--abstand-3); font-size: var(--text-titel); }
button { font-family: inherit; cursor: pointer; color: inherit; }

.gesamt {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  padding: var(--abstand-5);
  border-radius: var(--radius-gross);
  background: var(--thema-flaeche);
  box-shadow: var(--thema-schatten);
}
.gesamt__zahl { margin: 0; font-size: var(--text-titel); }
.gesamt__zahl strong { font-size: var(--text-seite); font-weight: var(--gewicht-fett); }
.gesamt__sterne { margin: 0; display: flex; align-items: center; gap: var(--abstand-2); font-size: var(--text-klein); color: var(--farbe-text-leise); }
.gesamt__sterne img { width: 20px; height: 20px; }
.band { display: flex; height: 16px; border-radius: var(--radius-rund); background: var(--fort-leer); overflow: hidden; }
.band--klein { grid-area: balken; height: 10px; margin-top: var(--abstand-2); }
.band__teil { height: 100%; }
.legende { display: flex; flex-wrap: wrap; gap: var(--abstand-4); margin: 0; padding: 0; list-style: none; font-size: var(--text-klein); color: var(--farbe-text-leise); }
.legende li { display: flex; align-items: center; gap: var(--abstand-2); }
.punkt { width: 12px; height: 12px; border-radius: var(--radius-rund); }

.leer {
  margin: 0;
  padding: var(--abstand-4);
  border-radius: var(--radius-gross);
  background: var(--mix-flaeche);
  font-size: var(--text-gross);
}

.themen { display: flex; flex-direction: column; gap: var(--abstand-3); }
.thema {
  border-radius: var(--radius-gross);
  background: var(--thema-flaeche);
  box-shadow: var(--thema-schatten);
  overflow: hidden;
}
.thema__kopf {
  display: grid;
  grid-template-columns: 1fr auto;
  grid-template-areas: 'name pfeil' 'stand pfeil' 'balken balken';
  gap: var(--abstand-1) var(--abstand-3);
  align-items: center;
  width: 100%;
  padding: var(--abstand-4);
  border: 0;
  background: none;
  text-align: left;
}
.thema__name { grid-area: name; font-size: var(--text-gross); font-weight: var(--gewicht-fett); }
.thema__stand { grid-area: stand; font-size: var(--text-klein); color: var(--farbe-text-leise); }
.pfeil {
  grid-area: pfeil;
  width: 10px;
  height: 10px;
  border-right: 3px solid var(--farbe-text-leise);
  border-bottom: 3px solid var(--farbe-text-leise);
  transform: rotate(45deg);
  transition: transform var(--dauer-kurz);
}
.pfeil--offen { transform: rotate(-135deg); }

.ziele { margin: 0; padding: 0 var(--abstand-4) var(--abstand-3); list-style: none; display: flex; flex-direction: column; }
.ziel {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-2) var(--abstand-3);
  padding: var(--abstand-3) 0;
  border-top: var(--linie-duenn) solid var(--thema-rand);
}
.ziel__text { flex: 1 1 220px; display: flex; flex-direction: column; gap: var(--abstand-1); }
.ziel__name { font-size: var(--text-normal); font-weight: var(--gewicht-mittel); }
.ziel__stufe { font-size: var(--text-klein); color: var(--farbe-text-leise); }

.treppe { display: flex; align-items: flex-end; gap: var(--abstand-1); height: 40px; }
.treppe__stufe { width: 22px; border-radius: var(--radius-klein) var(--radius-klein) 0 0; background: var(--fort-leer); }
.treppe__stufe--jetzt { outline: 2px solid var(--farbe-text-hell); outline-offset: 1px; }
.ziel__satz { flex: 1 1 100%; margin: 0; font-size: var(--text-klein); color: var(--farbe-text-leise); }
.marke {
  padding: var(--abstand-1) var(--abstand-3);
  border-radius: var(--radius-rund);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-fett);
  color: var(--farbe-auf-signal);
}
.zu-sicher { background: var(--fort-sicher); }
.zu-fast { background: var(--fort-fast); }
.zu-ueben { background: var(--fort-ueben); }
.zu-neu { background: var(--fort-neu); }

.ueben {
  min-height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-4);
  border: 0;
  border-radius: var(--radius-rund);
  font-size: var(--text-normal);
  font-weight: var(--gewicht-fett);
  background: var(--aufg-knopf-flaeche);
  color: var(--aufg-knopf-text);
  box-shadow: var(--aufg-knopf-schatten);
}
.ueben:focus-visible, .thema__kopf:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }
</style>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { api, type KursUebersicht, type LernzielStand, type MixAuswahl, type SchuelerStart } from '../api'
import { symbolBilder } from '../assets/design'
import MuenzeSymbol from '../components/schueler/MuenzeSymbol.vue'
import { testSchuelerId } from '../composables/testSchueler'

type Zustand = 'neu' | 'ueben' | 'fast' | 'sicher'
interface Ziel { id: string; name: string; stufe: number; zustand: Zustand; prozent: number }
interface Thema { themaId: string; name: string; ziele: Ziel[]; sicher: number }
interface Fach { fachId: string; name: string; farbe: string; themen: Thema[] }

const router = useRouter()
const start = ref<SchuelerStart | null>(null)
const kurse = ref<KursUebersicht[]>([])
const faecher = ref<Fach[]>([])
const offen = ref<Set<string>>(new Set())
const geladen = ref(false)

const WORT: Record<Zustand, string> = { neu: 'Noch nicht gespielt', ueben: 'Noch üben', fast: 'Fast sicher', sicher: 'Sicher' }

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
            return { id: z.id, name: z.name, stufe: s?.stufe ?? 1, zustand: zustandVon(s), prozent: s?.koennen ?? 0 }
          })
          return { themaId: t.themaId, name: t.name, ziele, sicher: ziele.filter((z) => z.zustand === 'sicher').length }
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
const sicherGesamt = computed(() => alleZiele.value.filter((z) => z.zustand === 'sicher').length)
const gespielt = computed(() => alleZiele.value.some((z) => z.zustand !== 'neu'))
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

    <div v-if="start" class="zahlen">
      <div class="zahl">
        <img :src="symbolBilder.stern" alt="" />
        <span class="zahl__wert">{{ sterne }} von {{ sterneMax }}</span>
        <span class="zahl__name">Sterne</span>
      </div>
      <div class="zahl">
        <MuenzeSymbol :size="28" />
        <span class="zahl__wert">{{ start.schueler.coins }}</span>
        <span class="zahl__name">Coins</span>
      </div>
      <div class="zahl">
        <span class="zahl__wert">{{ sicherGesamt }} von {{ alleZiele.length }}</span>
        <span class="zahl__name">Lernziele sicher</span>
      </div>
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
            <span class="balken" aria-hidden="true">
              <span
                v-for="z in t.ziele"
                :key="z.id"
                class="balken__teil"
                :class="`zu-${z.zustand}`"
              />
            </span>
            <span class="pfeil" :class="{ 'pfeil--offen': offen.has(f.fachId + t.themaId) }" aria-hidden="true" />
          </button>

          <ul v-if="offen.has(f.fachId + t.themaId)" :id="`liste-${f.fachId}-${t.themaId}`" class="ziele">
            <li v-for="z in t.ziele" :key="z.id" class="ziel">
              <span class="ziel__text">
                <span class="ziel__name">{{ z.name }}</span>
                <span class="ziel__stufe">Level {{ z.stufe }}</span>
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

.zahlen { display: flex; flex-wrap: wrap; gap: var(--abstand-3); }
.zahl {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  padding: var(--abstand-3) var(--abstand-4);
  border-radius: var(--radius-gross);
  background: var(--thema-flaeche);
  box-shadow: var(--thema-schatten);
}
.zahl img { width: 28px; height: 28px; }
.zahl__wert { font-size: var(--text-gross); font-weight: var(--gewicht-fett); }
.zahl__name { font-size: var(--text-klein); color: var(--farbe-text-leise); }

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
.balken { grid-area: balken; display: flex; gap: var(--abstand-1); margin-top: var(--abstand-2); }
.balken__teil { flex: 1; height: 10px; border-radius: var(--radius-rund); background: var(--fort-leer); }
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
.balken__teil.zu-neu { background: var(--fort-leer); }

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

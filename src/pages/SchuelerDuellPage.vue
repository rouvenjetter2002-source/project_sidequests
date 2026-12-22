<script setup lang="ts">
import { tausender } from '../api/zahlAnzeige'
/* Duell vorbereiten: Mitschüler wählen, Einsatz wählen, herausfordern. */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, ECHTES_KIND_ID, liveDuellEinladen, liveDuellFehlerText, type DuellGegner, type SchuelerFach, farbKlasse, farbStil } from '../api'
import { liveDuellUebernehmen } from '../composables/liveDuell'
import { testSchuelerId } from '../composables/testSchueler'
import Krumen from '../components/schueler/Krumen.vue'
import MuenzeSymbol from '../components/schueler/MuenzeSymbol.vue'
import QuizKindKachel from '../components/schueler/QuizKindKachel.vue'

const route = useRoute()
const router = useRouter()
const fachId = computed(() => String(route.params.fachId))
const themaId = computed(() => String(route.params.themaId))
const fach = ref<SchuelerFach | null>(null)
const gegner = ref<DuellGegner[]>([])
const meineCoins = ref(0)
const geladen = ref(false)
const gewaehlt = ref<string | null>(null)
const MIN = 10
const MAX = 1000
/** Leer, solange nichts im Feld steht */
const einsatz = ref<number | ''>(50)
const wartet = ref(false)

watch(
  [fachId, testSchuelerId],
  async ([f, kind]) => {
    geladen.value = false
    fach.value = await api.getSchuelerFach(kind, f)
    gegner.value = await api.getKlassenkameraden(kind)
    const start = await api.getSchuelerStart(kind)
    meineCoins.value = start?.schueler.coins ?? 0
    gewaehlt.value = null
    if (fach.value) {
      void api.merkeZuletzt(kind, {
        id: `duell:${f}:${themaId.value}`,
        titel: fach.value.themen.find((t) => t.themaId === themaId.value)?.name ?? 'Duell',
        unter: `${fach.value.name} · Duell`,
        farbe: fach.value.farbe,
        pfad: `/schueler/duell/${f}/${themaId.value}`,
      })
    }
    geladen.value = true
  },
  { immediate: true },
)
const thema = computed(() => fach.value?.themen.find((t) => t.themaId === themaId.value) ?? null)
const der = computed(() => gegner.value.find((g) => g.id === gewaehlt.value) ?? null)
/** Der Einsatz darf nicht höher sein als die Coins von beiden */
const hoechst = computed(() => Math.min(MAX, meineCoins.value, der.value?.coins ?? MAX))
const reicht = computed(() => hoechst.value >= MIN)
const zahl = computed(() => Number(einsatz.value) || 0)
const gueltig = computed(() => Number.isInteger(zahl.value) && zahl.value >= MIN && zahl.value <= hoechst.value)
watch([der, hoechst], () => {
  if (reicht.value && zahl.value > hoechst.value) einsatz.value = hoechst.value
})
/** Mit dem Regler in Zehnerschritten; genaue Zahlen tippt man ins Feld */
function ziehen(e: Event) {
  const wert = Number((e.target as HTMLInputElement).value)
  einsatz.value = wert >= hoechst.value ? hoechst.value : Math.max(MIN, Math.round(wert / 10) * 10)
}
/* Duelle gibt es nur mit echten Mitschülern. Ein Test-Kind (Lehrperson-Ansicht) hat keine. */
const echtesKind = computed(() => testSchuelerId.value === ECHTES_KIND_ID)
const kannStarten = computed(() => echtesKind.value && !!der.value && gueltig.value && !wartet.value)

const fehler = ref('')
async function herausfordern() {
  if (!der.value || !kannStarten.value) return
  wartet.value = true
  fehler.value = ''
  /* Einladung an den Mitschüler (das Fenster oben zeigt das Warten und die Antwort) */
  try {
    const d = await liveDuellEinladen(der.value.id, fachId.value, themaId.value, zahl.value)
    if (d) liveDuellUebernehmen(d)
  } catch (e) {
    fehler.value = liveDuellFehlerText((e as Error).message)
  } finally {
    wartet.value = false
  }
}
</script>

<template>
  <div v-if="fach && thema" class="seite" :class="farbKlasse(fach.farbe)" :style="farbStil(fach.farbe)">
    <Krumen :weg="[{ name: 'Alle Kurse', ziel: '/schueler/kurse' }, { name: fach.name, ziel: `/schueler/kurse/${fach.fachId}` }, { name: thema.name }, { name: 'Duell' }]" />
    <header class="titel">
      <h1>Duell: {{ thema.name }}</h1>
      <p>Ihr spielt gleichzeitig 10 Aufgaben. Richtig und schnell gibt die meisten Punkte. Es kommen nur Aufgaben bis zum tieferen Level von euch beiden.</p>
      <p v-if="!echtesKind" class="info">Als Test-Kind kannst du niemanden herausfordern. Duelle spielen echte Kinder aus einer Klasse.</p>
      <p v-else class="info">Dein Mitschüler muss die Einladung innerhalb von 60 Sekunden annehmen. Wer mitten im Duell aufgibt, verliert.</p>
    </header>

    <section aria-label="Gegner wählen">
      <h2>1. Wen möchtest du herausfordern?</h2>
      <p v-if="gegner.length === 0" class="hinweis">Noch niemand aus deiner Klasse ist da. Sobald andere Kinder dabei sind, kannst du sie hier herausfordern.</p>
      <div v-else class="gegner">
        <button v-for="g in gegner" :key="g.id" type="button" class="g" :class="{ 'g--an': g.id === gewaehlt }" :aria-pressed="g.id === gewaehlt" @click="gewaehlt = g.id">
          <QuizKindKachel als="span" :name="g.name" :ausruestung="g.ausruestung" :stand="g.stand" hoehe="5rem" kompakt />
        </button>
      </div>
    </section>

    <section aria-label="Einsatz wählen">
      <h2>2. Wie viele Coins setzt ihr?</h2>
      <p class="hinweis">Der Gewinner bekommt den Einsatz vom Verlierer. Bei Gleichstand bekommt niemand etwas. Du hast {{ tausender(meineCoins) }} Coins.</p>
      <template v-if="reicht">
        <div class="einsatz">
          <label class="feld" :class="{ 'feld--falsch': einsatz !== '' && !gueltig }">
            <MuenzeSymbol :size="30" />
            <input v-model.number="einsatz" type="number" inputmode="numeric" :min="MIN" :max="hoechst" step="1" aria-label="Einsatz in Coins" aria-describedby="einsatz-grenze" />
          </label>
          <input class="regler" type="range" :min="MIN" :max="hoechst" step="1" :value="zahl" :style="{ '--voll': `${hoechst > MIN ? Math.max(0, Math.min(100, ((zahl - MIN) / (hoechst - MIN)) * 100)) : 100}%` }" aria-label="Einsatz mit dem Regler wählen" @input="ziehen" />
        </div>
        <p id="einsatz-grenze" class="grenze" :class="{ 'grenze--falsch': einsatz !== '' && !gueltig }">Wähle eine ganze Zahl von {{ MIN }} bis {{ tausender(hoechst) }}.{{ der && der.coins < Math.min(MAX, meineCoins) ? ` ${der.name} hat nicht mehr Coins.` : '' }}</p>
      </template>
      <p v-else class="warnung">{{ der && meineCoins >= MIN ? `${der.name} hat` : 'Du hast' }} weniger als {{ MIN }} Coins. Dann ist kein Duell möglich.</p>
    </section>

    <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
    <div class="unten">
      <p v-if="der && gueltig" class="zusammen">Gegen {{ der.name }} setzt du {{ tausender(zahl) }} Coins. Wer gewinnt, bekommt {{ tausender(zahl) }} Coins vom anderen.</p>
      <button type="button" class="los" :disabled="!kannStarten" @click="herausfordern">
        <template v-if="wartet">Einladung wird geschickt …</template>
        <template v-else-if="!der">Wähle zuerst einen Mitschüler</template>
        <template v-else>{{ der.name }} herausfordern</template>
      </button>
    </div>
  </div>
  <div v-else-if="geladen" class="leer-seite">
    <h1>Thema nicht gefunden</h1>
    <button type="button" class="zurueck" @click="router.push('/schueler/kurse')">Alle Kurse</button>
  </div>
</template>

<style scoped>
.seite { display: flex; flex-direction: column; gap: var(--abstand-5); color: var(--farbe-text-hell); }
button { font-family: inherit; cursor: pointer; }
.zurueck { display: inline-flex; align-items: center; gap: var(--abstand-1); align-self: flex-start; padding: 0; border: 0; background: none; font-size: var(--text-alle-kurse); font-weight: 600; color: var(--farbe-text-leise); }
.zurueck:hover { color: var(--farbe-text-hell); }
.titel h1 { margin: 0; font-size: var(--text-titel); }
.titel p { margin: var(--abstand-1) 0 0; color: var(--thema-stufe); font-size: var(--text-normal); max-width: 60ch; }
h2 { margin: 0 0 var(--abstand-3); font-size: var(--text-gross); }
.hinweis { margin: 0 0 var(--abstand-3); color: var(--thema-stufe); font-size: var(--text-normal); }
.fehler { margin: 0; color: var(--farbe-fehler); font-size: var(--text-normal); font-weight: 600; }
.warnung { margin: var(--abstand-3) 0 0; color: var(--farbe-text-leise); }
.gegner { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); gap: var(--abstand-3); }
.g { display: flex; flex-direction: column; gap: var(--abstand-2); padding: 0; border: 2px solid transparent; border-radius: var(--radius-gross); background: none; color: var(--farbe-text-hell); text-align: left; min-width: 0; }
.g--an { border-color: var(--k1); box-shadow: 0 0 0 2px var(--k1); }
.g:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }
.einsatz { display: flex; align-items: center; gap: var(--abstand-5); max-width: 640px; }
.feld { flex: none; display: inline-flex; align-items: center; gap: var(--abstand-2); height: 60px; padding: 0 var(--abstand-4); box-sizing: border-box; border: 2px solid var(--aufg-gold-rand); border-radius: var(--stein-radius); background: var(--aufg-faerbe-leer); cursor: text; }
.feld:focus-within { box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.feld--falsch { border-color: var(--aufg-falsch); }
.feld input { width: 4.2ch; padding: 0; border: 0; outline: none; background: none; color: var(--farbe-text-hell); font: inherit; font-size: 28px; font-weight: 800; text-align: center; appearance: textfield; }
.feld input::-webkit-inner-spin-button, .feld input::-webkit-outer-spin-button { appearance: none; margin: 0; }
.regler { flex: 1; min-width: 0; height: 44px; margin: 0; appearance: none; background: none; cursor: pointer; }
.regler::-webkit-slider-runnable-track { height: 12px; border-radius: 6px; background: linear-gradient(90deg, var(--kurs-gold-1) var(--voll), var(--quest-hell) var(--voll)); }
.regler::-moz-range-track { height: 12px; border-radius: 6px; background: linear-gradient(90deg, var(--kurs-gold-1) var(--voll), var(--quest-hell) var(--voll)); }
.regler::-webkit-slider-thumb { appearance: none; width: 32px; height: 32px; margin-top: -10px; border-radius: 50%; border: 4px solid var(--kurs-gold-1); box-sizing: border-box; background: var(--farbe-text-hell); }
.regler::-moz-range-thumb { width: 32px; height: 32px; border-radius: 50%; border: 4px solid var(--kurs-gold-1); box-sizing: border-box; background: var(--farbe-text-hell); }
.regler:focus-visible { outline: var(--fokus-rahmen); outline-offset: 2px; border-radius: 6px; }
.grenze { margin: var(--abstand-2) 0 0; color: var(--thema-stufe); font-size: var(--text-normal); }
.grenze--falsch { color: var(--farbe-fehler); font-weight: 600; }
.info { margin: var(--abstand-2) 0 0; color: var(--thema-stufe); font-size: var(--text-normal); max-width: 60ch; }
.unten { display: flex; align-items: center; justify-content: flex-end; gap: var(--abstand-4); flex-wrap: wrap; }
.zusammen { margin: 0; color: var(--farbe-text-hell); font-size: var(--text-normal); font-weight: 600; }
.los {
  padding: var(--abstand-4) var(--abstand-6); border: 0; border-radius: var(--stein-radius);
  background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font-size: var(--text-gross); font-weight: 800;
}
.los:disabled { opacity: 0.45; cursor: not-allowed; }
@media (max-width: 700px) {
  .einsatz { gap: var(--abstand-4); }
  .unten { flex-direction: column; align-items: stretch; }
  .los { width: 100%; }
}
</style>

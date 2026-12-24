<script setup lang="ts">
import { tausender } from '../api/zahlAnzeige'
/* Duell vorbereiten: Mitschüler wählen, Einsatz wählen, herausfordern. */
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, duellFigur, ECHTES_KIND_ID, liveDuellEinladen, liveDuellFehlerText, type DuellGegner, type SchuelerFach, farbKlasse, farbStil } from '../api'
import { liveDuellUebernehmen } from '../composables/liveDuell'
import { testSchuelerId } from '../composables/testSchueler'
import Krumen from '../components/schueler/Krumen.vue'
import MuenzeSymbol from '../components/schueler/MuenzeSymbol.vue'
import DuellArena from '../components/schueler/DuellArena.vue'
import FigurPlatzhalter from '../components/schueler/FigurPlatzhalter.vue'
import { figurKarten } from '../assets/design'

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
    if (fach.value && !thema.value?.leer) {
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

const bild = (g: DuellGegner) => { const f = duellFigur(g.ausruestung); return f ? figurKarten[f] : undefined }
/** Level in diesem Thema: ein Level über den Sternen, höchstens das letzte */
const gegnerLevel = computed(() => {
  if (!der.value?.stand) return ''
  const sterne = der.value.stand.find((x) => x.thema === themaId.value)?.sterne ?? 0
  return `Level ${Math.min(thema.value?.max ?? 7, sterne + 1)}`
})
const arena = ref<HTMLElement | null>(null)
const liste = ref<HTMLElement | null>(null)
/* Am Handy stehen die Kinder unter der Arena: nach dem Antippen hinauf, damit man den Gegner und den Knopf sieht */
async function waehlen(id: string) {
  gewaehlt.value = id
  fehler.value = ''
  await nextTick()
  if ((arena.value?.getBoundingClientRect().top ?? 0) < 0) arena.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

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
  <div v-if="fach && thema && !thema.leer" class="seite" :class="farbKlasse(fach.farbe)" :style="farbStil(fach.farbe)">
    <Krumen :weg="[{ name: 'Alle Kurse', ziel: '/schueler/kurse' }, { name: fach.name, ziel: `/schueler/kurse/${fach.fachId}` }, { name: thema.name }, { name: 'Duell' }]" />
    <header class="titel">
      <h1>Duell</h1>
      <p>10 Aufgaben, richtig und schnell gewinnt</p>
    </header>

    <div ref="arena" class="arena-platz">
      <DuellArena :gegner-name="der?.name" :gegner-ausruestung="der?.ausruestung" :unter-ich="`Level ${thema.stufe}`" :unter-gegner="gegnerLevel" />
    </div>

    <section ref="liste" aria-label="Gegner wählen">
      <h2>Gegner wählen</h2>
      <p v-if="!echtesKind" class="hinweis">Als Test-Kind kannst du niemanden herausfordern. Duelle spielen echte Kinder aus einer Klasse.</p>
      <p v-if="gegner.length === 0" class="hinweis">Noch niemand aus deiner Klasse ist da. Sobald andere Kinder dabei sind, kannst du sie hier herausfordern.</p>
      <div v-else class="gegner">
        <button v-for="g in gegner" :key="g.id" type="button" class="g" :class="{ 'g--an': g.id === gewaehlt }" :aria-pressed="g.id === gewaehlt" @click="waehlen(g.id)">
          <img v-if="bild(g)" :src="bild(g)" alt="" />
          <FigurPlatzhalter v-else />
          <b>{{ g.name }}</b>
        </button>
      </div>
    </section>

    <section class="kasten" :class="{ 'kasten--wartet': !der }" aria-label="Einsatz wählen">
      <div v-if="reicht" class="einsatz">
        <span class="einsatz__titel">Einsatz</span>
        <label class="feld" :class="{ 'feld--falsch': einsatz !== '' && !gueltig }">
          <MuenzeSymbol :size="30" />
          <input v-model.number="einsatz" type="number" inputmode="numeric" :min="MIN" :max="hoechst" step="1" aria-label="Einsatz in Coins" aria-describedby="einsatz-grenze" />
        </label>
        <input class="regler" type="range" :min="MIN" :max="hoechst" step="1" :value="zahl" :style="{ '--voll': `${hoechst > MIN ? Math.max(0, Math.min(100, ((zahl - MIN) / (hoechst - MIN)) * 100)) : 100}%` }" aria-label="Einsatz mit dem Regler wählen" @input="ziehen" />
      </div>
      <p v-else class="warnung">{{ der && meineCoins >= MIN ? `${der.name} hat` : 'Du hast' }} weniger als {{ MIN }} Coins. Dann ist kein Duell möglich.</p>
      <button type="button" class="stein-knopf los" :disabled="der ? !kannStarten : gegner.length === 0" @click="der ? herausfordern() : liste?.scrollIntoView({ behavior: 'smooth', block: 'center' })">
        <template v-if="wartet">Einladung wird geschickt …</template>
        <template v-else-if="!der">Wähle einen Gegner</template>
        <template v-else>{{ der.name }} herausfordern</template>
      </button>
      <p v-if="reicht" id="einsatz-grenze" class="grenze" :class="{ 'grenze--falsch': einsatz !== '' && !gueltig }">
        <template v-if="gueltig && der && hoechst === zahl && der.coins < Math.min(MAX, meineCoins)">{{ der.name }} hat nicht mehr Coins. </template>
        <template v-if="gueltig">Wer gewinnt, bekommt {{ tausender(zahl) }} Coins vom anderen. Wer aufgibt, verliert.</template>
        <template v-else>Wähle eine ganze Zahl von {{ MIN }} bis {{ tausender(hoechst) }}.</template>
      </p>
      <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
    </section>
  </div>
  <div v-else-if="geladen" class="leer-seite">
    <h1>{{ thema ? 'Hier gibt es noch keine Aufgaben' : 'Thema nicht gefunden' }}</h1>
    <button type="button" class="zurueck" @click="router.push('/schueler/kurse')">Alle Kurse</button>
  </div>
</template>

<style scoped>
.seite { display: flex; flex-direction: column; gap: 16px; color: var(--farbe-text-hell); }
button { font-family: inherit; cursor: pointer; }
.zurueck { align-self: flex-start; padding: 0; border: 0; background: none; font-size: var(--text-alle-kurse); font-weight: 600; color: var(--farbe-text-leise); }
.zurueck:hover { color: var(--farbe-text-hell); }
.titel { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 16px; }
.titel h1 { margin: 0; font-size: 38px; line-height: 1; }
.titel p { margin: 0; color: var(--farbe-text-leise); font-size: 19px; font-weight: 600; }
h2 { margin: 6px 0 14px; font-size: 24px; }
.arena-platz { scroll-margin-top: 90px; }
.kasten { position: sticky; bottom: 14px; z-index: 3; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 10px 28px; padding: 18px 24px 14px; border-radius: var(--stein-radius); background: linear-gradient(var(--stein-winkel), var(--quest-hell) 0 57%, var(--quest-dunkel) 57.2%); box-shadow: 0 var(--stein-kante) 0 var(--quest-kante); }
.einsatz { display: flex; align-items: center; gap: 18px; min-width: 0; }
.einsatz__titel { font-size: 21px; font-weight: 700; }
.feld { flex: none; display: inline-flex; align-items: center; gap: var(--abstand-2); height: 60px; padding: 0 var(--abstand-4); box-sizing: border-box; border: 2px solid transparent; border-radius: var(--stein-radius); background: var(--quest-rille); cursor: text; }
.feld:focus-within { border-color: var(--duell-vs); }
.feld--falsch { border-color: var(--aufg-falsch); }
.feld input { width: 4.2ch; padding: 0; border: 0; outline: none; background: none; color: var(--farbe-text-hell); font: inherit; font-size: 28px; font-weight: 800; text-align: center; appearance: textfield; }
.feld input::-webkit-inner-spin-button, .feld input::-webkit-outer-spin-button { appearance: none; margin: 0; }
.regler { flex: 1; min-width: 0; height: 44px; margin: 0; appearance: none; background: none; cursor: pointer; }
.regler::-webkit-slider-runnable-track { height: 12px; border-radius: 6px; background: linear-gradient(90deg, var(--kurs-gold-1) var(--voll), var(--quest-rille) var(--voll)); }
.regler::-moz-range-track { height: 12px; border-radius: 6px; background: linear-gradient(90deg, var(--kurs-gold-1) var(--voll), var(--quest-rille) var(--voll)); }
.regler::-webkit-slider-thumb { appearance: none; width: 32px; height: 32px; margin-top: -10px; border-radius: 50%; border: 4px solid var(--kurs-gold-1); box-sizing: border-box; background: var(--farbe-text-hell); }
.regler::-moz-range-thumb { width: 32px; height: 32px; border-radius: 50%; border: 4px solid var(--kurs-gold-1); box-sizing: border-box; background: var(--farbe-text-hell); }
.regler:focus-visible { outline: var(--fokus-rahmen); outline-offset: 2px; border-radius: 6px; }
.grenze, .fehler { grid-column: 1 / -1; margin: 0; font-size: 16px; font-weight: 600; color: var(--quest-text); }
.grenze--falsch, .fehler { color: var(--farbe-fehler); }
.warnung { margin: 0; font-size: 18px; font-weight: 600; }
.hinweis { margin: 0 0 14px; color: var(--farbe-text-leise); font-size: var(--text-normal); }
.los { min-height: 58px; padding: 0 28px; font-size: 22px; }
.los:disabled { opacity: 0.5; cursor: not-allowed; }
.los:disabled::after { display: none; }
.gegner { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 18px 14px; }
.g { position: relative; padding: 0; border: 0; border-radius: 12px; overflow: hidden; aspect-ratio: 0.78; background: var(--quest-dunkel); box-shadow: 0 5px 0 var(--quest-kante); color: var(--farbe-text-hell); }
.g img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 22%; display: block; }
.g b { position: absolute; inset: auto 0 0; padding: 28px 10px 9px; background: var(--duell-name-verlauf); font-size: 16px; text-align: left; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.g--an { outline: 4px solid var(--duell-vs); outline-offset: 2px; }
.g:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }
@media (min-width: 701px) {
  /* Etwas niedriger als in der Einladung, damit Gegner und Einsatz ohne Scrollen Platz haben */
  .arena-platz :deep(.arena) { --bild: 196px; }
}
@media (max-width: 700px) {
  .seite { gap: 16px; }
  .titel h1 { font-size: 34px; }
  .titel p { font-size: 16px; }
  /* Am Handy erscheint der Einsatz erst, wenn ein Gegner gewählt ist: So bleibt Platz für die Karten */
  .kasten { bottom: var(--handy-leiste-abstand); grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 12px 14px; }
  .kasten--wartet { display: none; }
  .einsatz { gap: 16px; }
  .einsatz__titel { display: none; }
  .feld { height: 48px; }
  .los { min-height: 52px; font-size: 20px; }
  .grenze, .fehler { font-size: 14px; text-align: center; }
  .gegner { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px 10px; }
  .g b { padding: 20px 6px 6px; font-size: 13px; }
}
</style>

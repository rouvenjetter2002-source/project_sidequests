<script setup lang="ts">
import { tausender } from '../api/zahlAnzeige'
import { computed, inject, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, bonusTage, bonusText, hoechsterRang, kindFachFarbeSetzen, RAENGE, rangThemen, sterneMax, themenBisRang, themenGruppen, type SchuelerFach, type ZuletztEintrag, farbKlasse, farbStil } from '../api'
import AuswahlPopup from '../components/schueler/AuswahlPopup.vue'
import Krumen from '../components/schueler/Krumen.vue'
import { rangBilder, symbolBilder } from '../assets/design'
import { startKey, testSchuelerId } from '../composables/testSchueler'
import RangInfo from '../components/schueler/RangInfo.vue'
import FachFarbeFenster from '../components/schueler/FachFarbeFenster.vue'
import { wettbewerb } from '../composables/sperre'
import SternReihe from '../components/schueler/SternReihe.vue'

const route = useRoute()
const router = useRouter()
const start = inject(startKey)
const fach = ref<SchuelerFach | null>(null)
const zuletzt = ref<ZuletztEintrag[]>([])
const rangInfo = ref(false)
const auswahl = computed(() => (wettbewerb.value.duelle ? 'Üben, Duell oder Fortschritt' : 'Üben oder Fortschritt'))
const geladen = ref(false)
/** Das Thema, bei dem gerade das Auswahl-Fenster offen ist, und die Kachel, an der es hängt */
const offen = ref<{ themaId: string; anker: HTMLElement } | null>(null)
const offenThema = computed(() => fach.value?.themen.find((t) => t.themaId === offen.value?.themaId) ?? null)
const oeffne = (themaId: string, e: MouseEvent) => (offen.value = { themaId, anker: e.currentTarget as HTMLElement })
const offenBonus = computed(() => offenThema.value !== null && bonusTage(offenThema.value) === 0)
const gehe = (pfad: string) => {
  offen.value = null
  router.push(pfad)
}

watch(
  [() => route.params.fachId, testSchuelerId],
  async ([fachId, kind]) => {
    geladen.value = false
    const [f, z] = await Promise.all([api.getSchuelerFach(kind, String(fachId)), api.getZuletzt(kind).catch(() => [])])
    zuletzt.value = z
    fach.value = f
    geladen.value = true
  },
  { immediate: true },
)

const farbeOffen = ref(false)
/* Hat die Lehrperson Themen geändert, stehen sie da, ohne dass das Kind neu laden muss */
if (start) watch(start, async () => {
  const id = String(route.params.fachId)
  if (farbeOffen.value) return
  const f = await api.getSchuelerFach(testSchuelerId.value, id)
  if (f && id === String(route.params.fachId) && !farbeOffen.value) fach.value = f
})

/* ---------- Eigene Farbe des Fachs ---------- */
const farbeLaeuft = ref(false)
/** Die Farbe, die beim Öffnen des Fensters galt (für «Schliessen ohne zu speichern») */
let farbeVorher = ''
const hatEigeneFarbe = ref(false)
function farbeOeffnen() {
  if (!fach.value) return
  farbeVorher = fach.value.farbe
  farbeOffen.value = true
}
function farbeLive(hex: string) {
  if (fach.value) fach.value = { ...fach.value, farbe: hex as SchuelerFach['farbe'] }
}
function farbeAbbrechen() {
  if (fach.value && farbeVorher) fach.value = { ...fach.value, farbe: farbeVorher as SchuelerFach['farbe'] }
  farbeOffen.value = false
}
/** Damit auch «Lernen» und die Startseite gleich die neue Farbe zeigen */
async function startNeu() {
  if (start) start.value = await api.getSchuelerStart(testSchuelerId.value).catch(() => start.value)
}
async function farbeFertig(hex: string) {
  if (!fach.value || farbeLaeuft.value) return
  farbeLaeuft.value = true
  const ok = await kindFachFarbeSetzen(fach.value.fachId, hex)
  farbeLaeuft.value = false
  if (!ok) return farbeAbbrechen()
  hatEigeneFarbe.value = true
  farbeOffen.value = false
  void startNeu()
}
async function farbeStandard() {
  if (!fach.value || farbeLaeuft.value) return
  farbeLaeuft.value = true
  const ok = await kindFachFarbeSetzen(fach.value.fachId, null)
  if (ok) fach.value = await api.getSchuelerFach(testSchuelerId.value, fach.value.fachId)
  farbeLaeuft.value = false
  hatEigeneFarbe.value = false
  farbeOffen.value = !ok
  if (ok) void startNeu()
}

/* ---------- Themen in Gruppen ---------- */
const gruppen = computed(() => (fach.value ? themenGruppen(fach.value.themen, fach.value.fachId, zuletzt.value) : null))
/** Geschaffte Themen: zuerst die, bei denen gerade ein Bonusstern bereit ist */
const geschafft = computed(() => [...(gruppen.value?.geschafft ?? [])].sort((a, b) => (bonusTage(a) ?? 99) - (bonusTage(b) ?? 99)))
/** Alle weiteren Themen in einem Raster: angefangen, dann neu, dann geschafft. Die ersten vier stehen neben der grossen Karte. */
const kacheln = computed(() => [
  ...(gruppen.value?.angefangen ?? []).map((t) => ({ t, art: 'angefangen' as const })),
  ...(gruppen.value?.neu ?? []).map((t) => ({ t, art: 'neu' as const })),
  ...geschafft.value.map((t) => ({ t, art: 'geschafft' as const })),
])

/* ---------- Der nächste Rang ---------- */
const naechsterRang = computed(() => {
  if (!fach.value || rangThemen(fach.value.themen).length === 0) return null
  const nummer = fach.value.rang ? RAENGE.indexOf(fach.value.rang) + 1 : 0
  const ziel = RAENGE[nummer]
  if (!ziel || nummer >= hoechsterRang(fach.value.themen)) return { bild: rangBilder[RAENGE[nummer - 1]!.toLowerCase()], titel: `Du bist ${fach.value.rang}!`, text: 'Das ist der höchste Rang', prozent: 100 }
  const n = themenBisRang(fach.value.themen, nummer + 1)
  const alle = rangThemen(fach.value.themen).length
  return { bild: rangBilder[ziel.toLowerCase()], titel: `Noch ${n} ${n === 1 ? 'Thema' : 'Themen'} bis ${ziel}`, text: `Hol in jedem mindestens ${nummer + 1} ${nummer === 0 ? 'Stern' : 'Sterne'}`, prozent: ((alle - n) / alle) * 100 }
})

const rang = computed(() => (fach.value?.rang ? { fachName: fach.value.istEigenerKurs ? fach.value.name : mathName(fach.value.name), rang: fach.value.rang } : null))

/** «Mathe» heisst im Rang-Schild «Mathematik» */
function mathName(name: string): string {
  return name === 'Mathe' ? 'Mathematik' : name
}
</script>

<template>
  <div v-if="fach" class="fach" :class="farbKlasse(fach.farbe)" :style="farbStil(fach.farbe)">
    <Krumen :weg="[{ name: 'Alle Kurse', ziel: '/schueler/kurse' }, { name: fach.name }]" />

    <header class="kopf">
      <h1>{{ fach.name }}</h1>
      <button type="button" class="farb-knopf" aria-label="Farbe dieses Fachs ändern" title="Farbe ändern" @click="farbeOeffnen"><span aria-hidden="true" /></button>
      <button v-if="naechsterRang" type="button" class="rang-knopf" @click="rangInfo = true">
        <img :src="naechsterRang.bild" alt="" />
        <span class="rang-knopf__text">{{ naechsterRang.titel }}<span class="rang-knopf__balken" aria-hidden="true"><span :style="{ width: `${naechsterRang.prozent}%` }" /></span><small>{{ naechsterRang.text }}</small></span>
      </button>
      <span v-if="fach.sterneMax" class="sterne">
        <img :src="symbolBilder.stern" alt="" />
        <span>{{ tausender(fach.sterne) }} <small>von {{ tausender(fach.sterneMax) }}</small><span class="nur-vorlesen"> Sternen</span><small v-if="fach.bonus" class="plus"> + {{ tausender(fach.bonus) }} Bonus</small></span>
      </span>
    </header>

    <FachFarbeFenster v-if="farbeOffen" :fach-name="fach.name" :farbe="fach.farbe" :eigene-farbe="hatEigeneFarbe || fach.farbe.startsWith('#')" :laeuft="farbeLaeuft" @live="farbeLive" @fertig="farbeFertig" @standard="farbeStandard" @zu="farbeAbbrechen" />
    <RangInfo v-if="rangInfo" :fach="fach" :fach-name="rang?.fachName ?? (fach.istEigenerKurs ? fach.name : mathName(fach.name))" @zu="rangInfo = false" />

    <template v-if="gruppen">
      <div class="raster" :class="gruppen.haupt && `raster--${Math.min(kacheln.length, 4)}`">
        <!-- Die ganze Karte öffnet die Auswahl, der Knopf führt direkt zur Aufgabe -->
        <div v-if="gruppen.haupt" class="stein haupt">
          <button type="button" class="stein__klick" :aria-label="`${gruppen.haupt.name}: ${auswahl}`" @click="oeffne(gruppen.haupt.themaId, $event)" />
          <span class="stein__feld">
            <span class="stein__oben">{{ gruppen.hinweis }}</span>
            <span class="stein__name">{{ gruppen.haupt.name }}</span>
          </span>
          <span class="stein__fuss">
            <SternReihe :sterne="gruppen.haupt.sterne" :max="sterneMax(gruppen.haupt)" />
            <button type="button" class="stein-knopf" @click="gehe(`/schueler/aufgabe/${fach.fachId}/${gruppen.haupt.themaId}`)">Stern {{ gruppen.haupt.sterne + 1 }} holen</button>
          </span>
        </div>
        <div v-for="({ t, art }, i) in kacheln" :key="t.themaId" class="stein thema" :class="{ 'thema--neu': art === 'neu' }" :style="{ '--i': i + 1 }">
          <button type="button" class="stein__klick" :aria-label="`${t.name}: ${auswahl}`" @click="oeffne(t.themaId, $event)" />
          <span class="stein__feld">
            <svg v-if="art === 'geschafft'" class="haken" viewBox="0 0 24 24" role="img" aria-label="Geschafft"><circle cx="12" cy="12" r="12" /><path d="M6.5 12.5l3.8 3.8 7.4-8" /></svg>
            <span class="stein__name">{{ t.name }}</span>
          </span>
          <template v-if="art === 'geschafft'">
            <!-- Alle Sterne sind da: Hier steht, wann es den nächsten Bonusstern gibt -->
            <span v-if="bonusTage(t) === 0" class="stein__fuss bonus">
              <span class="bonus__text"><img :src="symbolBilder.stern" alt="" /><span><span class="bonus__eins">1 </span>Bonus<span class="bonus__eins">stern</span></span></span>
              <button type="button" class="stein-knopf" :aria-label="`Bonusstern holen: ${t.name}`" @click="gehe(`/schueler/aufgabe/${fach.fachId}/${t.themaId}`)">Holen</button>
            </span>
            <span v-else-if="bonusTage(t) !== null" class="stein__fuss">{{ bonusText(bonusTage(t)!) }}</span>
            <span v-else-if="t.levelFehlt" class="stein__fuss">{{ fach.istEigenerKurs ? 'Alles geschafft' : `Level ${t.stufe} kommt bald` }}</span>
            <span v-else class="stein__fuss"><SternReihe :sterne="t.sterne" :max="sterneMax(t)" /></span>
          </template>
          <span v-else-if="art === 'neu'" class="stein__fuss">Neu</span>
          <span v-else class="stein__fuss"><SternReihe :sterne="t.sterne" :max="sterneMax(t)" /></span>
        </div>
      </div>

      <!-- Themen, die noch keine Aufgaben haben: ruhig, als eine Liste -->
      <section v-if="gruppen.bald.length" class="bald">
        <h2>Kommt bald</h2>
        <ul><li v-for="t in gruppen.bald" :key="t.themaId">{{ t.name }}</li></ul>
      </section>
    </template>
  </div>
  <AuswahlPopup v-if="fach && offen && offenThema" :anker="offen.anker" :titel="offenThema.name" :farbe="farbKlasse(fach.farbe)" :farbe-stil="farbStil(fach.farbe)" @zu="offen = null">
    <SternReihe class="ap-sterne" :sterne="offenThema.sterne" :max="sterneMax(offenThema)" />
    <button v-if="!offenThema.levelFehlt" type="button" class="ap-zeile ap-zeile--haupt" @click="gehe(`/schueler/aufgabe/${fach.fachId}/${offenThema.themaId}`)">
      <span class="ap-sym"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.5 19zM14.5 6l3.5 3.5" /></svg></span>
      <span class="ap-text"><b>{{ offenBonus ? 'Bonusstern holen' : 'Üben' }}</b><small>{{ offenBonus ? 'Eine Runde mit Aufgaben aus allen Levels' : 'Aufgaben lösen, Coins und Sterne sammeln' }}</small></span>
    </button>
    <button v-if="wettbewerb.duelle" type="button" class="ap-zeile" @click="gehe(`/schueler/duell/${fach.fachId}/${offenThema.themaId}`)">
      <span class="ap-sym"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M14.5 6.5L18 3h3v3l-3.5 3.5M5 14l4 4M7 17l-3 3M3 19l2 2" /></svg></span>
      <span class="ap-text"><b>Duell</b><small>Gegen ein anderes Kind</small></span>
    </button>
    <button type="button" class="ap-zeile" @click="gehe(`/schueler/fortschritt/${fach.fachId}/${offenThema.themaId}`)">
      <span class="ap-sym"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V11M12 21V4M19 21v-7" /></svg></span>
      <span class="ap-text"><b>Fortschritt</b><small>Das kannst du schon</small></span>
    </button>
  </AuswahlPopup>
  <div v-else-if="geladen && !fach" class="leer-seite">
    <h1>Fach nicht gefunden</h1>
    <Krumen :weg="[{ name: 'Alle Kurse', ziel: '/schueler/kurse' }, { name: 'Nicht gefunden' }]" />
  </div>
</template>

<style scoped>
.fach { display: flex; flex-direction: column; gap: 16px; padding-bottom: 12px; }

.kopf { display: flex; align-items: center; gap: 22px; min-height: 76px; }
h1 { margin: 0; font-size: 64px; font-weight: 700; line-height: 1; color: var(--farbe-text-hell); overflow-wrap: anywhere; }
.farb-knopf { flex: none; display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: var(--stein-radius); background: var(--knopf-kopf-flaeche); box-shadow: var(--knopf-kopf-schatten); }
.farb-knopf span { width: 22px; height: 22px; border-radius: 5px; background: var(--k2); }
.rang-knopf { display: flex; align-items: center; gap: 14px; margin-left: auto; padding: 8px 20px 8px 14px; border: 0; border-radius: var(--stein-radius); background: linear-gradient(var(--stein-winkel), var(--quest-hell) 0 57%, var(--quest-dunkel) 57.2%); box-shadow: 0 var(--stein-kante) 0 var(--quest-kante); font-family: inherit; font-size: 21px; font-weight: 700; line-height: 1.25; text-align: left; color: var(--farbe-text-hell); }
.rang-knopf__text { flex: 1; }
.rang-knopf__balken { display: block; height: 9px; margin: 5px 0 3px; border-radius: 5px; background: var(--quest-rille); overflow: hidden; }
.rang-knopf__balken span { display: block; height: 100%; border-radius: inherit; background: var(--quest-balken); }
.rang-knopf img { height: 60px; width: auto; }
.rang-knopf small { display: block; font-size: 16px; font-weight: 600; color: var(--quest-text); }
.sterne { flex: none; display: flex; align-items: center; gap: 10px; margin-left: 14px; font-size: 32px; font-weight: 700; color: var(--farbe-text-hell); }
.sterne img { height: 46px; width: auto; }
.sterne small { font-size: 19px; font-weight: 600; color: var(--farbe-text-leise); }
.farb-knopf:focus-visible, .rang-knopf:focus-visible { outline: 3px solid var(--farbe-fokus); outline-offset: 4px; }

h2 { margin: 0; font-size: 22px; font-weight: 700; line-height: 1.3; }
.raster { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px 18px; }

.stein__klick { position: absolute; inset: 0; z-index: 1; border: 0; padding: 0; border-radius: inherit; background: none; outline: none; }
/* Die grosse Karte nimmt links zwei Reihen ein. Rechts füllen die nächsten Themen den Platz immer ganz aus. */
.haupt { grid-area: span 2 / span 2; min-height: 320px; }
.raster--0 .haupt { grid-area: span 1 / span 4; min-height: 220px; }
.raster--1 .haupt, .raster--1 .thema, .raster--2 .haupt, .raster--2 .thema { grid-row: span 1; min-height: 220px; }
.raster--1 .thema { grid-column: span 2; }
.raster--3 .haupt + .thema { grid-column: span 2; }
.haupt .stein__feld { justify-content: space-between; gap: 6px; }
.haupt .stein__oben { position: static; }
.haupt .stein__name { font-size: 46px; }
.haupt .stein__fuss { min-height: 78px; justify-content: space-between; --stern-hoehe: 32px; }
.haupt .stein-knopf { z-index: 2; }
.thema { min-height: 150px; }
.thema .stein__name { font-size: 22px; hyphens: auto; }
.raster--1 .thema .stein__name { font-size: 34px; }
.raster--1 .thema .stein__fuss { min-height: 78px; --stern-hoehe: 32px; }
.thema .stein__feld, .thema .stein__fuss { padding-left: 16px; padding-right: 10px; }
.thema .stein__fuss { --stern-hoehe: 22px; --stern-abstand: 2px; }
/* Noch nicht angefangen: ruhig und dunkel */
.thema--neu { background: var(--stein-ruhig); box-shadow: 0 var(--stein-kante) 0 var(--stein-ruhig-kante); }
.thema--neu .stein__fuss { background: var(--stein-ruhig-kante); color: var(--stein-ruhig-text); }
.haken { position: absolute; right: 12px; top: 12px; width: 28px; height: 28px; }
.haken circle { fill: var(--farbe-text-hell); }
.haken path { fill: none; stroke: var(--k3); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.ap-sterne { --stern-hoehe: 22px; margin: 0 4px 4px; }
.bald { display: flex; align-items: baseline; gap: 10px 26px; margin-top: 8px; color: var(--farbe-text-leise); }
.bald h2 { flex: none; }
.bald ul { display: flex; flex-wrap: wrap; gap: 6px 26px; margin: 0; padding: 0; list-style: none; font-size: 18px; font-weight: 600; line-height: 1.35; }
.sterne .plus { color: var(--aufg-gold-text); }
.bonus { justify-content: space-between; }
.bonus__text { display: flex; align-items: center; gap: 7px; min-width: 0; line-height: 1.1; color: var(--aufg-gold-text); }
.bonus__text img { flex: none; height: 24px; width: auto; animation: bonus-wackel 1.6s ease-in-out infinite; }
.bonus .stein-knopf { z-index: 2; min-height: 36px; padding: 0 14px; font-size: 17px; }
@keyframes bonus-wackel { 0%, 55%, 100% { transform: none; } 65% { transform: rotate(-16deg) scale(1.18); } 78% { transform: rotate(14deg) scale(1.18); } 90% { transform: rotate(-7deg); } }
@media (prefers-reduced-motion: reduce) { .bonus__text img { animation: none; } }

@media (max-width: 760px) {
  .fach { gap: 16px; }
  .kopf { flex-wrap: wrap; gap: 10px 14px; min-height: 0; }
  h1 { font-size: 40px; }
  .sterne { margin-left: auto; gap: 7px; font-size: 25px; }
  .sterne img { height: 34px; }
  .sterne { line-height: 1.15; }
  .sterne small { font-size: 16px; }
  .sterne .plus { display: block; }
  .bonus__text { gap: 5px; }
  .bonus__text img { height: 20px; }
  .bonus__eins { display: none; }
  .bonus .stein-knopf { min-height: 34px; padding: 0 10px; font-size: 16px; }
  .rang-knopf { order: 3; width: 100%; box-sizing: border-box; margin: 0; padding: 7px 16px 7px 12px; font-size: 18px; }
  .rang-knopf img { height: 50px; }
  .rang-knopf small { font-size: 15px; }
  h2 { font-size: 20px; }
  .raster { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 12px; }
  .raster .haupt.haupt { grid-area: span 1 / span 2; min-height: 176px; }
  .haupt .stein__name { font-size: 32px; }
  .haupt .stein__fuss { min-height: 64px; --stern-hoehe: 23px; --stern-abstand: 1px; }
  .raster .haupt ~ .thema.thema { grid-column: span 1; min-height: 122px; }
  .raster .haupt ~ .thema.thema:last-child:nth-child(even) { grid-column: span 2; }
  .raster .thema .stein__name { font-size: 17px; }
  .thema .stein__feld, .thema .stein__fuss { padding-left: 12px; padding-right: 8px; }
  .raster .thema .stein__fuss { min-height: 44px; --stern-hoehe: 19px; --stern-abstand: 1px; }
  .haken { right: 8px; top: 8px; width: 22px; height: 22px; }
  .bald { flex-direction: column; }
  .bald ul { gap: 4px 18px; font-size: 16px; }
}
</style>

<script setup lang="ts">
/* Eine Lektion (Modus «Lernen»), neue Fassung: Schritte mit Stationen (Erklärung zum Mitmachen, Aufgaben mit mehreren Teilen) und die Lernkontrolle.
   Keine Coins, keine Sterne, Hinweise sind gratis. Alle Zahlen hängen vom Kind ab (Platz in der Klasse). */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, LERNZIELE, NIVEAUS, farbKlasse, farbStil, type Lektion, type LektionLauf, type Niveau, type SchuelerFach } from '../api'
import { kontrolleL1Leicht, lektion1Leicht, vorschauSchritt1, type KontrollAufgabe, type Station } from '../api/lernenL1'
import { lehrpersonModus, testSchuelerId } from '../composables/testSchueler'
import ErklaerungsKarten from '../components/schueler/ErklaerungsKarten.vue'
import BeobachtenStation from '../components/schueler/BeobachtenStation.vue'
import TeileAufgabe from '../components/schueler/TeileAufgabe.vue'
import Krumen from '../components/schueler/Krumen.vue'
import type { Krume } from '../components/schueler/Krumen.vue'

type Ansicht = 'uebersicht' | 'station' | 'kontrolle' | 'ergebnis'
const route = useRoute()
const router = useRouter()
const lektion = ref<Lektion | null>(null)
const fach = ref<SchuelerFach | null>(null)
const lauf = ref<LektionLauf | null>(null)
const geladen = ref(false)
const ansicht = ref<Ansicht>('uebersicht')
const platz = ref<number | undefined>(undefined)
const klasse = ref<string | undefined>(undefined)

const lektionId = computed(() => String(route.params.lektionId))
const niveau = computed<Niveau | null>(() => {
  const n = String(route.params.niveau ?? '')
  return NIVEAUS.some((x) => x.id === n) ? (n as Niveau) : null
})
const niveauName = computed(() => NIVEAUS.find((x) => x.id === niveau.value)?.name ?? '')
const lernzielName = (id: string) => LERNZIELE.find((z) => z.id === id)?.name ?? id
const zielThema = computed(() => (lektion.value ? `/schueler/lektionen/${lektion.value.fachId}/${lektion.value.themaId}` : '/schueler/kurse'))
const kind = computed(() => testSchuelerId.value)
const samen = computed(() => lauf.value?.grundlageSamen ?? 1)
const vorschau = computed(() => route.query.vorschau === '1')
const schritte = computed(() => (vorschau.value ? vorschauSchritt1(kind.value, samen.value) : lektion1Leicht(kind.value, samen.value, platz.value, klasse.value)))
const kSamen = computed(() => lauf.value?.kontrolleSamen ?? 1)
const kAufgaben = computed<KontrollAufgabe[]>(() => kontrolleL1Leicht(kind.value, kSamen.value, platz.value, klasse.value))

const gesehen = computed(() => lauf.value?.gesehen ?? [])
const stationFertig = (s: Station) => gesehen.value.includes(`st-${s.id}`)
const schrittFertig = (i: number) => schritte.value[i].stationen.every(stationFertig)
const alleSchritte = computed(() => schritte.value.every((_, i) => schrittFertig(i)))
const gesamtStationen = computed(() => schritte.value.reduce((a, s) => a + s.stationen.length, 0))
const fertigStationen = computed(() => schritte.value.reduce((a, s) => a + s.stationen.filter(stationFertig).length, 0))
const kontrolleGeschafft = computed(() => {
  const e = lauf.value?.kontrolleErgebnis
  return !!e && schritte.value.every((s) => e[s.lernziel] === 'gut')
})
const prozent = computed(() => Math.round(((fertigStationen.value + (kontrolleGeschafft.value ? 1 : 0)) / (gesamtStationen.value + 1)) * 100))

async function speichern(neu: Partial<LektionLauf>) {
  if (!lauf.value) return
  if (vorschau.value) { lauf.value = { ...lauf.value, ...neu }; return }
  lauf.value = { ...lauf.value, ...neu }
  lauf.value.prozent = prozent.value
  lauf.value.erledigt = kontrolleGeschafft.value
  await api.speichereLektionLauf(lauf.value)
}

/** Platz des Kindes in der Klasse (sortiert nach Nummer): so bekommt jedes Kind andere Zahlen */
async function platzLaden(k: string) {
  platz.value = undefined
  klasse.value = undefined
  try {
    for (const kl of await api.getKlassen()) {
      const l = (await api.getSchueler(kl.id)).map((s) => s.id).sort()
      const i = l.indexOf(k)
      if (i >= 0) { platz.value = i; klasse.value = kl.id; return }
    }
  } catch { /* ohne Klassenliste würfelt die Lektion nur nach dem Kind */ }
}

watch([lektionId, niveau, testSchuelerId], async ([id, n, k]) => {
  geladen.value = false
  lektion.value = await api.getLektion(id)
  fach.value = lektion.value ? await api.getSchuelerFach(k, lektion.value.fachId) : null
  if (lektion.value && !n) { router.replace(zielThema.value); return }
  if (lektion.value && n) {
    await platzLaden(k)
    const gespeichert = (await api.getLektionLaeufe(k)).find((x) => x.lektionId === id && x.niveau === n)
    lauf.value = { schuelerId: k, lektionId: id, niveau: n, checkin: 'offen', checkinErgebnis: {}, prozent: 0, erledigt: false, ...gespeichert, gesehen: gespeichert?.gesehen ?? [] }
    void api.merkeZuletzt(k, { id: `lektion:${id}`, titel: lektion.value.name, unter: `${fach.value?.name ?? ''} · Lernen`, farbe: fach.value?.farbe ?? 'gold', pfad: `/schueler/lektion/${id}/${n}` })
    ansicht.value = 'uebersicht'
    if (vorschau.value) oeffneSchritt(0)
  }
  geladen.value = true
}, { immediate: true })

const thema = computed(() => fach.value?.themen.find((t) => t.themaId === lektion.value?.themaId) ?? null)
const weg = computed<Krume[]>(() => {
  const l = lektion.value
  const f = fach.value
  if (!l || !f) return [{ name: 'Alle Kurse', ziel: '/schueler/kurse' }]
  const kopf: Krume[] = [{ name: 'Alle Kurse', ziel: '/schueler/kurse' }, { name: f.name, ziel: `/schueler/kurse/${f.fachId}` }, { name: thema.value?.name ?? 'Thema', ziel: zielThema.value }]
  if (ansicht.value === 'uebersicht') return [...kopf, { name: l.name }]
  return [...kopf, { name: l.name, klick: () => { ansicht.value = 'uebersicht' } }, { name: ansicht.value === 'station' ? schritte.value[schrittNr.value].titel : 'Lernkontrolle' }]
})

/* ---------- Stationen ---------- */
const schrittNr = ref(0)
const stationNr = ref(0)
const station = computed<Station>(() => schritte.value[schrittNr.value].stationen[stationNr.value])
const ergebnis = ref<{ ok: boolean; hinweise: number } | null>(null)
const key = ref(0)

function oeffneSchritt(i: number) {
  schrittNr.value = i
  const erste = schritte.value[i].stationen.findIndex((s) => !stationFertig(s))
  stationNr.value = erste < 0 ? 0 : erste
  ergebnis.value = null
  key.value += 1
  ansicht.value = 'station'
}
async function stationAbgeschlossen() {
  if (!stationFertig(station.value)) await speichern({ gesehen: [...gesehen.value, `st-${station.value.id}`] })
}
async function erklaerungFertig() {
  await stationAbgeschlossen()
  naechste()
}
async function teileFertig(ok: boolean, hinweise: number) {
  ergebnis.value = { ok, hinweise }
  await stationAbgeschlossen()
}
function naechste() {
  ergebnis.value = null
  key.value += 1
  const s = schritte.value[schrittNr.value]
  if (stationNr.value < s.stationen.length - 1) { stationNr.value += 1; return }
  if (schrittNr.value < schritte.value.length - 1) { oeffneSchritt(schrittNr.value + 1); return }
  ansicht.value = 'uebersicht'
}
function zurueckStation() {
  if (stationNr.value > 0) { stationNr.value -= 1; ergebnis.value = null; key.value += 1 }
}

/* ---------- Lernkontrolle ---------- */
const kNr = ref(0)
const kErgebnisse = ref<{ lernziel: string; ok: boolean; hinweise: number }[]>([])
const kFertigAufgabe = ref(false)
const kAufgabe = computed(() => kAufgaben.value[kNr.value])
function kontrolleStarten() {
  kNr.value = 0
  kErgebnisse.value = []
  kFertigAufgabe.value = false
  key.value += 1
  ansicht.value = 'kontrolle'
}
function kTeileFertig(ok: boolean, hinweise: number) {
  kErgebnisse.value.push({ lernziel: kAufgabe.value.lernziel, ok, hinweise })
  kFertigAufgabe.value = true
}
async function kWeiter() {
  kFertigAufgabe.value = false
  key.value += 1
  if (kNr.value < kAufgaben.value.length - 1) { kNr.value += 1; return }
  const erg: Record<string, 'gut' | 'fast' | 'noch'> = {}
  const zahlen: Record<string, { richtig: number; gesamt: number }> = {}
  for (const s of schritte.value) {
    const l = kErgebnisse.value.filter((e) => e.lernziel === s.lernziel)
    const richtig = l.filter((e) => e.ok).length
    const ohneHinweis = l.filter((e) => e.ok && e.hinweise === 0).length
    zahlen[s.lernziel] = { richtig, gesamt: l.length }
    erg[s.lernziel] = ohneHinweis === l.length ? 'gut' : richtig >= Math.ceil(l.length / 2) ? 'fast' : 'noch'
  }
  await speichern({ kontrolleErgebnis: erg, kontrolleZahlen: zahlen })
  ansicht.value = 'ergebnis'
}
async function nochmal() {
  await speichern({ kontrolleSamen: kSamen.value + 1 })
  kontrolleStarten()
}
const stufeText = { gut: 'Gut', fast: 'Fast', noch: 'Noch üben' } as const
</script>

<template>
  <div v-if="lektion && lauf" class="lern" :class="fach ? farbKlasse(fach.farbe) : ''" :style="fach ? farbStil(fach.farbe) : undefined">
    <Krumen :weg="weg" />
    <div class="lern__kopf">
      <div class="lern__fach">{{ fach?.name }} · {{ lektion.klasse }} · {{ niveauName }}</div>
      <h1 class="lern__titel">{{ lektion.name }}</h1>
    </div>

    <!-- Übersicht -->
    <template v-if="ansicht === 'uebersicht'">
      <h2 class="lern__h2">Übersicht</h2>
      <div class="lern__kacheln">
        <button v-for="(s, i) in schritte" :key="s.id" type="button" class="kachel" :class="{ 'kachel--fertig': schrittFertig(i) }" @click="oeffneSchritt(i)">
          <span class="kachel__art">Schritt {{ i + 1 }}</span>
          <span class="kachel__titel">{{ s.titel }}</span>
          <span class="kachel__punkte" aria-hidden="true"><i v-for="st in s.stationen" :key="st.id" :class="{ an: stationFertig(st) }" /></span>
          <span class="kachel__unten">{{ s.stationen.filter(stationFertig).length }} von {{ s.stationen.length }} Stationen</span>
        </button>
        <button v-if="!vorschau" type="button" class="kachel kachel--kontrolle" :class="{ 'kachel--fertig': kontrolleGeschafft, 'kachel--zu': !alleSchritte && !lehrpersonModus }" :disabled="!alleSchritte && !lehrpersonModus" @click="kontrolleStarten">
          <span class="kachel__art">Schritt {{ schritte.length + 1 }} · Lernkontrolle</span>
          <span class="kachel__titel">Kannst du alles?</span>
          <span class="kachel__unten">{{ alleSchritte ? (lauf.kontrolleErgebnis ? (kontrolleGeschafft ? 'Geschafft' : 'Nochmal versuchen') : 'Bereit') : 'Zuerst alle Schritte machen' }}</span>
        </button>
      </div>
    </template>

    <!-- Station -->
    <template v-else-if="ansicht === 'station'">
      <div class="lern__lauf">
        <div class="lern__art">Schritt {{ schrittNr + 1 }} · {{ lernzielName(schritte[schrittNr].lernziel) }}</div>
        <ol class="lern__punkte" :aria-label="`Station ${stationNr + 1} von ${schritte[schrittNr].stationen.length}`">
          <li v-for="(st, i) in schritte[schrittNr].stationen" :key="st.id" :class="{ jetzt: i === stationNr, da: stationFertig(st) }" />
        </ol>
        <h2 class="lern__h2">{{ station.titel }}</h2>
        <div v-if="station.erklaerung" :key="`e${key}`" class="lern__erkl">
          <ErklaerungsKarten :erklaerung="station.erklaerung" :faktor="1" :ohne-sperre="lehrpersonModus" @fertig="erklaerungFertig" />
        </div>
        <section v-else-if="station.teile || station.beobachten" :key="`t${key}`" class="lern__aufgabe">
          <p v-if="station.intro" class="lern__intro">{{ station.intro }}</p>
          <BeobachtenStation v-if="station.beobachten" :daten="station.beobachten" @fertig="teileFertig" />
          <TeileAufgabe v-else-if="station.teile" :teile="{ teile: station.teile }" @fertig="teileFertig" />
          <div v-if="ergebnis" class="lern__rueck" :class="ergebnis.ok ? 'lern__rueck--ok' : 'lern__rueck--nein'" role="status">
            <b>{{ ergebnis.ok ? 'Geschafft!' : 'Fast.' }}</b>
            <span>{{ ergebnis.ok ? 'Alle Teile stimmen.' : 'Bei einigen Teilen hast du die Lösung gesehen.' }}</span>
            <button type="button" class="lern__weiter" @click="naechste">Weiter</button>
          </div>
        </section>
        <footer class="lern__unten">
          <button type="button" class="lern__zweit" @click="ansicht = 'uebersicht'">Zur Übersicht</button>
          <button v-if="stationNr > 0" type="button" class="lern__zweit" @click="zurueckStation">Zurück</button>
          <button v-if="lehrpersonModus" type="button" class="lern__zweit" @click="erklaerungFertig">Station überspringen (Lehrperson)</button>
        </footer>
      </div>
    </template>

    <!-- Lernkontrolle -->
    <template v-else-if="ansicht === 'kontrolle'">
      <div class="lern__lauf">
        <div class="lern__art">Lernkontrolle · Aufgabe {{ kNr + 1 }} von {{ kAufgaben.length }}</div>
        <h2 class="lern__h2">{{ kAufgabe.titel }}</h2>
        <section :key="`k${key}`" class="lern__aufgabe">
          <p v-if="kAufgabe.intro" class="lern__intro">{{ kAufgabe.intro }}</p>
          <TeileAufgabe :teile="{ teile: kAufgabe.teile }" @fertig="kTeileFertig" />
          <div v-if="kFertigAufgabe" class="lern__rueck" :class="kErgebnisse[kErgebnisse.length - 1].ok ? 'lern__rueck--ok' : 'lern__rueck--nein'" role="status">
            <b>{{ kErgebnisse[kErgebnisse.length - 1].ok ? 'Geschafft!' : 'Fast.' }}</b>
            <button type="button" class="lern__weiter" @click="kWeiter">{{ kNr < kAufgaben.length - 1 ? 'Weiter' : 'Auswerten' }}</button>
          </div>
        </section>
        <footer class="lern__unten"><button type="button" class="lern__zweit" @click="ansicht = 'uebersicht'">Abbrechen</button></footer>
      </div>
    </template>

    <!-- Auswertung -->
    <template v-else>
      <h2 class="lern__h2">Deine Auswertung</h2>
      <ul class="lern__erg">
        <li v-for="s in schritte" :key="s.id" class="lern__ergzeile" :class="`lern__ergzeile--${lauf.kontrolleErgebnis?.[s.lernziel]}`">
          <span>{{ lernzielName(s.lernziel) }}</span>
          <b>{{ stufeText[lauf.kontrolleErgebnis?.[s.lernziel] ?? 'noch'] }}</b>
          <span class="lern__klein">{{ lauf.kontrolleZahlen?.[s.lernziel]?.richtig }} von {{ lauf.kontrolleZahlen?.[s.lernziel]?.gesamt }} Aufgaben richtig</span>
        </li>
      </ul>
      <footer class="lern__unten">
        <button type="button" class="lern__zweit" @click="nochmal">Nochmal mit neuen Zahlen</button>
        <button type="button" class="lern__weiter" @click="ansicht = 'uebersicht'">Zur Übersicht</button>
      </footer>
    </template>
  </div>
  <p v-else-if="geladen" class="lern__leer">Diese Lektion gibt es nicht.</p>
</template>

<style scoped>
.lern { display: flex; flex-direction: column; gap: 14px; width: 100%; max-width: 980px; margin: 0 auto; }
.lern__fach { color: var(--farbe-text-leise); font-size: var(--text-normal); font-weight: 600; }
.lern__titel { margin: 0; }
.lern__h2 { margin: 6px 0; }
.lern__kacheln { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; }
.kachel { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; min-height: 170px; padding: 16px; border-radius: var(--radius-kachel); border: 2px solid var(--thema-rand); background: var(--thema-flaeche); color: inherit; font: inherit; text-align: center; cursor: pointer; }
.kachel:hover:not(:disabled) { transform: translateY(-2px); }
.kachel--fertig { border-color: var(--aufg-richtig); }
.kachel--zu { opacity: 0.55; cursor: not-allowed; }
.kachel__art { font-size: var(--text-normal); opacity: 0.75; font-weight: 600; }
.kachel__titel { font-size: 22px; font-weight: 800; }
.kachel__unten { font-size: var(--text-normal); opacity: 0.8; }
.kachel__punkte { display: flex; gap: 6px; }
.kachel__punkte i { width: 12px; height: 12px; border-radius: 50%; border: 2px solid var(--thema-rand); }
.kachel__punkte i.an { background: var(--aufg-richtig); border-color: var(--aufg-richtig); }
.lern__lauf { display: flex; flex-direction: column; gap: 12px; }
.lern__art { font-weight: 700; opacity: 0.8; }
.lern__punkte { list-style: none; margin: 0; padding: 0; display: flex; gap: 8px; }
.lern__punkte li { width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--thema-rand); transition: background 0.3s, transform 0.3s; }
.lern__punkte li.da { background: var(--aufg-richtig); border-color: var(--aufg-richtig); }
.lern__punkte li.jetzt { background: var(--aufg-gold-1); border-color: var(--aufg-gold-1); transform: scale(1.3); }
.lern__erkl, .lern__aufgabe { padding: 14px; border-radius: var(--radius-kachel); background: var(--thema-flaeche); border: 2px solid var(--thema-rand); }
.lern__intro { margin: 0 0 12px; font-size: 21px; font-weight: 600; line-height: 1.4; }
.lern__rueck { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 14px; padding: 12px 16px; border-radius: 12px; border: 2px solid; animation: lern-rein 0.4s ease-out; }
.lern__rueck--ok { border-color: var(--aufg-richtig); background: color-mix(in srgb, var(--aufg-richtig) 18%, transparent); }
.lern__rueck--nein { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); }
.lern__rueck b { font-size: 22px; }
.lern__weiter { margin-left: auto; height: 52px; padding: 0 26px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); }
.lern__unten { display: flex; gap: 10px; justify-content: space-between; flex-wrap: wrap; }
.lern__zweit { height: 48px; padding: 0 18px; border-radius: 12px; border: 2px solid var(--thema-rand); background: transparent; color: inherit; font: inherit; font-size: 18px; font-weight: 600; cursor: pointer; }
.lern__erg { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.lern__ergzeile { display: grid; grid-template-columns: 1fr auto; gap: 4px 12px; padding: 14px 16px; border-radius: var(--radius-kachel); border: 2px solid var(--thema-rand); background: var(--thema-flaeche); font-size: 20px; }
.lern__ergzeile--gut { border-color: var(--aufg-richtig); }
.lern__ergzeile--noch { border-color: var(--aufg-falsch-rand); }
.lern__klein { grid-column: 1 / -1; font-size: 16px; opacity: 0.75; }
.lern__leer { text-align: center; }
@keyframes lern-rein { from { opacity: 0; transform: translateY(8px); } }
@media (max-width: 760px) { .lern__intro { font-size: 18px; } .lern__weiter { width: 100%; margin-left: 0; } }
@media (prefers-reduced-motion: reduce) { .lern__rueck { animation: none; } }
</style>

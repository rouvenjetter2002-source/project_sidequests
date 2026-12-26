<script setup lang="ts">
/*
  Prüfung am Gerät: Startseite mit den Regeln, alle 10 Aufgaben auf einem Blatt, Abgeben. Nach der Rückgabe das Ergebnis.
  Jede Antwort wird gleich gespeichert, ein Neuladen verliert nichts. Während der Prüfung gibt es keine Tipps und kein Richtig oder Falsch.
  «/schueler/pruefung/probe» ist nur für Lehrpersonen: dieselbe Prüfung zum Ausprobieren, ohne Speichern.
*/
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { aktuelleLehrperson, pruefungBeginnen, pruefungBlattLaden, pruefungSichern, istBeantwortet, punkteText, type Niveau, type ProFrage, type PruefungBlatt } from '../api'
import AppModal from '../components/ui/AppModal.vue'
import PruefungErgebnis from '../components/schueler/PruefungErgebnis.vue'
import PruefungAufgabe from '../components/schueler/PruefungAufgabe.vue'
import { liveStand } from '../composables/liveStand'
import { pruefungGelesenMerken } from '../composables/pruefungGelesen'
import { usePruefungWeg } from '../composables/pruefungWeg'

const route = useRoute()
const router = useRouter()
const id = String(route.params.pruefungId)
const probe = id === 'probe'
const SPEICHER = `sidequests-pruefung-${id}`

const blatt = ref<PruefungBlatt | null>(null)
const laedt = ref(true)
const fehler = ref('')
const antworten = ref<ProFrage<string>>({})
const beschaeftigt = ref(false)
const ende = ref(0)
const jetzt = ref(Date.now())
const weg = { anzahl: 0, sekunden: 0 }

/* ---------- Laden ---------- */
async function probeBauen(): Promise<PruefungBlatt | null> {
  if (!(await aktuelleLehrperson().catch(() => null))) return null
  const { pruefungenBauen, pruefungVorlage } = await import('../api/pruefungFragen')
  const vorlage = pruefungVorlage(String(route.query.vorlage ?? 'm6-1'))
  const niveau = (['leicht', 'mittel', 'schwer'] as Niveau[]).find((n) => n === route.query.niveau) ?? 'mittel'
  if (!vorlage) return null
  const fragen = pruefungenBauen(vorlage.id, [niveau], Math.floor(Math.random() * 1e9))[0]
  return { id, titel: `${vorlage.name}, ${vorlage.klasse}`, minuten: 45, tabHinweis: true, stand: 'neu', anzahl: fragen.length, fragen: fragen.map((f) => f.frage), antworten: {}, restSekunden: 45 * 60, wegAnzahl: 0, wegSekunden: 0, loesungen: fragen.map((f) => f.loesung), punkte: {}, kommentare: {} }
}
function uebernehmen(neu: PruefungBlatt | null) {
  blatt.value = neu
  if (neu?.stand === 'zurueck' && neu.fragen.length) pruefungGelesenMerken(id)
  if (neu?.stand !== 'offen') return
  ende.value = Date.now() + neu.restSekunden * 1000
  weg.anzahl = Math.max(weg.anzahl, neu.wegAnzahl)
  weg.sekunden = Math.max(weg.sekunden, neu.wegSekunden)
}
async function laden() {
  fehler.value = ''
  try {
    const neu = probe ? await probeBauen() : await pruefungBlattLaden(id)
    if (neu?.stand === 'offen') {
      /* Was vor dem Neuladen nicht mehr gespeichert werden konnte, liegt noch auf dem Gerät */
      antworten.value = { ...neu.antworten, ...lokalLesen() }
      if (Object.keys(lokalLesen()).length) bald()
    }
    uebernehmen(neu)
    wegZaehler.geoeffnet()
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Die Prüfung konnte nicht geladen werden.'
  } finally {
    laedt.value = false
  }
}

/* ---------- Speichern ---------- */
function lokalLesen(): ProFrage<string> {
  try { return JSON.parse(localStorage.getItem(SPEICHER) ?? '{}') as ProFrage<string> } catch { return {} }
}
function lokalMerken(offen: boolean) {
  if (probe) return
  try {
    if (offen) localStorage.setItem(SPEICHER, JSON.stringify(antworten.value))
    else localStorage.removeItem(SPEICHER)
  } catch { /* dann zählt nur die Datenbank */ }
}
const gespeichert = ref<'ja' | 'laeuft' | 'nein'>('ja')
let uhrSichern = 0
let sichertGerade: Promise<void> | null = null
let geaendert = false
function bald(ms = 900) {
  geaendert = true
  gespeichert.value = gespeichert.value === 'nein' ? 'nein' : 'laeuft'
  window.clearTimeout(uhrSichern)
  uhrSichern = window.setTimeout(() => void sichern(), ms)
}
async function sichern() {
  if (probe) { geaendert = false; gespeichert.value = 'ja'; return }
  if (sichertGerade || !geaendert || blatt.value?.stand !== 'offen') return
  geaendert = false
  sichertGerade = (async () => {
    try {
      const ok = await pruefungSichern(id, { ...antworten.value }, weg)
      if (!geaendert) { gespeichert.value = 'ja'; lokalMerken(false) }
      if (!ok) await standHolen()
    } catch {
      gespeichert.value = 'nein'
      bald(4_000)
    }
  })()
  await sichertGerade
  sichertGerade = null
  if (geaendert && gespeichert.value !== 'nein') bald(300)
}
function antworte(kennung: number, wert: string) {
  antworten.value = { ...antworten.value, [kennung]: wert }
  lokalMerken(true)
  bald()
}

/* ---------- Ablauf ---------- */
async function beginnen() {
  if (beschaeftigt.value) return
  beschaeftigt.value = true
  fehler.value = ''
  try {
    if (probe) uebernehmen({ ...blatt.value!, stand: 'offen' })
    else {
      await pruefungBeginnen(id)
      uebernehmen(await pruefungBlattLaden(id))
    }
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  } finally {
    beschaeftigt.value = false
  }
}
/** Hat die Lehrperson beendet, Zeit gegeben oder zurückgegeben? */
async function standHolen() {
  if (probe || !blatt.value) return
  const neu = await pruefungBlattLaden(id).catch(() => undefined)
  if (neu) uebernehmen(neu)
}
const fragtAbgeben = ref(false)
async function abgeben() {
  if (beschaeftigt.value || blatt.value?.stand !== 'offen') return
  beschaeftigt.value = true
  fehler.value = ''
  window.clearTimeout(uhrSichern)
  try {
    if (probe) {
      const { vorschlag } = await import('../api/pruefungFragen')
      const b = blatt.value
      const punkte: ProFrage<number> = {}
      b.fragen.forEach((f, i) => { punkte[i] = vorschlag(b.loesungen[i], f.punkte, antworten.value[i] ?? '').punkte ?? (f.art === 'text' ? 0 : f.punkte) })
      blatt.value = { ...b, stand: 'zurueck', antworten: { ...antworten.value }, punkte, kommentare: Object.fromEntries(b.fragen.flatMap((f, i) => (f.art === 'text' ? [[i, 'Probe: Begründungen bewertest du selbst. Hier zählen sie 0 Punkte.']] : []))) }
    } else {
      await sichertGerade
      await pruefungSichern(id, { ...antworten.value }, weg, true)
      geaendert = false
      lokalMerken(false)
      blatt.value = { ...blatt.value, stand: 'abgegeben' }
    }
    fragtAbgeben.value = false
    wegZaehler.vergessen()
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Das Abgeben hat nicht geklappt.'
    bald(4_000)
  } finally {
    beschaeftigt.value = false
  }
}

const offen = computed(() => blatt.value?.stand === 'offen')
const rest = computed(() => Math.max(0, Math.floor((ende.value - jetzt.value) / 1000)))
const restText = computed(() => (rest.value > 60 ? `Noch ${Math.ceil(rest.value / 60)} Min.` : `Noch ${rest.value} Sek.`))
const wegZaehler = usePruefungWeg(id, () => offen.value && blatt.value?.tabHinweis === true, (sekunden) => {
  weg.anzahl += 1
  weg.sekunden += sekunden
  bald(200)
})

const fragen = computed(() => blatt.value?.fragen ?? [])
/** Wie auf einem Blatt: links die erste Hälfte, rechts die zweite */
const spalten = computed(() => { const l = fragen.value.map((f, i) => ({ f, i })), h = Math.ceil(l.length / 2); return [l.slice(0, h), l.slice(h)] })
const unfertig = computed(() => fragen.value.map((_, i) => i).filter((i) => !istBeantwortet(fragen.value[i], antworten.value[i])))
const zeige = (i: number) => document.getElementById(`aufgabe-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
/* Beim Start und nach dem Abgeben oben beginnen. Am Computer scrollt der äussere Rahmen, am Handy das Fenster. */
watch(() => blatt.value?.stand, () => { document.querySelector('.aussen')?.scrollTo({ top: 0 }); window.scrollTo({ top: 0 }) }, { flush: 'post' })
watch(offen, (an) => { liveStand.value = an ? 'Prüfung' : null })

let uhr = 0
let uhrStand = 0
onMounted(() => {
  void laden()
  uhr = window.setInterval(() => {
    jetzt.value = Date.now()
    if (offen.value && ende.value && rest.value === 0) void abgeben()
  }, 1_000)
  uhrStand = window.setInterval(() => { if (!document.hidden && !beschaeftigt.value && (offen.value || blatt.value?.stand === 'abgegeben')) void standHolen() }, 15_000)
})
onBeforeUnmount(() => {
  window.clearInterval(uhr)
  window.clearInterval(uhrStand)
  window.clearTimeout(uhrSichern)
  void sichern()
  liveStand.value = null
})
/* Die Probe führt dorthin zurück, wo die Lehrperson sie geöffnet hat (zum Beispiel «Lernen») */
const verlassen = () => (probe && window.history.state?.back ? router.back() : router.push(probe ? '/lehrperson/testen' : '/schueler'))
</script>

<template>
  <div class="pr" :class="{ 'pr--blatt': offen }">
    <p v-if="laedt" class="pr__karte">Die Prüfung wird geladen …</p>
    <section v-else-if="!blatt" class="pr__karte pr__mitte">
      <h1>{{ fehler ? 'Das hat nicht geklappt' : 'Diese Prüfung gibt es nicht' }}</h1>
      <p v-if="fehler">{{ fehler }}</p>
      <button type="button" class="st-knopf" @click="fehler ? laden() : verlassen()">{{ fehler ? 'Nochmals versuchen' : 'Zurück' }}</button>
    </section>

    <section v-else-if="blatt.stand === 'neu'" class="pr__karte pr__start">
      <p class="pr__klein">Prüfung</p>
      <h1>{{ blatt.titel }}</h1>
      <ul>
        <li><b>{{ blatt.anzahl }} Aufgaben</b>, <b>{{ blatt.minuten }} Minuten</b>. Die Zeit läuft, sobald du startest.</li>
        <li>Alle Aufgaben stehen auf einem Blatt. Du kannst sie in beliebiger Reihenfolge lösen.</li>
        <li>Notizen und Rechnungen schreibst du auf dein Prüfungsblatt aus Papier. Schreibe deinen Namen darauf.</li>
        <li>Jede richtige Aufgabe gibt 1 Punkt. Steht «Mit Rechenweg», gehört auch der Rechenweg aufs Papier.</li>
        <li>Es gibt keine Tipps. Du kannst alle Antworten ändern, bis du abgibst.</li>
        <li>Deine Antworten werden laufend gespeichert.</li>
        <li v-if="blatt.tabHinweis">Bleib auf dieser Seite. Deine Lehrperson sieht, wie oft und wie lange du sie verlässt. Was du dort machst, sieht sie nicht.</li>
      </ul>
      <p v-if="fehler" class="st-meldung st-meldung--tipp" role="alert">{{ fehler }}</p>
      <div class="st-knoepfe"><button type="button" class="st-knopf" :disabled="beschaeftigt" @click="beginnen">Prüfung starten</button></div>
    </section>

    <template v-else-if="offen">
      <header class="pr__kopf">
        <span class="pr__titel">{{ blatt.titel }}</span>
        <span class="pr__gespeichert" :class="{ 'pr__gespeichert--nein': gespeichert === 'nein' }" role="status">{{ probe ? 'Probe, nichts wird gespeichert' : { ja: 'Gespeichert', laeuft: 'Speichert …', nein: 'Nicht gespeichert, prüfe das Internet' }[gespeichert] }}</span>
        <span class="pr__geloest">{{ fragen.length - unfertig.length }} von {{ fragen.length }} gelöst</span>
        <span class="pr__zeit" :class="{ 'pr__zeit--knapp': rest <= 300 }">{{ restText }}</span>
      </header>
      <div class="pr__blatt">
        <div v-for="(spalte, s) in spalten" :key="s" class="pr__spalte">
          <section v-for="{ f, i } in spalte" :id="`aufgabe-${i}`" :key="i" class="pr__aufgabe" :aria-label="`Aufgabe ${i + 1}`">
          <h2 class="pr__fragetitel"><span class="pr__nr" :class="{ 'pr__nr--fertig': istBeantwortet(f, antworten[i]) }">{{ i + 1 }}</span><b>{{ f.titel }}</b><small>{{ punkteText(f.punkte) }}</small></h2>
          <PruefungAufgabe :aufgabe="f" :model-value="antworten[i] ?? ''" @update:model-value="antworte(i, $event)" />
          </section>
        </div>
      </div>
      <section class="pr__karte pr__schluss">
        <p v-if="!unfertig.length">Du hast alle Aufgaben gelöst. Schau nochmals alles durch.</p>
        <template v-else>
          <p>Hier fehlt noch etwas:</p>
          <div class="pr__fehlt"><button v-for="i in unfertig" :key="i" type="button" class="st-knopf st-knopf--zweit" @click="zeige(i)">Aufgabe {{ i + 1 }}</button></div>
        </template>
        <p v-if="fehler" class="st-meldung st-meldung--tipp" role="alert">{{ fehler }}</p>
        <button type="button" class="st-knopf" :disabled="beschaeftigt" @click="fragtAbgeben = true">Prüfung abgeben</button>
      </section>
      <AppModal v-model:offen="fragtAbgeben" titel="Prüfung abgeben?">
        <p>Danach kannst du nichts mehr ändern.</p>
        <p v-if="unfertig.length">{{ unfertig.length === 1 ? 'Eine Aufgabe ist' : `${unfertig.length} Aufgaben sind` }} noch nicht fertig.</p>
        <div class="st-knoepfe pr__fragt">
          <button type="button" class="st-knopf" :disabled="beschaeftigt" @click="abgeben">Ja, abgeben</button>
          <button type="button" class="st-knopf st-knopf--zweit" @click="fragtAbgeben = false">Nochmals anschauen</button>
        </div>
      </AppModal>
    </template>

    <section v-else-if="blatt.stand === 'abgegeben' || !blatt.fragen.length" class="pr__karte pr__mitte">
      <h1>Abgegeben</h1>
      <p>Deine Lehrperson korrigiert die Prüfung. Danach siehst du hier deine Punkte und die Rückmeldungen.</p>
      <button type="button" class="st-knopf" @click="verlassen">Zur Startseite</button>
    </section>

    <section v-else class="pr__karte">
      <PruefungErgebnis :blatt="blatt" />
      <button type="button" class="st-knopf" @click="verlassen">{{ probe ? 'Probe beenden' : 'Zur Startseite' }}</button>
    </section>
  </div>
</template>

<style scoped>
.pr { display: flex; flex-direction: column; gap: 16px; width: min(900px, 100%); margin: 0 auto; padding: 12px 0 32px; }
.pr h1 { margin: 0; font-size: 30px; line-height: 1.2; }
.pr p { margin: 0; }
.pr__karte { display: flex; flex-direction: column; gap: 24px; padding: 28px 32px; border-radius: 12px; background: var(--aufg-karte); box-shadow: var(--aufg-buehne-schatten); font-size: 21px; line-height: 1.45; }
.pr__karte > .st-knopf { align-self: flex-start; }
.pr__mitte { align-items: center; text-align: center; padding-block: 56px; }
.pr__mitte > .st-knopf { align-self: center; }
.pr__start ul { margin: 0; padding-left: 24px; display: flex; flex-direction: column; gap: 10px; }
.pr__klein { font-size: 17px; font-weight: 600; color: var(--aufg-text-leise); }
.pr__start { gap: 18px; }
.pr__kopf { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 16px; padding: 10px 0; background: var(--seite-verlauf); font-weight: 700; }
.pr__titel { flex: 1; min-width: 0; font-size: 20px; }
.pr__gespeichert { font-size: 16px; font-weight: 600; color: var(--aufg-text-leise); }
.pr__gespeichert--nein { color: var(--aufg-gold-text); }
.pr__zeit { padding: 6px 14px; border-radius: 10px; background: var(--aufg-zweit-flaeche); font-size: 19px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.pr__zeit--knapp { background: var(--aufg-falsch-hinter); }
.pr--blatt { width: min(1320px, 100%); }
.pr__geloest { font-size: 17px; white-space: nowrap; }
/* Ein Blatt mit zwei Spalten, am Handy eine */
.pr__blatt { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border-radius: 12px; background: var(--aufg-karte); box-shadow: var(--aufg-buehne-schatten); }
.pr__aufgabe { display: flex; flex-direction: column; gap: 14px; min-width: 0; padding: 24px 28px; border-top: 1px solid var(--aufg-chip-rand); scroll-margin-top: 76px; }
.pr__spalte { min-width: 0; }
.pr__aufgabe:first-child { border-top: 0; }
.pr__spalte + .pr__spalte { border-left: 1px solid var(--aufg-chip-rand); }
.pr__aufgabe :deep(.pt__frage) { font-size: 20px; }
.pr__fragetitel { display: flex; align-items: center; gap: 12px; margin: 0; font-size: 21px; line-height: 1.25; color: var(--aufg-gold-text); }
.pr__fragetitel b { flex: 1; min-width: 0; }
.pr__fragetitel small { font-size: 16px; font-weight: 600; white-space: nowrap; color: var(--aufg-text-leise); }
.pr__nr { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border: var(--st-rand) solid var(--aufg-chip-rand); border-radius: 10px; background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); font-size: 18px; font-weight: 700; }
.pr__nr--fertig { background: var(--st-jedes); }
.pr__schluss { gap: 16px; }
.pr__fehlt { display: flex; flex-wrap: wrap; gap: 10px; }
p + .pr__fragt { margin-top: 16px; }
@media (max-width: 760px) {
  .pr { gap: 12px; }
  .pr__karte { padding: 18px 16px; font-size: 18px; gap: 20px; }
  .pr__kopf { flex-wrap: wrap; gap: 4px 12px; }
  .pr__titel { flex: 1 1 100%; font-size: 17px; }
  .pr__gespeichert { flex: 1; font-size: 15px; }
  .pr__geloest { font-size: 15px; }
  .pr__fragt { flex-direction: column; align-items: stretch; }
  .pr__blatt { grid-template-columns: minmax(0, 1fr); }
  .pr__aufgabe { padding: 18px 16px; scroll-margin-top: 124px; }
  .pr__spalte + .pr__spalte { border-left: 0; border-top: 1px solid var(--aufg-chip-rand); }
  .pr__aufgabe :deep(.pt__frage) { font-size: 18px; }
  .pr__fragetitel { font-size: 19px; }
}
</style>

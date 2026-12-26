<script setup lang="ts">
/* Prüfungen einer Klasse: Liste, neue Prüfung starten, zuschauen, korrigieren und zurückgeben. Keine Noten, nur Punkte. */
import { computed, ref, watch } from 'vue'
import { useAuffrischen } from '../../composables/auffrischen'
import AppBadge from '../ui/AppBadge.vue'
import AppButton from '../ui/AppButton.vue'
import AppMenue, { type MenuePunkt } from '../ui/AppMenue.vue'
import AppModal from '../ui/AppModal.vue'
import HubLaden from './HubLaden.vue'
import HubPruefungKorrektur from './HubPruefungKorrektur.vue'
import HubPruefungStarten from './HubPruefungStarten.vue'
import { anzeigename, hubPruefungAktion, hubPruefungBlaetterLaden, hubPruefungenLaden, hubPruefungKorrigieren, hubPruefungOeffnen, istBeantwortet, punkteMax, zielStand, ZIEL_ZEICHEN, type HubKlasse, type HubPruefung, type HubPruefungBlatt, type ProFrage, type PruefungAktion } from '../../api'
import { vorschlag } from '../../api/pruefungFragen'

const props = defineProps<{ klasse: HubKlasse }>()
const liste = ref<HubPruefung[]>([])
const laedt = ref(true)
const ladeFehler = ref('')
const fehler = ref('')
const neu = ref(false)
const offenId = ref<string | null>(null)
const blaetter = ref<HubPruefungBlatt[] | null>(null)
const kindId = ref<string | null>(null)
const offene = computed(() => liste.value.find((p) => p.id === offenId.value) ?? null)
const blatt = computed(() => blaetter.value?.find((b) => b.schuelerId === kindId.value) ?? null)

async function laden(leise = false) {
  const klasse = props.klasse.id
  const id = offenId.value
  if (!leise) ladeFehler.value = ''
  try {
    const [p, b] = await Promise.all([hubPruefungenLaden(klasse), id ? hubPruefungBlaetterLaden(id) : null])
    if (klasse !== props.klasse.id) return
    liste.value = p
    /* Beim Korrigieren nicht überschreiben, was gerade getippt wird */
    if (id === offenId.value && !kindId.value) blaetter.value = b
  } catch (e) {
    if (klasse === props.klasse.id && !leise) ladeFehler.value = e instanceof Error ? e.message : 'Die Prüfungen konnten nicht geladen werden.'
  } finally {
    if (klasse === props.klasse.id) laedt.value = false
  }
}
useAuffrischen(() => (neu.value || kindId.value ? undefined : laden(true)), 8_000)
watch(() => props.klasse.id, () => { laedt.value = true; liste.value = []; schliessen(); neu.value = false; void laden() }, { immediate: true })

function oeffnen(id: string) { offenId.value = id; blaetter.value = null; neu.value = false; void laden() }
function schliessen() { offenId.value = null; blaetter.value = null; kindId.value = null; fehler.value = '' }

const datum = (iso: string) => new Date(iso).toLocaleDateString('de-CH', { day: 'numeric', month: 'long', year: 'numeric' })
const standListe = (p: HubPruefung) => (p.zurueck ? 'Zurückgegeben' : p.beendet ? 'Zum Korrigieren' : 'Läuft')

/* ---------- Ein Schüler in der Tabelle ---------- */
const fertig = (b: HubPruefungBlatt) => !!b.abgegeben || (!!b.angefangen && b.restSekunden === 0)
const beantwortet = (b: HubPruefungBlatt) => b.fragen.filter((f, i) => istBeantwortet(f, b.antworten[i])).length
const min = (sekunden: number) => (sekunden < 60 ? `${sekunden} Sek.` : `${Math.round(sekunden / 60)} Min.`)
function standKind(b: HubPruefungBlatt): string {
  if (!b.angefangen) return offene.value?.beendet ? 'Nicht geschrieben' : 'Noch nicht gestartet'
  if (fertig(b) || offene.value?.beendet) return 'Abgegeben'
  return `Schreibt, ${beantwortet(b)} von ${b.fragen.length} Aufgaben, noch ${min(b.restSekunden)}`
}
/** Punkte der Lehrperson, sonst der Vorschlag der Seite. «null»: noch nicht bewertet (Begründung oder Rechenweg) */
const punkteVon = (b: HubPruefungBlatt, i: number) => b.punkte[i] ?? vorschlag(b.loesungen[i], b.fragen[i].punkte, b.antworten[i] ?? '').punkte
const endPunkte = (b: HubPruefungBlatt): ProFrage<number> => Object.fromEntries(b.fragen.map((_, i) => [i, punkteVon(b, i) ?? 0]))
const offeneVon = (b: HubPruefungBlatt) => b.fragen.filter((_, i) => punkteVon(b, i) === null).length
const zielVon = (b: HubPruefungBlatt, i: number) => { const p = punkteVon(b, i); return p === null ? 'offen' : zielStand(p, b.fragen[i].punkte) }
const ZIEL_TEXT = { ganz: 'erreicht', halb: 'teilweise erreicht', null: 'noch nicht erreicht', offen: 'noch nicht bewertet' }
const nochOffen = computed(() => zumKorrigieren.value.reduce((s, b) => s + offeneVon(b), 0))
const summe = (b: HubPruefungBlatt) => Object.values(endPunkte(b)).reduce((s, n) => s + n, 0)
const NIVEAU = { leicht: 'Leicht', mittel: 'Mittel', schwer: 'Schwer' }
const zumKorrigieren = computed(() => (blaetter.value ?? []).filter((b) => b.angefangen && (fertig(b) || offene.value?.beendet)))
function schritt(r: 1 | -1) {
  const l = zumKorrigieren.value
  const i = l.findIndex((b) => b.schuelerId === kindId.value) + r
  if (i < 0 || i >= l.length) korrekturZu()
  else kindId.value = l[i].schuelerId
}
function korrekturZu() { kindId.value = null }
function gespeichert(id: string, punkte: ProFrage<number>, kommentare: ProFrage<string>) {
  blaetter.value = (blaetter.value ?? []).map((b) => (b.schuelerId === id ? { ...b, punkte, kommentare } : b))
}

/* ---------- Beenden, zurückgeben, löschen ---------- */
type Frage = 'beenden' | 'zurueck' | 'loeschen'
const fragt = ref<Frage | null>(null)
const fragtOffen = computed({ get: () => fragt.value !== null, set: (v) => { if (!v) fragt.value = null } })
const beschaeftigt = ref(false)
const TEXTE: Record<Frage, { titel: string; text: string; knopf: string }> = {
  beenden: { titel: 'Prüfung beenden?', text: 'Alle geben sofort ab. Danach kann niemand mehr schreiben.', knopf: 'Ja, beenden' },
  zurueck: { titel: 'Prüfung zurückgeben?', text: 'Alle sehen ihre Punkte, die Lösungen und deine Kommentare. Es werden die Punkte übernommen, die jetzt in der Liste stehen.', knopf: 'Ja, zurückgeben' },
  loeschen: { titel: 'Prüfung löschen?', text: 'Alle Antworten, Punkte und Kommentare werden für immer gelöscht, auch bei den Schülern.', knopf: 'Ja, löschen' },
}
async function tun(aktion: () => Promise<void>) {
  if (beschaeftigt.value) return
  beschaeftigt.value = true
  fehler.value = ''
  try {
    await aktion()
    await laden(true)
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  } finally {
    beschaeftigt.value = false
    fragt.value = null
  }
}
const aktion = (a: PruefungAktion) => tun(async () => {
  const id = offenId.value!
  /* Vor der Rückgabe stehen für jeden Schüler alle Punkte fest */
  if (a === 'zurueck') for (const b of (blaetter.value ?? []).filter((x) => x.angefangen)) await hubPruefungKorrigieren(id, b.schuelerId, endPunkte(b), b.kommentare)
  await hubPruefungAktion(id, a)
  if (a === 'loeschen') schliessen()
})
const punkte = computed<MenuePunkt[]>(() => [
  ...(offene.value?.zurueck ? [{ id: 'verstecken', text: 'Rückgabe zurücknehmen' }] : []),
  { id: 'loeschen', text: 'Löschen', icon: 'papierkorb', gefahr: true } satisfies MenuePunkt,
])
const menue = (id: string) => (id === 'verstecken' ? aktion('verstecken') : (fragt.value = 'loeschen'))
</script>

<template>
  <section class="pruefungen" aria-label="Prüfungen">
    <p v-if="ladeFehler" class="fehler" role="alert">{{ ladeFehler }}</p>
    <HubLaden v-else-if="laedt" text="Prüfungen werden geladen …" :anzahl="4" />
    <HubPruefungStarten v-else-if="neu" :klasse="klasse" @abbrechen="neu = false" @gestartet="oeffnen" />

    <HubPruefungKorrektur v-else-if="offene && blatt" :key="blatt.schuelerId" :pruefung-id="offene.id" :blatt="blatt" :zurueck="!!offene.zurueck" @schliessen="korrekturZu" @schritt="schritt" @gespeichert="(p, k) => gespeichert(blatt!.schuelerId, p, k)" />

    <template v-else-if="offene">
      <div class="zeile">
        <AppButton text="Alle Prüfungen" icon="winkel-links" variante="sekundaer" @click="schliessen" />
        <h2>{{ offene.titel }}</h2>
        <AppBadge :text="standListe(offene)" />
        <span class="knoepfe">
          <template v-if="!offene.beendet">
            <AppButton text="5 Minuten mehr" variante="sekundaer" :gesperrt="beschaeftigt" @click="aktion('mehrzeit')" />
            <AppButton text="Beenden" :gesperrt="beschaeftigt" @click="fragt = 'beenden'" />
          </template>
          <AppButton v-else-if="!offene.zurueck" text="Allen zurückgeben" :gesperrt="beschaeftigt || !blaetter" @click="fragt = 'zurueck'" />
          <AppMenue :punkte="punkte" label="Weitere Aktionen" @waehle="menue" />
        </span>
      </div>
      <p class="leise">{{ datum(offene.gestartet) }}, {{ offene.minuten }} Minuten. Wird am {{ datum(offene.loeschenAb) }} von selbst gelöscht.</p>
      <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
      <HubLaden v-if="!blaetter" text="Antworten werden geladen …" :anzahl="6" />
      <div v-else class="rahmen">
        <table>
          <thead><tr><th>Schüler</th><th>Niveau</th><th>Stand</th><th v-if="offene.tabHinweis">Seite verlassen</th><th>Punkte</th><th><span class="nur-vorlesen">Aktion</span></th></tr></thead>
          <tbody>
            <tr v-for="b in blaetter" :key="b.schuelerId">
              <th scope="row">{{ anzeigename(b) }}</th>
              <td data-titel="Niveau">{{ NIVEAU[b.niveau] }}</td>
              <td data-titel="Stand">{{ standKind(b) }}</td>
              <td v-if="offene.tabHinweis" data-titel="Seite verlassen">{{ b.wegAnzahl ? `${b.wegAnzahl}-mal, ${min(b.wegSekunden)}` : b.angefangen ? 'Nie' : '' }}</td>
              <td data-titel="Punkte"><template v-if="zumKorrigieren.includes(b)">{{ summe(b) }} von {{ punkteMax(b.fragen) }}<span v-if="offeneVon(b)" class="leise">&nbsp;({{ offeneVon(b) }} zu bewerten)</span></template></td>
              <td class="tun">
                <AppButton v-if="zumKorrigieren.includes(b)" :text="offene.zurueck ? 'Ansehen' : 'Korrigieren'" variante="sekundaer" groesse="klein" @click="kindId = b.schuelerId" />
                <AppButton v-if="b.angefangen && fertig(b) && !offene.beendet" text="Wieder öffnen" variante="sekundaer" groesse="klein" :gesperrt="beschaeftigt" @click="tun(() => hubPruefungOeffnen(offene!.id, b.schuelerId))" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <section v-if="zumKorrigieren.length" class="ziele" aria-label="Lernziele der Klasse">
        <h3>Lernziele</h3>
        <div class="rahmen">
          <table class="matrix">
            <thead><tr><th>Schüler</th><th v-for="(_, i) in zumKorrigieren[0].fragen" :key="i">{{ i + 1 }}</th></tr></thead>
            <tbody>
              <tr v-for="b in zumKorrigieren" :key="b.schuelerId">
                <th scope="row">{{ anzeigename(b) }}</th>
                <td v-for="(_, i) in b.fragen" :key="i"><span data-thema="schueler" class="ziel" :class="`ziel--${zielVon(b, i)}`" role="img" :aria-label="ZIEL_TEXT[zielVon(b, i)]">{{ zielVon(b, i) === 'offen' ? '?' : ZIEL_ZEICHEN[zielVon(b, i) as 'ganz'] }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="leise">✓ erreicht, 0.5 teilweise, ✗ noch nicht<template v-if="nochOffen">, ? noch nicht bewertet</template></p>
        <ol class="zielnamen"><li v-for="(f, i) in zumKorrigieren[0].fragen" :key="i">{{ f.titel }}: <b>{{ zumKorrigieren.filter((b) => zielVon(b, i) === 'ganz').length }} von {{ zumKorrigieren.length }}</b> erreicht</li></ol>
      </section>
    </template>

    <template v-else>
      <div class="zeile"><h2>Prüfungen</h2><span class="knoepfe"><AppButton text="Neue Prüfung" icon="plus" @click="neu = true" /></span></div>
      <p v-if="!liste.length" class="leise">Noch keine Prüfung. Die Schüler sehen eine Prüfung erst, wenn du sie startest.</p>
      <ul v-else class="liste">
        <li v-for="p in liste" :key="p.id">
          <button type="button" class="eintrag" @click="oeffnen(p.id)">
            <span class="eintrag__text"><b>{{ p.titel }}</b><span class="leise">{{ datum(p.gestartet) }}, {{ p.abgegeben }} von {{ p.kinder }} abgegeben</span></span>
            <AppBadge :text="standListe(p)" />
          </button>
        </li>
      </ul>
    </template>

    <AppModal eingebettet v-model:offen="fragtOffen" :titel="fragt ? TEXTE[fragt].titel : ''">
      <template v-if="fragt">
        <p>{{ TEXTE[fragt].text }}</p>
        <p v-if="fragt === 'zurueck' && nochOffen" class="achtung">{{ nochOffen === 1 ? 'Eine Antwort ist' : `${nochOffen} Antworten sind` }} noch nicht bewertet (Begründung oder Rechenweg) und {{ nochOffen === 1 ? 'zählt' : 'zählen' }} dann 0 Punkte.</p>
        <div class="knoepfe knoepfe--fenster">
          <AppButton text="Abbrechen" variante="sekundaer" @click="fragt = null" />
          <AppButton :text="TEXTE[fragt].knopf" :variante="fragt === 'loeschen' ? 'gefahr' : 'primaer'" :gesperrt="beschaeftigt" @click="aktion(fragt)" />
        </div>
      </template>
    </AppModal>
  </section>
</template>

<style scoped>
.pruefungen { display: grid; gap: var(--abstand-4); min-width: 0; }
h2, p { margin: 0; }
h2 { font-size: var(--text-gross); }
.zeile, .knoepfe { display: flex; flex-wrap: wrap; align-items: center; gap: var(--abstand-2) var(--abstand-3); }
.zeile .knoepfe { margin-inline-start: auto; }
.knoepfe--fenster { justify-content: flex-end; margin-top: var(--abstand-4); }
.leise { color: var(--farbe-text-leise); }
.fehler { color: var(--farbe-fehler); }
.liste { display: grid; gap: var(--abstand-2); margin: 0; padding: 0; list-style: none; }
.eintrag { display: flex; align-items: center; justify-content: space-between; gap: var(--abstand-3); width: 100%; min-height: 64px; padding: var(--abstand-3) var(--abstand-4); border: var(--linie-duenn) solid var(--farbe-rand); border-radius: var(--radius-flaeche); background: var(--flaeche-verlauf); color: inherit; font: inherit; text-align: left; cursor: pointer; }
.eintrag__text { display: grid; min-width: 0; }
.rahmen { border: var(--linie-duenn) solid var(--farbe-rand); border-radius: var(--radius-flaeche); background: var(--flaeche-verlauf); }
table { width: 100%; border-collapse: collapse; }
th, td { padding: var(--abstand-2) var(--abstand-3); text-align: left; }
thead th { color: var(--farbe-text-leise); font-size: var(--text-klein); }
tbody tr { border-top: var(--linie-duenn) solid var(--farbe-rand); }
tbody tr { height: 60px; }
.tun { text-align: right; }
.ziele { display: grid; gap: var(--abstand-3); min-width: 0; }
h3 { margin: 0; font-size: var(--text-gross); }
.matrix th:not(:first-child), .matrix td { text-align: center; }
.matrix tbody tr { height: 44px; }
.ziel { display: inline-grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; font-weight: 700; color: var(--aufg-frage-text); background: var(--aufg-falsch); }
.ziel--ganz { background: var(--aufg-richtig); }
.ziel--halb { font-size: 13px; color: var(--aufg-knopf-text); background: var(--aufg-gold-1); }
.ziel--offen { color: var(--aufg-knopf-text); background: var(--farbe-text-leise); }
.zielnamen { display: grid; gap: var(--abstand-1); margin: 0; padding-inline-start: var(--abstand-6); }
.achtung { margin-top: var(--abstand-3); font-weight: 700; }
.tun > * + * { margin-inline-start: var(--abstand-2); }
@media (max-width: 760px) {
  thead { display: none; }
  table, tbody { display: block; }
  tbody tr { display: grid; height: auto; padding: var(--abstand-3); gap: var(--abstand-1); }
  tbody tr:first-child { border-top: 0; }
  tbody th, td { display: flex; justify-content: space-between; gap: var(--abstand-3); padding: 0; text-align: right; }
  td:empty { display: none; }
  td[data-titel]::before { content: attr(data-titel); color: var(--farbe-text-leise); }
  .matrix thead { display: table-header-group; }
  .matrix { display: table; table-layout: fixed; }
  .matrix tbody { display: table-row-group; }
  .matrix tr, .matrix tbody tr { display: table-row; }
  .matrix th, .matrix td, .matrix tbody th { display: table-cell; padding: var(--abstand-2) 1px; text-align: center; }
  .matrix th:first-child { width: 78px; padding-inline-start: var(--abstand-2); text-align: left; overflow-wrap: anywhere; }
  .ziel { width: 22px; height: 22px; font-size: 13px; }
  .ziel--halb { font-size: 12px; letter-spacing: -0.03em; }
  .tun { justify-content: flex-start; margin-top: var(--abstand-2); }
}
</style>

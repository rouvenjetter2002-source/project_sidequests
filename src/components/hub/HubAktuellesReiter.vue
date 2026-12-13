<script setup lang="ts">
/* Neuer Lehrer-Hub: Reiter «Aktuelles» einer Klasse – Mitteilungen und Termine für die Kinder */
import { computed, onMounted, ref, watch } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import AppSelect from '../ui/AppSelect.vue'
import AppIcon from '../../icons/AppIcon.vue'
import {
  AKTUELLES_TEXT_MAX,
  GRUNDKURSE,
  aktuellesTextFehler,
  hubAktuellesAendern,
  hubAktuellesErstellen,
  hubAktuellesLaden,
  hubAktuellesLoeschen,
  hubKurseLaden,
  mitteilungDatumText,
  terminAbstandText,
  terminDatumFehler,
  terminDatumText,
  type AktuellesEintrag,
  type HubKlasse,
  type HubKurs,
  farbPunkt,
} from '../../api'
import type { KursFarbe } from '../../api/types'

const props = defineProps<{ klasse: HubKlasse }>()

const termine = ref<AktuellesEintrag[]>([])
const mitteilungen = ref<AktuellesEintrag[]>([])
const eigeneKurse = ref<HubKurs[]>([])
const laedt = ref(true)
const ladeFehler = ref('')
const fehler = ref('')
const laeuft = ref(false)

async function laden() {
  ladeFehler.value = ''
  try {
    const [liste, kurse] = await Promise.all([hubAktuellesLaden(props.klasse.id), hubKurseLaden().catch(() => [] as HubKurs[])])
    termine.value = liste.termine
    mitteilungen.value = liste.mitteilungen
    eigeneKurse.value = kurse
  } catch (e) {
    ladeFehler.value = e instanceof Error ? e.message : 'Aktuelles konnte nicht geladen werden.'
  } finally {
    laedt.value = false
  }
}
onMounted(laden)
watch(() => props.klasse.id, laden)

async function ausfuehren(aktion: () => Promise<void>) {
  if (laeuft.value) return
  laeuft.value = true
  fehler.value = ''
  try {
    await aktion()
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}

/* ---------- Löschen: erst nachfragen ---------- */
const loeschFrage = ref<string | null>(null)
function loeschen(e: AktuellesEintrag) {
  if (loeschFrage.value !== e.id) {
    loeschFrage.value = e.id
    return
  }
  loeschFrage.value = null
  return ausfuehren(async () => {
    await hubAktuellesLoeschen(e.id)
    if (mitteilungBearbeiten.value === e.id) mitteilungAbbrechen()
    if (terminBearbeiten.value === e.id) terminAbbrechen()
    await laden()
  })
}

/* ---------- Mitteilungen ---------- */
const mitteilungText = ref('')
const mitteilungBearbeiten = ref<string | null>(null)
const mitteilungVersucht = ref(false)
const mitteilungMeldung = computed(() => (mitteilungVersucht.value ? (aktuellesTextFehler(mitteilungText.value) ?? undefined) : undefined))

function mitteilungAbbrechen() {
  mitteilungText.value = ''
  mitteilungBearbeiten.value = null
  mitteilungVersucht.value = false
}
function mitteilungAendern(e: AktuellesEintrag) {
  mitteilungBearbeiten.value = e.id
  mitteilungText.value = e.text
  mitteilungVersucht.value = false
}
function mitteilungSpeichern() {
  mitteilungVersucht.value = true
  if (aktuellesTextFehler(mitteilungText.value)) return
  const id = mitteilungBearbeiten.value
  return ausfuehren(async () => {
    if (id) await hubAktuellesAendern(id, { art: 'mitteilung', text: mitteilungText.value })
    else await hubAktuellesErstellen(props.klasse.id, { art: 'mitteilung', text: mitteilungText.value })
    mitteilungAbbrechen()
    await laden()
  })
}

/* ---------- Termine ---------- */
const terminText = ref('')
const terminDatum = ref('')
/** «g:mathe» für einen Grundkurs, «k:<Kennung>» für einen eigenen Kurs, leer ohne Fach */
const terminFach = ref('')
const terminBearbeiten = ref<string | null>(null)
const terminVersucht = ref(false)
const terminTextMeldung = computed(() => (terminVersucht.value ? (aktuellesTextFehler(terminText.value) ?? undefined) : undefined))
const terminDatumMeldung = computed(() => (terminVersucht.value ? (terminDatumFehler(terminDatum.value) ?? undefined) : undefined))

const fachOptionen = computed(() => [
  ...GRUNDKURSE.map((g) => ({ wert: `g:${g.id}`, label: g.name })),
  ...eigeneKurse.value.map((k) => ({ wert: `k:${k.id}`, label: k.name })),
])
/** Name und Farbe des gewählten Fachs */
function fachVon(wert: string): { name: string; farbe: KursFarbe } | null {
  if (wert.startsWith('g:')) {
    const g = GRUNDKURSE.find((x) => x.id === wert.slice(2))
    return g ? { name: g.name, farbe: g.farbe } : null
  }
  const k = eigeneKurse.value.find((x) => x.id === wert.slice(2))
  return k ? { name: k.name, farbe: k.farbe } : null
}

function terminAbbrechen() {
  terminText.value = ''
  terminDatum.value = ''
  terminFach.value = ''
  terminBearbeiten.value = null
  terminVersucht.value = false
}
function terminAendern(e: AktuellesEintrag) {
  terminBearbeiten.value = e.id
  terminText.value = e.text
  terminDatum.value = e.datum ?? ''
  /* Das Fach wird über den Namen wiedergefunden; gibt es den Kurs nicht mehr, bleibt «ohne Fach» */
  const treffer = fachOptionen.value.find((o) => o.label === e.fachName)
  terminFach.value = treffer?.wert ?? ''
  terminVersucht.value = false
}
function terminSpeichern() {
  terminVersucht.value = true
  if (aktuellesTextFehler(terminText.value) || terminDatumFehler(terminDatum.value)) return
  const fach = fachVon(terminFach.value)
  const daten = { art: 'termin' as const, text: terminText.value, datum: terminDatum.value, fachName: fach?.name ?? null, fachFarbe: fach?.farbe ?? null }
  const id = terminBearbeiten.value
  return ausfuehren(async () => {
    if (id) await hubAktuellesAendern(id, daten)
    else await hubAktuellesErstellen(props.klasse.id, daten)
    terminAbbrechen()
    await laden()
  })
}

/** Heute als «2026-12-15» (Ortszeit) */
function heuteText(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const vorbei = (e: AktuellesEintrag) => (e.datum ?? '') < heuteText()
/** Vorschläge zum Antippen: sie füllen das Textfeld, die Lehrperson kann den Text danach noch ändern */
const TERMIN_VORLAGEN = ['Prüfung: ', 'Ausflug: ', 'Abgabe: ', 'Elternabend', 'Kein Unterricht']
const MITTEILUNG_VORLAGEN = [
  'Morgen bitte das Heft mitbringen.',
  'Bitte den Zettel unterschreiben lassen und zurückbringen.',
  'Morgen ist Turnen. Bitte Turnsachen mitbringen.',
  'Die Hausaufgaben stehen im Plan. Bitte bis morgen erledigen.',
]
const zaehler = (text: string) => `${[...text].length} von ${AKTUELLES_TEXT_MAX} Zeichen`
</script>

<template>
  <section class="aktuelles">
    <p v-if="ladeFehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ ladeFehler }}
    </p>
    <p v-else-if="laedt" class="leise">Aktuelles wird geladen …</p>

    <template v-else>
      <p class="leise einleitung">Das sehen die Schüler von {{ klasse.name }} auf ihrer Startseite unter «Aktuelles».</p>
      <p v-if="fehler" class="meldung" role="alert">
        <AppIcon name="warnung" :size="18" />
        {{ fehler }}
      </p>

      <!-- Termine -->
      <div class="block">
        <h2>Termine</h2>
        <form class="formular" novalidate @submit.prevent="terminSpeichern">
          <div class="vorlagen" role="group" aria-label="Vorschläge für den Titel">
            <button v-for="v in TERMIN_VORLAGEN" :key="v" type="button" class="vorlage" @click="terminText = v">{{ v.trim() }}</button>
          </div>
          <AppInput v-model="terminText" label="Titel" platzhalter="z. B. Prüfung Brüche" autocomplete="off" pflicht :fehler="terminTextMeldung" :hinweis="zaehler(terminText)" />
          <div class="zeile">
            <AppInput v-model="terminDatum" typ="date" label="Datum" pflicht :fehler="terminDatumMeldung" />
            <AppSelect v-model="terminFach" label="Fach" platzhalter="Ohne Fach" :optionen="fachOptionen" />
          </div>
          <div class="knoepfe">
            <AppButton v-if="terminBearbeiten" text="Abbrechen" variante="sekundaer" @click="terminAbbrechen" />
            <AppButton :text="laeuft ? 'Einen Moment …' : terminBearbeiten ? 'Änderung speichern' : 'Termin eintragen'" typ="submit" :gesperrt="laeuft" />
          </div>
        </form>

        <p v-if="termine.length === 0" class="leise">Noch kein Termin.</p>
        <ul v-else class="liste">
          <li v-for="t in termine" :key="t.id" class="eintrag" :class="{ 'eintrag--vorbei': vorbei(t) }">
            <div class="eintrag__inhalt">
              <p class="eintrag__kopf">
                <strong>{{ t.datum ? terminDatumText(t.datum) : '' }}</strong>
                <span class="leise">{{ t.datum ? (vorbei(t) ? `vorbei, Schüler sehen ihn nicht mehr (${terminAbstandText(t.datum)})` : terminAbstandText(t.datum)) : '' }}</span>
                <span v-if="t.fachName && t.fachFarbe" class="fach" :style="{ '--fach-farbe': farbPunkt(t.fachFarbe) }">{{ t.fachName }}</span>
              </p>
              <p class="eintrag__text">{{ t.text }}</p>
            </div>
            <div class="eintrag__knoepfe">
              <AppButton text="Bearbeiten" groesse="klein" variante="sekundaer" @click="terminAendern(t)" />
              <AppButton :text="loeschFrage === t.id ? 'Wirklich löschen?' : 'Löschen'" groesse="klein" variante="gefahr" @click="loeschen(t)" />
            </div>
          </li>
        </ul>
      </div>

      <!-- Mitteilungen -->
      <div class="block">
        <h2>Mitteilungen</h2>
        <form class="formular" novalidate @submit.prevent="mitteilungSpeichern">
          <div class="vorlagen" role="group" aria-label="Vorschläge für die Mitteilung">
            <button v-for="v in MITTEILUNG_VORLAGEN" :key="v" type="button" class="vorlage" @click="mitteilungText = v">{{ v }}</button>
          </div>
          <AppInput
            v-model="mitteilungText"
            label="Neue Mitteilung"
            :zeilen="3"
            platzhalter="z. B. Morgen bitte das Heft mitbringen."
            :fehler="mitteilungMeldung"
            :hinweis="zaehler(mitteilungText)"
          />
          <div class="knoepfe">
            <AppButton v-if="mitteilungBearbeiten" text="Abbrechen" variante="sekundaer" @click="mitteilungAbbrechen" />
            <AppButton :text="laeuft ? 'Einen Moment …' : mitteilungBearbeiten ? 'Änderung speichern' : 'Veröffentlichen'" typ="submit" :gesperrt="laeuft" />
          </div>
        </form>

        <p v-if="mitteilungen.length === 0" class="leise">Noch keine Mitteilung.</p>
        <template v-else>
          <p class="leise klein">Die Schüler sehen die 5 neuesten.</p>
          <ul class="liste">
            <li v-for="m in mitteilungen" :key="m.id" class="eintrag">
              <div class="eintrag__inhalt">
                <p class="eintrag__kopf"><strong>{{ mitteilungDatumText(m.erstelltAm) }}</strong></p>
                <p class="eintrag__text">{{ m.text }}</p>
              </div>
              <div class="eintrag__knoepfe">
                <AppButton text="Bearbeiten" groesse="klein" variante="sekundaer" @click="mitteilungAendern(m)" />
                <AppButton :text="loeschFrage === m.id ? 'Wirklich löschen?' : 'Löschen'" groesse="klein" variante="gefahr" @click="loeschen(m)" />
              </div>
            </li>
          </ul>
        </template>
      </div>
    </template>
  </section>
</template>

<style scoped>
.aktuelles {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-5);
  max-width: 760px;
}

/* Am Computer: Termine links, Mitteilungen rechts */
@media (min-width: 1000px) {
  .aktuelles {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    column-gap: var(--abstand-6);
    max-width: none;
  }
  .aktuelles > p {
    grid-column: 1 / -1;
  }
}

.einleitung {
  margin: 0;
}

.block {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
  padding: var(--abstand-5);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-gross);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}

h2 {
  margin: 0;
  font-size: var(--text-titel);
}

.block > .leise {
  margin: 0;
  padding: var(--abstand-4);
  border: var(--linie-duenn) dashed var(--farbe-rand-sanft);
  border-radius: var(--radius);
  text-align: center;
}

.formular {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
}

.zeile {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--abstand-3);
}

.vorlagen { display: flex; flex-wrap: wrap; gap: var(--abstand-2); }
.vorlage {
  padding: var(--abstand-1) var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-rund);
  background: var(--farbe-zeile-hover);
  color: var(--farbe-text);
  font: inherit;
  font-size: var(--text-klein);
  text-align: left;
  cursor: pointer;
}
.vorlage:hover { border-color: var(--farbe-akzent); }
.vorlage:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }

.knoepfe {
  display: flex;
  justify-content: flex-end;
  gap: var(--abstand-2);
}

.liste {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.eintrag {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--abstand-3);
  padding: var(--abstand-3) var(--abstand-4);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius);
  background: var(--farbe-zeile-hover);
}

.eintrag--vorbei {
  opacity: 0.6;
}

.eintrag__inhalt {
  flex: 1 1 280px;
  min-width: 0;
}

.eintrag__kopf {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--abstand-2);
  margin: 0 0 var(--abstand-1);
}

.eintrag__text {
  margin: 0;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.eintrag__knoepfe {
  display: flex;
  gap: var(--abstand-2);
}

.fach {
  padding: 2px var(--abstand-3);
  border-radius: var(--radius-rund);
  background: var(--fach-farbe);
  color: var(--farbe-text);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
}

.leise {
  color: var(--farbe-text-leise);
}

.klein {
  margin: 0;
  font-size: var(--text-klein);
}

.meldung {
  display: flex;
  align-items: flex-start;
  gap: var(--abstand-2);
  margin: 0;
  color: var(--farbe-fehler);
}
</style>

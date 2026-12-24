<script setup lang="ts">
/* Formular für eine Aufgabe (alle Aufgabenarten), rechts daneben die Vorschau für Kinder */
import { computed, ref } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import AppToggle from '../ui/AppToggle.vue'
import AppIcon from '../../icons/AppIcon.vue'
import HubArtFelder from './HubArtFelder.vue'
import HubAufgabeVorschau from './HubAufgabeVorschau.vue'
import HubBildFeld from './HubBildFeld.vue'
import {
  antwortEntfernen,
  ANTWORTEN_MAX,
  ANTWORTEN_MIN,
  entwurfFehler,
  entwurfKopie,
  EINHEIT_MAX,
  ERKLAERUNG_MAX,
  FEHLER_ZAHLEN_MAX,
  FEHLERTEXT_MAX,
  FRAGE_MAX,
  HINWEISE_MAX,
  type AufgabenEntwurf,
  type Stufe,
} from '../../api'

const props = defineProps<{
  /** Ausgangswerte (bei einer neuen Aufgabe leer) */
  start: AufgabenEntwurf
  titel: string
  laeuft: boolean
  /** Fehler vom Speichern (zum Beispiel keine Verbindung) */
  fehler: string
  /** Für die Vorschau: Kurs und Thema, wie das Kind sie oben auf der Seite sieht */
  kursName?: string
  themaName?: string
  farbe?: string
}>()
const emit = defineEmits<{
  speichern: [entwurf: AufgabenEntwurf]
  abbrechen: []
  /** Ein Bild wurde hochgeladen (zum Aufräumen, falls es am Ende nicht gebraucht wird) */
  hochgeladen: [pfad: string]
}>()

const BUCHSTABEN = ['A', 'B', 'C', 'D', 'E', 'F']
const e = ref<AufgabenEntwurf>(entwurfKopie(props.start))
const versucht = ref(false)

const fehlerListe = computed(() => (versucht.value ? entwurfFehler(e.value) : {}))
const stufen = [1, 2, 3, 4, 5, 6, 7].map((n) => ({ id: String(n), label: `Level ${n}` }))
const stufe = computed({
  get: () => String(e.value.stufe),
  set: (v: string) => (e.value.stufe = Number(v) as Stufe),
})

const istStimmt = computed(() => e.value.art === 'stimmt')
const istZahl = computed(() => e.value.art === 'zahl')

function zahlFehlerDazu() {
  if (e.value.zahlFehler.length < FEHLER_ZAHLEN_MAX) e.value.zahlFehler.push({ wert: '', text: '' })
}

function zahlFehlerWeg(i: number) {
  e.value.zahlFehler.splice(i, 1)
}
const stimmtOptionen = [
  { id: 'ja', label: 'Die Aussage stimmt' },
  { id: 'nein', label: 'Die Aussage stimmt nicht' },
]
const stimmtWahl = computed({
  get: () => (e.value.stimmt === null ? '' : e.value.stimmt ? 'ja' : 'nein'),
  set: (v: string) => (e.value.stimmt = v === 'ja'),
})

function antwortDazu() {
  if (e.value.antworten.length < ANTWORTEN_MAX) e.value.antworten.push('')
}

function antwortWeg(i: number) {
  e.value = antwortEntfernen(e.value, i)
}

function hinweisDazu() {
  if (e.value.hinweise.length < HINWEISE_MAX) e.value.hinweise.push('')
}

function hinweisWeg(i: number) {
  e.value.hinweise.splice(i, 1)
}

function speichern() {
  versucht.value = true
  if (Object.keys(entwurfFehler(e.value)).length) return
  emit('speichern', entwurfKopie(e.value))
}
</script>

<template>
  <section class="editor">
    <h2>{{ titel }}</h2>
    <div class="spalten">
      <form class="formular" novalidate @submit.prevent="speichern">
        <fieldset class="gruppe">
          <legend>Level</legend>
          <AppPillGroup v-model="stufe" :optionen="stufen" label="Level wählen" />
          <p class="leise klein">Level 1 ist am leichtesten. Die Schüler bekommen zuerst Aufgaben von Level 1.</p>
        </fieldset>

        <AppInput
          v-model="e.frage"
          :label="istStimmt ? 'Aussage' : 'Frage'"
          :zeilen="3"
          pflicht
          :hinweis="istStimmt ? `Ein ganzer Satz, den die Schüler beurteilen. Höchstens ${FRAGE_MAX} Zeichen.` : `Höchstens ${FRAGE_MAX} Zeichen`"
          :fehler="fehlerListe.frage"
        />

        <HubBildFeld v-model="e.bild" :label="istStimmt ? 'Bild zur Aussage' : 'Bild zur Frage'" :fehler="fehlerListe.bild" @hochgeladen="emit('hochgeladen', $event)" />
        <p v-if="e.art === 'bildstelle'" class="leise klein">Bei «Stelle im Bild» ist das Bild die Aufgabe: Die Schüler tippen darauf.</p>

        <fieldset v-if="istStimmt" class="gruppe">
          <legend>Stimmt die Aussage?</legend>
          <AppPillGroup v-model="stimmtWahl" :optionen="stimmtOptionen" label="Stimmt die Aussage?" />
          <p class="leise klein">Die Schüler sehen zwei feste Knöpfe: «Stimmt» und «Stimmt nicht». Sie haben nur einen Versuch.</p>
          <p v-if="fehlerListe.stimmt" class="fehler"><AppIcon name="warnung" :size="16" /> {{ fehlerListe.stimmt }}</p>
        </fieldset>

        <HubArtFelder v-else-if="e.neu" :neu="e.neu" :fehler="fehlerListe.neu ?? {}" :bild-pfad="e.bild?.pfad ?? null" />

        <template v-else-if="istZahl">
          <fieldset class="gruppe">
            <legend>Richtige Zahl</legend>
            <div class="zahl-zeile">
              <AppInput v-model="e.zahlWert" label="Richtige Zahl" pflicht class="zahl-feld" :fehler="fehlerListe.zahlWert" />
              <AppInput v-model="e.zahlEinheit" label="Einheit (freiwillig)" class="zahl-feld" :fehler="fehlerListe.zahlEinheit" :hinweis="`zum Beispiel cm, höchstens ${EINHEIT_MAX} Zeichen`" />
              <AppInput v-model="e.zahlToleranz" label="Ungefähr reicht (freiwillig)" class="zahl-feld" :fehler="fehlerListe.zahlToleranz" hinweis="so weit daneben ist noch richtig" />
            </div>
            <p class="leise klein">Dezimalzahlen mit Punkt oder Komma, zum Beispiel 0.75. Die Schüler dürfen beides tippen. Ohne «Ungefähr reicht» muss die Zahl genau stimmen.</p>
          </fieldset>

          <fieldset class="gruppe">
            <legend>Typische Fehler <span class="leise">(freiwillig, höchstens {{ FEHLER_ZAHLEN_MAX }})</span></legend>
            <p class="leise klein">Eine falsche Zahl, die Schüler oft tippen, mit einem Satz dazu. Beispiel: Zahl 2, Satz «Du hast gerechnet 7 - 5. Hier musst du aber plus rechnen.»</p>
            <div v-for="(z, i) in e.zahlFehler" :key="i" class="antwort-zeile">
              <AppInput v-model="z.wert" :label="`Falsche Zahl ${i + 1}`" class="zahl-feld" />
              <AppInput v-model="z.text" :label="`Satz dazu ${i + 1}`" :hinweis="`Höchstens ${FEHLERTEXT_MAX} Zeichen`" :fehler="fehlerListe.zahlFehler?.[i]" class="antwort-feld" />
              <button type="button" class="rund rund--gefahr" :aria-label="`Typischen Fehler ${i + 1} entfernen`" title="Entfernen" @click="zahlFehlerWeg(i)">
                <AppIcon name="papierkorb" :size="18" />
              </button>
            </div>
            <AppButton v-if="e.zahlFehler.length < FEHLER_ZAHLEN_MAX" text="Typischen Fehler hinzufügen" icon="plus" variante="sekundaer" groesse="klein" class="links" @click="zahlFehlerDazu" />
          </fieldset>
        </template>

        <fieldset v-else class="gruppe">
          <legend>Antworten <span class="leise">(markiere die richtige)</span></legend>
          <div v-for="(_, i) in e.antworten" :key="i" class="antwort-zeile">
            <label class="richtig-wahl" :title="`Antwort ${BUCHSTABEN[i]} ist richtig`">
              <input v-model="e.richtig" type="radio" name="richtig" :value="i" />
              <span class="richtig-wahl__punkt" aria-hidden="true"><AppIcon name="haken" :size="16" /></span>
              <span class="nur-vorlesen">Antwort {{ BUCHSTABEN[i] }} ist richtig</span>
            </label>
            <AppInput v-model="e.antworten[i]" :label="`Antwort ${BUCHSTABEN[i]}`" :fehler="fehlerListe.antwort?.[i]" class="antwort-feld" />
            <button
              type="button"
              class="rund rund--gefahr"
              :disabled="e.antworten.length <= ANTWORTEN_MIN"
              :aria-label="`Antwort ${BUCHSTABEN[i]} entfernen`"
              title="Antwort entfernen"
              @click="antwortWeg(i)"
            >
              <AppIcon name="papierkorb" :size="18" />
            </button>
          </div>
          <p v-if="fehlerListe.antworten" class="fehler"><AppIcon name="warnung" :size="16" /> {{ fehlerListe.antworten }}</p>
          <AppButton v-if="e.antworten.length < ANTWORTEN_MAX" text="Antwort hinzufügen" icon="plus" variante="sekundaer" groesse="klein" class="links" @click="antwortDazu" />
          <AppToggle v-model="e.mischen" label="Antworten mischen" hinweis="Ausschalten, wenn die Reihenfolge wichtig ist (zum Beispiel bei «Alle sind richtig»)." />
        </fieldset>

        <fieldset class="gruppe">
          <legend>Hinweise <span class="leise">(freiwillig, höchstens {{ HINWEISE_MAX }})</span></legend>
          <p class="leise klein">Die Schüler können Hinweise mit Coins kaufen, einen nach dem anderen.</p>
          <div v-for="(_, i) in e.hinweise" :key="i" class="antwort-zeile">
            <AppInput v-model="e.hinweise[i]" :label="`Hinweis ${i + 1}`" class="antwort-feld" />
            <button type="button" class="rund rund--gefahr" :aria-label="`Hinweis ${i + 1} entfernen`" title="Hinweis entfernen" @click="hinweisWeg(i)">
              <AppIcon name="papierkorb" :size="18" />
            </button>
          </div>
          <p v-if="fehlerListe.hinweise" class="fehler"><AppIcon name="warnung" :size="16" /> {{ fehlerListe.hinweise }}</p>
          <AppButton v-if="e.hinweise.length < HINWEISE_MAX" text="Hinweis hinzufügen" icon="plus" variante="sekundaer" groesse="klein" class="links" @click="hinweisDazu" />
        </fieldset>

        <AppInput
          v-model="e.erklaerung"
          label="Erklärung"
          :zeilen="4"
          pflicht
          :hinweis="`Erscheint, wenn ein Schüler falsch antwortet. Höchstens ${ERKLAERUNG_MAX} Zeichen.`"
          :fehler="fehlerListe.erklaerung"
        />

        <HubBildFeld v-model="e.erklaerungBild" label="Bild zur Erklärung" :fehler="fehlerListe.erklaerungBild" @hochgeladen="emit('hochgeladen', $event)" />

        <p v-if="fehler" class="fehler" role="alert"><AppIcon name="warnung" :size="16" /> {{ fehler }}</p>
        <p v-else-if="versucht && Object.keys(fehlerListe).length" class="fehler" role="alert">
          <AppIcon name="warnung" :size="16" /> Bitte prüfe die markierten Felder.
        </p>
        <div class="knoepfe">
          <AppButton text="Abbrechen" variante="sekundaer" @click="emit('abbrechen')" />
          <AppButton :text="laeuft ? 'Einen Moment …' : 'Speichern'" typ="submit" :gesperrt="laeuft" />
        </div>
      </form>

      <HubAufgabeVorschau :entwurf="e" :kurs-name="kursName" :thema-name="themaName" :farbe="farbe" class="vorschau" />
    </div>
  </section>
</template>

<style scoped>
.editor h2 {
  margin: 0 0 var(--abstand-4);
  font-size: var(--text-titel);
}

.spalten {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: var(--abstand-6);
  align-items: start;
}

.vorschau {
  position: sticky;
  /* unter der Kopfzeile, die beim Scrollen oben stehen bleibt */
  top: calc(var(--hoehe-kopf) + var(--abstand-4));
}

@media (max-width: 900px) {
  .spalten {
    grid-template-columns: minmax(0, 1fr);
  }

  .vorschau {
    position: static;
  }
}

.formular {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-5);
  padding: var(--abstand-5);
  border: var(--linie-duenn) solid var(--flaeche-rand);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}

.gruppe {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  margin: 0;
  padding: 0;
  border: 0;
}

.gruppe legend {
  margin-bottom: var(--abstand-2);
  padding: 0;
  font-weight: var(--gewicht-halbfett);
}

.gruppe p {
  margin: 0;
}

.leise {
  color: var(--farbe-text-leise);
  font-weight: normal;
}

.klein {
  font-size: var(--text-klein);
}

.links {
  align-self: flex-start;
}

.antwort-zeile {
  display: flex;
  align-items: flex-end;
  gap: var(--abstand-2);
}

.zahl-feld {
  flex: 0 0 var(--zahl-feld-breite);
  min-width: 0;
}

.zahl-zeile {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-3);
}

.antwort-feld {
  flex: 1;
  min-width: 0;
}

/* Runder Knopf «richtig»: das echte Auswahlfeld ist unsichtbar, bleibt aber für Tastatur und Vorlesen da */
.richtig-wahl {
  position: relative;
  flex: none;
  margin-bottom: calc((var(--hoehe-bedienelement) - var(--hoehe-bedienelement-klein)) / 2);
  cursor: pointer;
}

.richtig-wahl input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.richtig-wahl__punkt {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--hoehe-bedienelement-klein);
  height: var(--hoehe-bedienelement-klein);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-rund);
  color: transparent;
}

.richtig-wahl:hover .richtig-wahl__punkt {
  border-color: var(--farbe-ok);
}

.richtig-wahl input:checked + .richtig-wahl__punkt {
  border-color: var(--farbe-ok);
  background: var(--farbe-ok);
  color: var(--farbe-auf-signal);
}

.richtig-wahl input:focus-visible + .richtig-wahl__punkt {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.nur-vorlesen {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.rund {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: var(--hoehe-bedienelement-klein);
  height: var(--hoehe-bedienelement-klein);
  margin-bottom: calc((var(--hoehe-bedienelement) - var(--hoehe-bedienelement-klein)) / 2);
  color: var(--farbe-text-leise);
  cursor: pointer;
  border: 0;
  border-radius: var(--hub-knopf-radius);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
}

.rund--gefahr:hover:not(:disabled) {
  color: var(--farbe-fehler);
}

.rund:disabled {
  opacity: 0.35;
  cursor: default;
}

.rund:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.fehler {
  display: flex;
  align-items: center;
  gap: var(--abstand-1);
  margin: 0;
  color: var(--farbe-fehler);
  font-size: var(--text-klein);
}

.knoepfe {
  display: flex;
  justify-content: flex-end;
  gap: var(--abstand-2);
}
</style>

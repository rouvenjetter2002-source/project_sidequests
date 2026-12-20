<script setup lang="ts">
import { BEITRAG_NAME, mitteilungDatumText, terminAbstandText, terminDatumText, type AktuellesFuerKind, type PruefungsStand } from '../../api'
import { symbolBilder } from '../../assets/design'
import AppIcon from '../../icons/AppIcon.vue'
import BeitragSymbol from './BeitragSymbol.vue'

defineProps<{
  eintraege: AktuellesFuerKind[]
  vorschau?: boolean
  bearbeitetId?: string
  sperrText?: string
  antwortLaeuft?: string
  antwortFehler?: { id: string; text: string }
}>()
const emit = defineEmits<{ antworten: [id: string, wahl: number | null] }>()
type KartenSlot = (props: { eintrag: AktuellesFuerKind }) => unknown
defineSlots<{ aktionen?: KartenSlot; bearbeiten?: KartenSlot; bestaetigung?: KartenSlot }>()

const pfad = (t: PruefungsStand) => `/schueler/aufgabe/${t.fach}/${t.thema}`
const ueben = (t: PruefungsStand) => `${t.name} üben`
</script>

<template>
  <ul class="liste" aria-label="Aktuelles">
    <li v-for="e in eintraege" :key="e.id" class="karte"
      :class="[`karte--${e.art}`, { 'karte--mit-aktionen': $slots.aktionen, 'karte--bearbeitet': bearbeitetId === e.id }]"
    >
      <div class="inhalt">
        <BeitragSymbol v-if="bearbeitetId !== e.id" class="symbol" :art="e.art" />
        <div class="botschaft">
          <div class="kopfzeile">
            <p class="kopf">
              <strong>{{ BEITRAG_NAME[e.art] }}</strong>
              <span v-if="e.fachName">{{ e.fachName }}</span>
              <span v-if="!$slots.aktionen && e.klasse && e.klasse !== e.fachName">{{ e.klasse }}</span>
              <span v-if="e.datum" class="datum">{{ terminDatumText(e.datum) }} · {{ terminAbstandText(e.datum) }}</span>
              <span v-else>{{ mitteilungDatumText(e.erstelltAm) }}</span>
              <span v-if="!e.gesehen" class="neu">Neu</span>
              <span v-if="e.angeheftet" class="pin">Angeheftet</span>
            </p>
            <slot name="aktionen" :eintrag="e" />
          </div>
          <p v-if="bearbeitetId !== e.id" class="text" :class="{ 'text--lang': e.text.length > 100 }">{{ e.text }}</p>
        </div>
        <slot v-if="bearbeitetId === e.id" name="bearbeiten" :eintrag="e" />
        <template v-else>
          <div v-if="e.themen?.length || e.bestaetigen" class="auftraege">
            <ul v-if="e.themen?.length" class="themen" :aria-label="e.art === 'pruefung' ? 'Deine Vorbereitung' : 'Übungen'">
              <li v-for="t in e.themen" :key="`${t.fach}-${t.thema}`">
                <span v-if="!vorschau && t.sterne > 0 && t.max > 0" class="sterne">
                  <img :src="symbolBilder.stern" alt="" />
                  {{ Math.min(t.sterne, t.max) }}/{{ t.max }}<span class="unsichtbar"> Sterne bei {{ t.name }}</span>
                </span>
                <button v-if="vorschau || sperrText" type="button" class="knopf" disabled>
                  <span>{{ ueben(t) }}</span><AppIcon :name="sperrText ? 'schloss' : 'pfeil-rechts'" />
                </button>
                <RouterLink v-else class="knopf" :to="pfad(t)">
                  <span>{{ ueben(t) }}</span><AppIcon name="pfeil-rechts" />
                </RouterLink>
              </li>
            </ul>
            <p v-if="sperrText && e.themen?.length" class="hinweis">{{ sperrText }}</p>
            <slot v-if="e.bestaetigen" name="bestaetigung" :eintrag="e">
              <p v-if="e.bestaetigt" class="bestaetigt" role="status"><AppIcon name="haken" /> Bestätigt</p>
              <button v-else type="button" class="knopf" :class="{ 'knopf--leise': e.themen?.length }"
                :disabled="vorschau || !!antwortLaeuft" @click="emit('antworten', e.id, null)">
                Gelesen und verstanden
              </button>
            </slot>
          </div>

          <div v-if="e.art === 'umfrage' && e.optionen" class="umfrage" role="group" :aria-label="e.text">
            <p class="hinweis" role="status">{{ e.wahl === null ? 'Wähle eine Antwort.' : 'Deine Stimme ist gespeichert.' }}</p>
            <div class="optionen">
              <button v-for="(o, i) in e.optionen" :key="i" type="button" class="option"
                :aria-pressed="e.wahl === i" :disabled="vorschau || !!antwortLaeuft"
                @click="emit('antworten', e.id, i)">
                <AppIcon v-if="e.wahl === i" name="haken" />{{ o }}
              </button>
            </div>
          </div>
          <p v-if="antwortFehler?.id === e.id" class="fehler" role="alert">{{ antwortFehler.text }}</p>
        </template>
      </div>
    </li>
  </ul>
</template>

<style scoped>
ul { margin: 0; padding: 0; list-style: none; }
p { margin: 0; }
.liste { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--abstand-4); }

.karte {
  --licht: var(--beitrag-licht);
  container-type: inline-size;
  position: relative;
  border-radius: var(--radius-kachel);
  border: var(--linie-duenn) solid color-mix(in srgb, var(--licht) 72%, var(--farbe-text-hell));
  background: var(--beitrag-glanz),
    radial-gradient(ellipse at top left, var(--licht), transparent 76%),
    var(--beitrag-grund);
  box-shadow: var(--beitrag-schatten);
  color: var(--farbe-text-hell);
}
.karte--pruefung { --licht: var(--kurs-englisch-3); }
.karte--termin { --licht: var(--kurs-indigo-3); }
.karte--umfrage { --licht: color-mix(in srgb, var(--kurs-tuerkis-3) 74%, var(--beitrag-grund)); }
.karte--mit-aktionen:focus-within { z-index: 2; }
.karte--bearbeitet { border-color: var(--farbe-akzent); background: var(--farbe-flaeche); }

.inhalt {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: var(--abstand-3) var(--abstand-5);
  padding: var(--abstand-5);
  overflow-wrap: anywhere;
}
.symbol {
  width: var(--beitrag-symbol);
  align-self: start;
  filter: drop-shadow(0 var(--abstand-1) var(--abstand-2) var(--farbe-abdunkeln));
}
.kopfzeile, .kopf, .optionen, .sterne, .bestaetigt, .themen li {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
}
.kopfzeile { justify-content: space-between; }
.kopf, .optionen { flex-wrap: wrap; }
.kopf {
  row-gap: var(--abstand-1);
  font-size: var(--text-normal);
  font-weight: var(--gewicht-mittel);
  color: color-mix(in srgb, var(--farbe-text-hell) 78%, var(--licht));
}
.kopf strong, .datum { color: var(--farbe-text-hell); font-weight: var(--gewicht-fett); }
.kopf > span:not(.neu, .pin)::before { content: '·'; margin-right: var(--abstand-2); }
.neu, .pin {
  padding: var(--abstand-1) var(--abstand-2);
  border-radius: var(--radius-rund);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-fett);
  line-height: 1;
}
.neu { color: var(--farbe-auf-akzent); background: var(--farbe-akzent); }
.pin { background: color-mix(in srgb, var(--beitrag-grund) 45%, transparent); }
.text {
  max-width: 68ch;
  margin-top: var(--abstand-2);
  white-space: pre-line;
  font-size: var(--text-abschnitt);
  line-height: 1.3;
  font-weight: var(--gewicht-fett);
  text-shadow: var(--kachel-text-schatten);
}
.text--lang { font-size: var(--text-gross); font-weight: var(--gewicht-mittel); line-height: 1.5; }
.auftraege, .umfrage { grid-column: 2; }
.auftraege, .themen, .umfrage { display: grid; gap: var(--abstand-3); justify-items: start; }
.themen li { gap: var(--abstand-3); flex-direction: row-reverse; }
.sterne { font-weight: var(--gewicht-halbfett); gap: var(--abstand-1); }
.sterne img { width: var(--text-titel); }
.fehler { grid-column: 1 / -1; color: var(--aufg-gold-text); }
.hinweis { font-size: var(--text-normal); }
.bestaetigt { color: var(--farbe-akzent); font-weight: var(--gewicht-halbfett); }

.knopf, .option {
  display: inline-flex;
  gap: var(--abstand-2);
  align-items: center;
  justify-content: center;
  min-height: var(--hoehe-bedienelement);
  padding: var(--abstand-2) var(--abstand-4);
  border-radius: var(--radius-kachel);
  font: inherit;
  font-size: var(--text-gross);
  font-weight: var(--gewicht-fett);
  text-align: center;
  text-decoration: none;
  cursor: pointer;
}
.knopf, .option[aria-pressed='true'] {
  border: 0;
  color: var(--aufg-knopf-text);
  background: var(--aufg-knopf-flaeche);
  box-shadow: var(--aufg-knopf-schatten);
}
.knopf--leise, .option {
  border: var(--linie-duenn) solid color-mix(in srgb, var(--farbe-text-hell) 38%, transparent);
  color: var(--farbe-text-hell);
  background: color-mix(in srgb, var(--beitrag-grund) 40%, transparent);
  box-shadow: none;
  font-size: var(--text-normal);
  font-weight: var(--gewicht-halbfett);
}
.knopf:disabled, .option:disabled { cursor: default; }
.knopf:hover:not(:disabled), .option:hover:not(:disabled) { filter: brightness(1.12); border-color: var(--farbe-text-hell); }
.knopf:focus-visible, .option:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }
.unsichtbar { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

@container (min-width: 56rem) {
  .karte:not(.karte--mit-aktionen) .inhalt { grid-template-columns: auto minmax(0, 1fr) fit-content(42%); }
  .auftraege { grid-column: 3; justify-items: end; }

  .karte:has(.auftraege) .symbol { align-self: center; }
  .themen { justify-items: end; }
  .themen li { flex-direction: row; }
}

@container (max-width: 32rem) {
  .inhalt { padding: var(--abstand-4); gap: var(--abstand-3); }
  .symbol { width: var(--beitrag-symbol-klein); align-self: center; }
  .botschaft { display: contents; }
  .kopf { font-size: var(--text-klein); }
  .text, .auftraege, .umfrage { grid-column: 1 / -1; }
  .text { margin: 0; font-size: var(--text-zuletzt-titel); }
  .text--lang, .knopf { font-size: var(--text-normal); }
  .karte--mit-aktionen .kopfzeile { flex-wrap: wrap; }
  .themen li { flex-wrap: wrap; justify-content: end; }
}

.karte--bearbeitet .inhalt { grid-template-columns: minmax(0, 1fr); padding: var(--abstand-4); }
</style>

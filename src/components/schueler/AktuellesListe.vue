<script setup lang="ts">
/*
  «Aktuelles» auf der Startseite: Prüfungen mit Vorbereitung, Termine, Mitteilungen und Umfragen.
  Die Lehrperson verwendet dieselben Karten und kann eigene Aktionen ergänzen.
*/
import { computed } from 'vue'
import { mitteilungDatumText, terminAbstandText, terminDatumText, farbPunkt, type AktuellesFuerKind, type PruefungsStand } from '../../api'

const props = defineProps<{ eintraege: AktuellesFuerKind[]; vorschau?: boolean; bearbeitetId?: string }>()
const emit = defineEmits<{ antworten: [id: string, wahl: number | null] }>()
type KartenSlot = (props: { eintrag: AktuellesFuerKind }) => unknown
defineSlots<{ aktionen?: KartenSlot; bearbeiten?: KartenSlot; bestaetigung?: KartenSlot }>()

/** Den Klassennamen zeigen wir nur, wenn das Kind in mehreren Klassen ist */
const mehrereKlassen = computed(() => new Set(props.eintraege.map((e) => e.klasse)).size > 1)

const fertig = (t: PruefungsStand) => t.sterne >= t.max
const standKlasse = (t: PruefungsStand) => (fertig(t) ? 'fertig' : t.sterne > 0 ? 'angefangen' : 'offen')
const STAND_TEXT = { fertig: 'geschafft', angefangen: 'angefangen', offen: 'noch nicht angefangen' }
/** Wo es weitergehen sollte: das erste Thema, das noch nicht geschafft ist */
const naechstes = (e: AktuellesFuerKind) => e.themen?.find((t) => !fertig(t)) ?? e.themen?.[0]
const pfad = (t: PruefungsStand) => `/schueler/aufgabe/${t.fach}/${t.thema}`
const ART_NAME = { pruefung: 'Prüfung', termin: 'Termin', mitteilung: 'Mitteilung', umfrage: 'Umfrage' } as const
</script>

<template>
  <ul class="liste" aria-label="Aktuelles">
    <li
      v-for="e in eintraege" :key="e.id" class="karte"
      :class="{ 'karte--mit-aktionen': $slots.aktionen, 'karte--bearbeitet': bearbeitetId === e.id }"
      :style="{ '--akzent': e.fachFarbe ? farbPunkt(e.fachFarbe) : 'var(--farbe-akzent)' }"
    >
      <div class="kopfzeile">
        <p class="kopf">
          <span class="art">{{ ART_NAME[e.art] }}</span>
          <span v-if="!e.gesehen" class="neu">Neu</span>
          <span v-if="e.datum">{{ terminDatumText(e.datum) }} · {{ terminAbstandText(e.datum) }}</span>
          <span v-else>{{ mitteilungDatumText(e.erstelltAm) }}</span>
          <span v-if="e.fachName" class="fach">{{ e.fachName }}</span>
          <span v-if="e.angeheftet" class="angeheftet">Angeheftet</span>
          <span v-if="mehrereKlassen">{{ e.klasse }}</span>
        </p>
        <slot name="aktionen" :eintrag="e" />
      </div>
      <slot v-if="bearbeitetId === e.id" name="bearbeiten" :eintrag="e" />
      <template v-else>
        <p class="text">{{ e.text }}</p>

        <template v-if="e.themen?.length">
          <p v-if="e.art === 'pruefung'" class="unter">Deine Vorbereitung</p>
          <ul class="themen">
            <li v-for="t in e.themen" :key="`${t.fach}-${t.thema}`">
            <span v-if="!$slots.aktionen" class="punkt" :class="`punkt--${standKlasse(t)}`" aria-hidden="true">{{ fertig(t) ? '✓' : '' }}</span>
              <span class="thema">
                {{ t.name }}
              <small v-if="!$slots.aktionen">Level {{ Math.min(t.sterne, t.max) }}/{{ t.max }}<span class="unsichtbar">, {{ STAND_TEXT[standKlasse(t)] }}</span></small>
              </span>
              <button v-if="vorschau" type="button" class="knopf knopf--klein" disabled>Üben</button>
              <RouterLink v-else class="knopf knopf--klein" :to="pfad(t)">Üben</RouterLink>
            </li>
          </ul>
          <button v-if="vorschau && e.art === 'pruefung'" type="button" class="knopf knopf--akzent" disabled>Jetzt vorbereiten →</button>
          <RouterLink v-else-if="!vorschau && e.art === 'pruefung' && naechstes(e)" class="knopf knopf--akzent" :to="pfad(naechstes(e)!)">Jetzt vorbereiten →</RouterLink>
        </template>

        <div v-if="e.art === 'umfrage' && e.optionen" class="optionen" role="group" :aria-label="e.text">
          <button
            v-for="(o, i) in e.optionen"
            :key="i"
            type="button"
            class="option"
            :class="{ 'option--gewaehlt': e.wahl === i }"
            :aria-pressed="e.wahl === i"
            :disabled="vorschau"
            @click="emit('antworten', e.id, i)"
          >
            {{ o }}
          </button>
        </div>

        <slot v-if="e.bestaetigen" name="bestaetigung" :eintrag="e">
          <p v-if="e.bestaetigt" class="bestaetigt">✓ Bestätigt</p>
          <button v-else type="button" class="knopf" :disabled="vorschau" @click="emit('antworten', e.id, null)">Gelesen und verstanden</button>
        </slot>
      </template>
    </li>
  </ul>
</template>

<style scoped>
ul { margin: 0; padding: 0; list-style: none; }
p { margin: 0; }

.liste { display: grid; gap: var(--abstand-3); max-width: var(--breite-aktuelles); }

.karte {
  position: relative;
  display: grid;
  justify-items: start;
  align-items: start;
  gap: var(--abstand-2);
  min-width: 0;
  padding: var(--abstand-4);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-gross);
  background: var(--farbe-flaeche);
  color: var(--farbe-text);
}

.karte--mit-aktionen:focus-within { z-index: 2; }
.karte--bearbeitet { border-color: var(--farbe-akzent); }

.kopfzeile {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--abstand-2);
  width: 100%;
}

.kopf {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--abstand-1) var(--abstand-2);
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
}

.art { color: var(--akzent); }
.fach, .angeheftet, .neu {
  padding: 0 var(--abstand-2);
  border-radius: var(--radius-rund);
  background: var(--farbe-flaeche-hover);
  color: var(--farbe-text);
}
.angeheftet, .neu { color: var(--farbe-akzent); }

.text {
  width: 100%;
  max-width: 68ch;
  overflow-wrap: anywhere;
  white-space: pre-line;
  font-size: var(--text-gross);
  line-height: 1.5;
}

.unter { color: var(--farbe-text-leise); font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); }

.themen {
  width: 100%;
  max-width: var(--breite-aufg-breitbild);
  border-block: var(--linie-duenn) solid var(--farbe-rand-sanft);
}

.themen li {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  padding-block: var(--abstand-2);
}

.themen li + li { border-top: var(--linie-duenn) solid var(--farbe-rand-sanft); }
.punkt {
  display: grid;
  place-items: center;
  flex: none;
  width: var(--abstand-4);
  height: var(--abstand-4);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-rund);
  font-size: var(--text-klein);
}
.punkt--fertig { background: var(--farbe-ok); color: var(--aufg-knopf-text); }
.punkt--angefangen { border-color: var(--farbe-warn); }
.thema { flex: 1; min-width: 0; overflow-wrap: anywhere; font-weight: var(--gewicht-halbfett); }
.thema small { display: block; color: var(--farbe-text-leise); font-size: var(--text-klein); font-weight: var(--gewicht-normal); }

.knopf {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: var(--hoehe-bedienelement);
  padding: var(--abstand-1) var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-klein);
  background: transparent;
  color: var(--farbe-text);
  font: inherit;
  font-weight: var(--gewicht-halbfett);
  text-align: center;
  text-decoration: none;
  cursor: pointer;
}
.knopf--klein { font-size: var(--text-klein); }
.knopf--akzent { border-color: var(--farbe-akzent); color: var(--farbe-akzent); }
.knopf:disabled { opacity: 0.72; cursor: default; }
.knopf:hover:not(:disabled), .option:hover:not(:disabled) { background: var(--farbe-flaeche-hover); }

.optionen { display: grid; gap: var(--abstand-2); width: 100%; max-width: var(--breite-aufg-breitbild); }
.option {
  min-height: var(--hoehe-bedienelement);
  padding: var(--abstand-2) var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-kachel);
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;
}
.option--gewaehlt { border-color: var(--farbe-akzent); background: var(--farbe-akzent-sanft); }
.option:disabled { cursor: default; }
.bestaetigt { color: var(--farbe-ok); font-weight: var(--gewicht-halbfett); }
.knopf:focus-visible, .option:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }
.unsichtbar { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

@media (max-width: 480px) {
  .karte { padding: var(--abstand-3); }
  .text { font-size: var(--text-normal); }
}
</style>

<script setup lang="ts">
/*
  «Aktuelles» auf der Startseite: Prüfungen mit Vorbereitung, Termine, Mitteilungen und Umfragen.
  Dieselbe Ansicht ist bei der Lehrperson die «Schülervorschau» (dann führt kein Knopf weiter).
*/
import { computed } from 'vue'
import { mitteilungDatumText, terminAbstandText, terminDatumText, farbPunkt, type AktuellesFuerKind, type PruefungsStand } from '../../api'

const props = defineProps<{ eintraege: AktuellesFuerKind[]; vorschau?: boolean }>()
const emit = defineEmits<{ antworten: [id: string, wahl: number | null] }>()

/** Den Klassennamen zeigen wir nur, wenn das Kind in mehreren Klassen ist */
const mehrereKlassen = computed(() => new Set(props.eintraege.map((e) => e.klasse)).size > 1)

const fertig = (t: PruefungsStand) => t.sterne >= t.max
const standKlasse = (t: PruefungsStand) => (fertig(t) ? 'fertig' : t.sterne > 0 ? 'angefangen' : 'offen')
const STAND_TEXT = { fertig: 'geschafft', angefangen: 'angefangen', offen: 'noch nicht angefangen' }
/** Wo es weitergehen sollte: das erste Thema, das noch nicht geschafft ist */
const naechstes = (e: AktuellesFuerKind) => e.themen?.find((t) => !fertig(t)) ?? e.themen?.[0]
const pfad = (t: PruefungsStand) => `/schueler/aufgabe/${t.fach}/${t.thema}`
const pruefungWann = (datum: string) => `Prüfung ${terminAbstandText(datum)}`
</script>

<template>
  <ul class="liste" aria-label="Aktuelles">
    <li v-for="e in eintraege" :key="e.id" class="karte" :class="`karte--${e.art}`" :style="{ '--akzent': e.fachFarbe ? farbPunkt(e.fachFarbe) : 'var(--thema-rand)' }">
      <p class="kopf">
        <span v-if="!e.gesehen" class="neu">Neu</span>
        <strong v-if="e.art === 'pruefung' && e.datum" class="wann">{{ pruefungWann(e.datum) }}</strong>
        <strong v-else-if="e.art === 'termin' && e.datum" class="wann">{{ terminAbstandText(e.datum) }}</strong>
        <span v-if="e.datum">{{ terminDatumText(e.datum) }}</span>
        <span v-else>{{ e.art === 'umfrage' ? 'Umfrage' : mitteilungDatumText(e.erstelltAm) }}</span>
        <span v-if="e.fachName" class="fach">{{ e.fachName }}</span>
        <span v-if="e.angeheftet" class="angeheftet">Angeheftet</span>
        <span v-if="mehrereKlassen">{{ e.klasse }}</span>
      </p>
      <p class="text">{{ e.text }}</p>

      <template v-if="e.themen?.length">
        <p class="unter">{{ e.art === 'pruefung' ? 'Deine Vorbereitung' : 'Das kannst du üben' }}</p>
        <ul class="themen">
          <li v-for="t in e.themen" :key="t.thema">
            <span class="punkt" :class="`punkt--${standKlasse(t)}`" aria-hidden="true">{{ fertig(t) ? '✓' : '' }}</span>
            <span class="thema">
              {{ t.name }}
              <small>Level {{ Math.min(t.sterne, t.max) }}/{{ t.max }}<span class="unsichtbar">, {{ STAND_TEXT[standKlasse(t)] }}</span></small>
            </span>
            <button v-if="vorschau" type="button" class="knopf knopf--klein" disabled>Üben</button>
            <RouterLink v-else class="knopf knopf--klein" :to="pfad(t)">Üben</RouterLink>
          </li>
        </ul>
        <button v-if="vorschau && e.art === 'pruefung'" type="button" class="knopf knopf--gross" disabled>Jetzt vorbereiten →</button>
        <RouterLink v-else-if="!vorschau && e.art === 'pruefung' && naechstes(e)" class="knopf knopf--gross" :to="pfad(naechstes(e)!)">Jetzt vorbereiten →</RouterLink>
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

      <template v-if="e.bestaetigen">
        <p v-if="e.bestaetigt" class="bestaetigt">✓ Bestätigt</p>
        <button v-else type="button" class="knopf" :disabled="vorschau" @click="emit('antworten', e.id, null)">Gelesen und verstanden</button>
      </template>
    </li>
  </ul>
</template>

<style scoped>
ul { margin: 0; padding: 0; list-style: none; }
p { margin: 0; }
.liste { display: flex; flex-direction: column; gap: 10px; min-height: var(--hoehe-karte); }
.karte {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: hidden;
  padding: 12px 16px 12px 20px;
  border: 2px solid var(--thema-rand);
  border-radius: var(--radius-kachel);
  background: var(--thema-flaeche);
  box-shadow: var(--thema-schatten);
  color: var(--farbe-text-hell);
}
.karte::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 6px; background: var(--akzent); }
.kopf { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; color: var(--thema-stufe); font-size: 14px; font-weight: 700; }
.wann { color: var(--farbe-text-hell); font-size: 18px; }
.fach { padding: 1px 10px; border-radius: 999px; background: var(--akzent); color: var(--farbe-text-hell); font-size: 13px; }
.angeheftet { padding: 0 8px; border: 1px solid var(--thema-rand); border-radius: 999px; font-size: 12px; }
.neu { padding: 1px 10px; border-radius: 999px; background: var(--farbe-akzent); color: var(--aufg-knopf-text); font-size: 12px; font-weight: 800; }
.text { white-space: pre-line; overflow-wrap: anywhere; font-size: 18px; font-weight: 700; }
.karte--mitteilung .text { font-size: 17px; font-weight: 500; }
.unter { color: var(--thema-stufe); font-size: 14px; font-weight: 700; }
.themen { display: flex; flex-direction: column; gap: 6px; }
.themen li { display: flex; align-items: center; gap: 10px; }
.punkt { display: grid; place-items: center; flex: none; width: 20px; height: 20px; border: 2px solid var(--thema-rand); border-radius: 50%; font-size: 13px; font-weight: 800; }
.punkt--fertig { border-color: var(--farbe-ok); background: var(--farbe-ok); color: var(--aufg-knopf-text); }
.punkt--angefangen { border-color: var(--farbe-warn); background: var(--farbe-warn); }
.thema { flex: 1; min-width: 0; overflow-wrap: anywhere; font-size: 16px; font-weight: 700; }
.thema small { display: block; color: var(--thema-stufe); font-size: 13px; font-weight: 500; }
.knopf {
  align-self: flex-start;
  display: inline-block;
  padding: 8px 18px;
  border: 0;
  border-radius: var(--radius);
  background: var(--aufg-knopf-flaeche);
  box-shadow: var(--aufg-knopf-schatten);
  color: var(--aufg-knopf-text);
  font: inherit;
  font-size: 15px;
  font-weight: 800;
  text-decoration: none;
  cursor: pointer;
}
.knopf--klein { align-self: center; padding: 5px 14px; font-size: 14px; }
.knopf--gross { align-self: stretch; text-align: center; }
.knopf:disabled { cursor: default; }
.optionen { display: flex; flex-direction: column; gap: 6px; }
.option { padding: 8px 14px; border: 2px solid var(--thema-rand); border-radius: var(--radius-kachel); background: transparent; color: inherit; font: inherit; font-weight: 700; text-align: left; overflow-wrap: anywhere; cursor: pointer; }
.option--gewaehlt { border-color: var(--farbe-akzent); background: var(--farbe-akzent-sanft); }
.option:disabled { cursor: default; }
.bestaetigt { color: var(--farbe-ok); font-weight: 700; }
.knopf:focus-visible, .option:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }
.unsichtbar { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
</style>

<script setup lang="ts">
/*
  «Aktuelles» auf der Startseite: Prüfungen mit Vorbereitung, Termine, Mitteilungen und Umfragen.
  Die Lehrperson verwendet dieselben Karten und kann eigene Aktionen ergänzen.
*/
import { computed } from 'vue'
import { mitteilungDatumText, terminAbstandText, terminDatumText, farbPunkt, type AktuellesFuerKind, type PruefungsStand } from '../../api'

const props = defineProps<{ eintraege: AktuellesFuerKind[]; vorschau?: boolean }>()
const emit = defineEmits<{ antworten: [id: string, wahl: number | null] }>()
defineSlots<{ aktionen?: (props: { eintrag: AktuellesFuerKind }) => unknown }>()

/** Den Klassennamen zeigen wir nur, wenn das Kind in mehreren Klassen ist */
const mehrereKlassen = computed(() => new Set(props.eintraege.map((e) => e.klasse)).size > 1)

const fertig = (t: PruefungsStand) => t.sterne >= t.max
const standKlasse = (t: PruefungsStand) => (fertig(t) ? 'fertig' : t.sterne > 0 ? 'angefangen' : 'offen')
const STAND_TEXT = { fertig: 'geschafft', angefangen: 'angefangen', offen: 'noch nicht angefangen' }
/** Wo es weitergehen sollte: das erste Thema, das noch nicht geschafft ist */
const naechstes = (e: AktuellesFuerKind) => e.themen?.find((t) => !fertig(t)) ?? e.themen?.[0]
const pfad = (t: PruefungsStand) => `/schueler/aufgabe/${t.fach}/${t.thema}`
const ART_NAME = { pruefung: 'Prüfung', termin: 'Termin', mitteilung: 'Mitteilung', umfrage: 'Umfrage' } as const
const pruefungWann = (datum: string) => `Prüfung ${terminAbstandText(datum)}`
</script>

<template>
  <ul class="liste" aria-label="Aktuelles">
    <li v-for="e in eintraege" :key="e.id" class="karte" :class="[`karte--${e.art}`, { 'karte--mit-aktionen': $slots.aktionen }]" :style="{ '--akzent': e.fachFarbe ? farbPunkt(e.fachFarbe) : 'var(--farbe-akzent)' }">
      <span class="symbol" aria-hidden="true">
        <svg v-if="e.art === 'pruefung'" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h8l4 4v14H7z" /><path d="M15 3v4h4" /><path d="M10 12h6M10 16h6" /></svg>
        <svg v-else-if="e.art === 'termin'" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="16" rx="3" /><path d="M4 10h16M8 3v4M16 3v4" /></svg>
        <svg v-else-if="e.art === 'umfrage'" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20V11M12 20V4M19 20v-6" /></svg>
        <svg v-else width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15z" /><path d="M10 21a2 2 0 0 0 4 0" /></svg>
      </span>
      <div class="kopfzeile">
        <p class="kopf">
          <span class="art">{{ ART_NAME[e.art] }}</span>
          <span v-if="!e.gesehen" class="neu">Neu</span>
          <strong v-if="e.art === 'pruefung' && e.datum" class="wann">{{ pruefungWann(e.datum) }}</strong>
          <strong v-else-if="e.art === 'termin' && e.datum" class="wann">{{ terminAbstandText(e.datum) }}</strong>
          <span v-if="e.datum">{{ terminDatumText(e.datum) }}</span>
          <span v-else>{{ e.art === 'umfrage' ? 'Umfrage' : mitteilungDatumText(e.erstelltAm) }}</span>
          <span v-if="e.fachName" class="fach">{{ e.fachName }}</span>
          <span v-if="e.angeheftet" class="angeheftet">Angeheftet</span>
          <span v-if="mehrereKlassen">{{ e.klasse }}</span>
        </p>
        <slot name="aktionen" :eintrag="e" />
      </div>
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
.liste { display: flex; flex-direction: column; gap: 14px; min-height: var(--hoehe-karte); }
.karte {
  position: relative;
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr);
  column-gap: 18px;
  row-gap: 8px;
  align-items: start;
  overflow: hidden;
  padding: 18px 22px;
  border: 1px solid color-mix(in srgb, var(--akzent) 45%, transparent);
  border-radius: var(--radius-gross);
  background:
    radial-gradient(120% 140% at 0% 0%, color-mix(in srgb, var(--akzent) 20%, transparent) 0%, transparent 60%),
    var(--flaeche-verlauf);
  box-shadow: 0 0 30px -10px color-mix(in srgb, var(--akzent) 55%, transparent), var(--schatten-karte);
  color: var(--farbe-text-hell);
}
.karte > :not(.symbol) { grid-column: 2; }
.karte--mit-aktionen { overflow: visible; }
.karte--mit-aktionen:focus-within { z-index: 2; }
.kopfzeile { display: flex; align-items: center; justify-content: space-between; gap: var(--abstand-2); min-width: 0; }
.symbol {
  grid-column: 1;
  grid-row: 1 / span 3;
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--akzent) 24%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--akzent) 55%, transparent), 0 0 22px -4px color-mix(in srgb, var(--akzent) 60%, transparent);
  color: var(--akzent);
}
.kopf { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; color: var(--farbe-text-leise); font-size: 15px; font-weight: 600; }
.art { color: var(--akzent); font-size: 14px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; }
.wann { color: var(--farbe-text-hell); font-size: 22px; font-weight: 700; }
.fach { padding: 1px 10px; border-radius: 999px; background: var(--akzent); color: var(--farbe-auf-akzent); font-size: 13px; font-weight: 700; }
.angeheftet { padding: 0 8px; border: 1px solid var(--farbe-rand); border-radius: 999px; font-size: 12px; }
.neu { padding: 1px 10px; border-radius: 999px; background: var(--farbe-akzent); color: var(--farbe-auf-akzent); font-size: 12px; font-weight: 800; }
.text { white-space: pre-line; overflow-wrap: anywhere; font-size: 20px; font-weight: 600; line-height: 1.3; }
.karte--mitteilung .text { font-size: 19px; font-weight: 500; }
.unter { color: var(--farbe-text-leise); font-size: 14px; font-weight: 700; }
.themen { display: flex; flex-direction: column; gap: 6px; }
.themen li { display: flex; align-items: center; gap: 10px; }
.punkt { display: grid; place-items: center; flex: none; width: 20px; height: 20px; border: 2px solid var(--farbe-rand); border-radius: 50%; font-size: 13px; font-weight: 800; }
.punkt--fertig { border-color: var(--farbe-ok); background: var(--farbe-ok); color: var(--aufg-knopf-text); }
.punkt--angefangen { border-color: var(--farbe-warn); background: var(--farbe-warn); }
.thema { flex: 1; min-width: 0; overflow-wrap: anywhere; font-size: 16px; font-weight: 700; }
.thema small { display: block; color: var(--farbe-text-leise); font-size: 13px; font-weight: 500; }
@media (max-width: 760px) {
  .karte { grid-template-columns: 1fr; padding: 16px 18px; }
  .karte > :not(.symbol) { grid-column: 1; }
  .symbol { grid-row: auto; width: 48px; height: 48px; }
  .symbol svg { width: 22px; height: 22px; }
  .wann { font-size: 20px; }
}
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
.option { padding: 8px 14px; border: 2px solid var(--farbe-rand); border-radius: var(--radius-kachel); background: transparent; color: inherit; font: inherit; font-weight: 700; text-align: left; overflow-wrap: anywhere; cursor: pointer; }
.option--gewaehlt { border-color: var(--farbe-akzent); background: var(--farbe-akzent-sanft); }
.option:disabled { cursor: default; }
.bestaetigt { color: var(--farbe-ok); font-weight: 700; }
.knopf:focus-visible, .option:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }
.unsichtbar { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
</style>

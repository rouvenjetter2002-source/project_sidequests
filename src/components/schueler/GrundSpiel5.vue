<script setup lang="ts">
/* Die Spiel-Aufgaben der Grundoperationen, Stufe 5: Detektiv, Plan legen, Kassenzettel, Schulreise planen.
   Der Baustein zeichnet und meldet jede Änderung mit «aendern». Geprüft wird auf der Aufgabenseite (grundStufe5.ts). */
import { computed } from 'vue'
import { aktionText, kassenWerte, textStuecke, type GrundSpiel5, type SpielMarke } from '../../api'
import GrundSpiel4 from './GrundSpiel4.vue'

const props = defineProps<{ spiel: GrundSpiel5; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()

const marke = (i: number) => (props.marken[i] ? `gs-${props.marken[i]}` : '')
const setze = (i: number, wert: string) => emit('aendern', props.ein.map((x, k) => (k === i ? wert : x)))
function zahl(e: Event, i: number) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, 4)
  setze(i, el.value)
}
const stuecke = computed(() => ('text' in props.spiel ? textStuecke(props.spiel.text) : []))

/* Detektiv: gestrichene Angaben */
const gestrichen = computed(() => (props.ein[0] ?? '').split(',').filter(Boolean).map(Number))
const streiche = (nr: number) => setze(0, (gestrichen.value.includes(nr) ? gestrichen.value.filter((x) => x !== nr) : [...gestrichen.value, nr]).sort((a, b) => a - b).join(','))

/* Plan: Karte antippen legt sie auf den nächsten freien Platz, nochmals antippen nimmt sie weg */
const plaetze = computed(() => props.ein.slice(0, -1))
function karte(i: number) {
  const da = plaetze.value.indexOf(String(i))
  const frei = plaetze.value.indexOf('')
  if (da >= 0) setze(da, '')
  else if (frei >= 0) setze(frei, String(i))
}

/** Das Zahlenfeld steht bei diesen Aufgaben an der zweiten oder letzten Stelle */
const antwortStelle = computed(() => (props.spiel.art === 'plan' ? props.ein.length - 1 : 1))
const werte = computed(() => (props.spiel.art === 'kasse' ? kassenWerte(props.spiel) : null))
</script>

<template>
  <div class="gs">
    <template v-if="spiel.art === 'kasse' && werte">
      <div class="gs-zettel" role="group" aria-label="Kassenzettel">
        <b class="gs-laden">{{ spiel.laden }}</b>
        <div v-for="(p, i) in spiel.posten" :key="i" class="gs-posten">
          <span>
            <input v-if="spiel.fleck === 'anzahl' && i === spiel.fleckBei" :class="marke(0)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[0]" :disabled="gesperrt" aria-label="Verschmierte Anzahl" @input="zahl($event, 0)" @keydown.enter.prevent="emit('pruefen')" />
            <template v-else>{{ p.anzahl }}</template>
            {{ p.name }} zu
            <input v-if="spiel.fleck === 'preis' && i === spiel.fleckBei" :class="marke(0)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[0]" :disabled="gesperrt" aria-label="Verschmierter Preis" @input="zahl($event, 0)" @keydown.enter.prevent="emit('pruefen')" />
            <template v-else>{{ p.preis }}</template>
            Fr.
          </span>
          <span v-if="!spiel.fleck" class="gs-betrag"><input :class="marke(i)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[i]" :disabled="gesperrt" :aria-label="`Betrag für ${p.name}`" @input="zahl($event, i)" @keydown.enter.prevent="emit('pruefen')" /> Fr.</span>
        </div>
        <p v-if="spiel.aktion" class="gs-aktion">{{ aktionText(spiel) }}</p>
        <div class="gs-posten gs-summe">
          <b>Summe</b>
          <span v-if="spiel.fleck" class="gs-betrag">{{ werte.summe }} Fr.</span>
          <span v-else class="gs-betrag"><input :class="marke(spiel.posten.length)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[spiel.posten.length]" :disabled="gesperrt" aria-label="Summe" @input="zahl($event, spiel.posten.length)" @keydown.enter.prevent="emit('pruefen')" /> Fr.</span>
        </div>
        <template v-if="spiel.bezahlt">
          <div class="gs-posten"><span>Bezahlt</span><span class="gs-betrag">{{ spiel.bezahlt }} Fr.</span></div>
          <div class="gs-posten"><span>Rückgeld</span><span class="gs-betrag"><input :class="marke(ein.length - 1)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[ein.length - 1]" :disabled="gesperrt" aria-label="Rückgeld" @input="zahl($event, ein.length - 1)" @keydown.enter.prevent="emit('pruefen')" /> Fr.</span></div>
        </template>
      </div>
    </template>

    <template v-else-if="spiel.art === 'auswahl'">
      <p class="gs-text">{{ spiel.kinder }} Kinder haben zusammen genau {{ spiel.kasse }} Fr. Die Preise gelten für ein Kind.</p>
      <div class="gs-angebote" role="group" aria-label="Angebote">
        <button v-for="(a, i) in spiel.angebote" :key="a.name" type="button" class="gs-karte" :class="[{ 'gs-karte--an': ein[i] }, marke(i)]" :aria-pressed="!!ein[i]" :disabled="gesperrt" @click="setze(i, ein[i] ? '' : '1')"><span>{{ a.name }}</span><b>{{ a.preis }} Fr.</b></button>
      </div>
    </template>

    <template v-else-if="'text' in spiel">
      <p class="gs-text" :class="spiel.art === 'detektiv' ? ['gs-text--angaben', { 'gs-fast': marken[0] === 'fast' }] : ''">
        <template v-for="(t, i) in stuecke" :key="i">
          <button v-if="t.nr >= 0" type="button" class="gs-angabe" :class="{ 'gs-angabe--weg': gestrichen.includes(t.nr) }" :aria-pressed="gestrichen.includes(t.nr)" :disabled="gesperrt" @click="streiche(t.nr)">{{ t.text }}</button>
          <template v-else>{{ t.text }}</template>
        </template>
        <b v-if="'frage' in spiel" class="gs-frage">{{ spiel.frage }}</b>
      </p>

      <div v-if="spiel.art === 'luecke'" class="gs-karten wahlgruppe" role="group" aria-label="Fragen">
        <button v-for="(f, i) in spiel.fragen" :key="i" type="button" class="gs-karte wahlknopf wahlknopf--feld" :class="[`wahlknopf--${'abcdef'[i % 6]}`, ein[0] === String(i) ? ['wahlknopf--an', marke(0)] : '']" :aria-pressed="ein[0] === String(i)" :disabled="gesperrt" @click="setze(0, String(i))"><span class="wahlknopf__nr wahlknopf__nr--ab" aria-hidden="true">{{ 'ABCDEF'[i] }}</span><span>{{ f.frage }}</span></button>
        <p class="gs-info" aria-live="polite">{{ ein[0] ? spiel.fragen[+ein[0]].angabe : 'Tippe auf eine Frage. Dann siehst du die Antwort.' }}</p>
      </div>

      <template v-else-if="spiel.art === 'plan'">
        <ol class="gs-plan" aria-label="Dein Plan">
          <li v-for="(k, i) in plaetze" :key="i" :class="[marke(i), { 'gs-leer': !k }]"><b>{{ i + 1 }}.</b> {{ k ? spiel.karten[+k] : 'Tippe unten auf eine Karte.' }}</li>
        </ol>
        <div class="gs-karten" role="group" aria-label="Karten">
          <button v-for="(k, i) in spiel.karten" :key="i" type="button" class="gs-karte" :class="{ 'gs-karte--an': plaetze.includes(String(i)) }" :aria-pressed="plaetze.includes(String(i))" :disabled="gesperrt || (!plaetze.includes(String(i)) && !plaetze.includes(''))" @click="karte(i)">{{ k }}</button>
        </div>
      </template>

      <GrundSpiel4 v-if="spiel.art === 'bauen'" :spiel="{ art: 'zielzahl', zahlen: spiel.zahlen, ziel: 0, muster: spiel.muster }" :ein="ein" :marken="marken" :gesperrt="gesperrt" @aendern="emit('aendern', $event)" />

      <template v-else-if="spiel.art === 'ausflug'">
        <label class="gs-antwort">{{ spiel.genau ? 'Betrag:' : 'Kosten:' }} <input :class="marke(0)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[0]" :disabled="gesperrt" @input="zahl($event, 0)" @keydown.enter.prevent="emit('pruefen')" /> Fr.</label>
        <div class="gs-paar wahlgruppe" role="group" aria-label="Auswahl">
          <button v-for="(w, i) in spiel.wahl" :key="w" type="button" class="gs-karte wahlknopf wahlknopf--feld" :class="[`wahlknopf--${'abcdef'[i % 6]}`, ein[1] === String(i) ? ['wahlknopf--an', marke(1)] : '']" :aria-pressed="ein[1] === String(i)" :disabled="gesperrt" @click="setze(1, String(i))"><span class="wahlknopf__nr wahlknopf__nr--ab" aria-hidden="true">{{ 'ABCDEF'[i] }}</span><span>{{ w }}</span></button>
        </div>
      </template>

      <label v-else class="gs-antwort">Antwort: <input :class="marke(antwortStelle)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[antwortStelle]" :disabled="gesperrt" @input="zahl($event, antwortStelle)" @keydown.enter.prevent="emit('pruefen')" /> {{ spiel.einheit }}</label>
    </template>
  </div>
</template>

<style scoped>
.gs { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; color: var(--aufg-frage-text); font-size: var(--spiel-geschichte); }
button { font: inherit; color: inherit; }
input {
  box-sizing: border-box; width: 3.4em; height: 2.3em; padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit;
  background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein);
}
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }

.gs-text { box-sizing: border-box; width: var(--spiel-text); margin: 0; padding: var(--abstand-3) var(--abstand-4); line-height: 1.5; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-trenner); border-radius: var(--radius); }
.gs-text--angaben { line-height: 2; }
.gs-frage { display: block; line-height: 1.4; margin-top: var(--abstand-2); }
.gs-angabe { padding: 0.1em 0.4em; line-height: 1.4; white-space: nowrap; background: var(--aufg-faerbe-leer); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.gs-angabe--weg { text-decoration: line-through; text-decoration-thickness: 0.15em; opacity: 0.55; border-style: dashed; }
.gs-antwort { display: flex; align-items: center; gap: var(--abstand-3); font-weight: var(--gewicht-fett); }

.gs-karten { display: grid; gap: var(--abstand-2); width: var(--spiel-text); }
.gs-karte { min-height: 2.6em; padding: var(--abstand-2) var(--abstand-3); text-align: left; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius); }
.gs-karte:disabled { opacity: 0.6; }
.gs-karte--an, .gs-karte--an:disabled { opacity: 1; background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); }
.gs-info { margin: 0; min-height: 2.8em; padding: var(--abstand-2) 0; text-align: center; color: var(--aufg-gold-text); }
.gs-plan { display: grid; gap: var(--abstand-2); width: var(--spiel-text); margin: 0; padding: 0; list-style: none; }
.gs-plan li { box-sizing: border-box; min-height: 2.6em; padding: var(--abstand-2) var(--abstand-3); border: var(--linie-aktiv) dashed var(--aufg-gold-rand); border-radius: var(--radius); }
.gs-leer { color: var(--aufg-text-klein); }
.gs-paar { display: grid; grid-template-columns: 1fr 1fr; gap: var(--abstand-3); width: var(--spiel-kartenliste); }
.gs-paar .gs-karte { text-align: center; }
.gs-angebote { display: grid; gap: var(--abstand-2); width: var(--spiel-kartenliste); }
.gs-angebote .gs-karte { display: flex; justify-content: space-between; align-items: center; }

.gs-zettel { box-sizing: border-box; display: grid; gap: var(--abstand-2); width: var(--spiel-kartenliste); padding: var(--abstand-3) var(--abstand-4); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) dashed var(--aufg-trenner); border-radius: var(--radius); }
.gs-laden { text-align: center; }
.gs-posten { display: flex; justify-content: space-between; align-items: center; gap: var(--abstand-2); min-height: 2.5em; }
.gs-betrag { white-space: nowrap; }
.gs-summe { border-top: var(--linie-mittel) solid var(--aufg-trenner); padding-top: var(--abstand-2); }
.gs-aktion { margin: 0; color: var(--aufg-gold-text); }

.gs-richtig { border-color: var(--aufg-richtig); }
.gs-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.gs-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
.gs-karte.gs-richtig:disabled, .gs-karte.gs-loesung:disabled { border-color: var(--aufg-richtig); }
</style>

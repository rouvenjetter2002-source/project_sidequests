<script setup lang="ts">
/* Die Spiel-Aufgaben der Grundoperationen, Stufe 6: Rechenmaschine, Zahlenschloss, Waage, Symbolrätsel.
   Der Baustein zeichnet und meldet jede Änderung mit «aendern». Geprüft wird auf der Aufgabenseite (grundStufe6.ts). */
import { computed, ref } from 'vue'
import { maschinenZiel, satzText, SYMBOLE, type GrundSpiel6, type SpielMarke } from '../../api'

const props = defineProps<{ spiel: GrundSpiel6; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()

const marke = (i: number) => (props.marken[i] ? `gs-${props.marken[i]}` : '')
const setze = (i: number, wert: string) => emit('aendern', props.ein.map((x, k) => (k === i ? wert : x)))
function zahl(e: Event, i: number) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, 4)
  setze(i, el.value)
}
const NAME = { '+': 'plus', '−': 'minus', '·': 'mal', ':': 'geteilt durch' }
const ZEICHEN = ['Kreis', 'Dreieck', 'Quadrat']

/* ---------- Schloss: Räder drehen. Das erste Rad hat keine Null. ---------- */
function drehe(i: number, schritt: number) {
  const [min, n] = i ? [0, 10] : [1, 9]
  const jetzt = props.ein[i] === '' ? (schritt > 0 ? min - 1 : min) : Number(props.ein[i])
  setze(i, String(((jetzt - min + schritt + n) % n) + min))
}

/* ---------- Waage: Was auf jeder Seite schon weggenommen ist. Nur zum Ausprobieren, geprüft wird die Zahl. ---------- */
const weg = ref([{ wuerfel: 0, kg: 0 }, { wuerfel: 0, kg: 0 }])
const schalen = computed(() => {
  const s = props.spiel
  return s.art === 'waage' ? [s.links, s.rechts].map((x, i) => ({ wuerfel: x.wuerfel - weg.value[i].wuerfel, kg: x.kg - weg.value[i].kg })) : []
})
const mehrWeg = (was: 'wuerfel' | 'kg') => weg.value[0][was] - weg.value[1][was]
/** Links mehr weggenommen: rechts ist schwerer (1), sonst links (−1) */
const neigung = computed(() => Math.sign(mehrWeg('wuerfel') || mehrWeg('kg')))
/** Kippt die Waage, muss zuerst auf der anderen Seite dasselbe weg. So verrät sie das Gewicht nicht. */
const kannWeg = (seite: number, was: 'wuerfel' | 'kg', n: number) => {
  const andere = was === 'kg' ? 'wuerfel' : 'kg'
  return !props.gesperrt && !mehrWeg(andere) && schalen.value[seite][was] >= n
}
function nimm(seite: number, was: 'wuerfel' | 'kg', n: number) {
  if (kannWeg(seite, was, n)) weg.value[seite][was] += n
}
const vonVorn = () => { weg.value = [{ wuerfel: 0, kg: 0 }, { wuerfel: 0, kg: 0 }]; getauscht.value = 0 }

/* ---------- Zwei Waagen: Würfel gegen Kugeln tauschen ---------- */
const getauscht = ref(0)
const unten = computed(() => {
  const s = props.spiel
  return s.art === 'tausch' ? { wuerfel: s.wuerfel - getauscht.value, kugeln: s.kugelnDazu + getauscht.value * s.kugeln, kg: getauscht.value * s.plus } : null
})
</script>

<template>
  <div class="gs">
    <div v-if="spiel.art === 'maschine'" class="gs-band" role="group" aria-label="Rechenmaschine">
      <template v-for="(st, i) in spiel.stationen" :key="i">
        <input :class="marke(i)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[i]" :disabled="gesperrt" :aria-label="i ? `Zahl nach Station ${i}` : 'Startzahl'" @input="zahl($event, i)" @keydown.enter.prevent="emit('pruefen')" />
        <i class="gs-pfeil" />
        <span class="gs-station" :aria-label="`${NAME[st.zeichen]} ${st.zahl}`">{{ st.zeichen }} {{ st.zahl }}</span>
        <i class="gs-pfeil" />
      </template>
      <b class="gs-ziel">{{ maschinenZiel(spiel) }}</b>
    </div>

    <template v-else-if="spiel.art === 'regel'">
      <div class="gs-paare" role="group" aria-label="Was hinein geht und was herauskommt">
        <span class="gs-kopf">hinein</span><span /><span class="gs-kopf">heraus</span>
        <template v-for="[x, y] in spiel.paare" :key="x"><b>{{ x }}</b><i class="gs-pfeil gs-pfeil--quer" /><b>{{ y }}</b></template>
      </div>
      <div class="gs-regel">
        <label class="gs-station">· <input :class="marke(0)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[0]" :disabled="gesperrt" aria-label="Malzahl" @input="zahl($event, 0)" @keydown.enter.prevent="emit('pruefen')" /></label>
        <span>dann</span>
        <label class="gs-station">{{ spiel.zeichen }} <input :class="marke(1)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[1]" :disabled="gesperrt" :aria-label="spiel.zeichen === '+' ? 'Pluszahl' : 'Minuszahl'" @input="zahl($event, 1)" @keydown.enter.prevent="emit('pruefen')" /></label>
      </div>
    </template>

    <template v-else-if="spiel.art === 'schloss'">
      <ol class="gs-saetze"><li v-for="(k, i) in spiel.saetze" :key="i"><b>{{ i + 1 }}.</b> {{ satzText(k) }}</li></ol>
      <div class="gs-schloss" role="group" aria-label="Zahlenschloss">
        <div v-for="i in [0, 1]" :key="i" class="gs-rad">
          <button type="button" :disabled="gesperrt" :aria-label="`${i ? 'Zweite' : 'Erste'} Ziffer höher`" @click="drehe(i, 1)"><i class="gs-spitze" /></button>
          <output :class="marke(i)" :aria-label="`${i ? 'Zweite' : 'Erste'} Ziffer`">{{ ein[i] || '–' }}</output>
          <button type="button" :disabled="gesperrt" :aria-label="`${i ? 'Zweite' : 'Erste'} Ziffer tiefer`" @click="drehe(i, -1)"><i class="gs-spitze gs-spitze--ab" /></button>
        </div>
      </div>
    </template>

    <template v-else-if="spiel.art === 'waage'">
      <div class="gs-waage">
        <div class="gs-balken" :class="{ 'gs-balken--links': neigung < 0, 'gs-balken--rechts': neigung > 0 }">
          <div v-for="(s, i) in schalen" :key="i" class="gs-schale" role="group" :aria-label="`${i ? 'Rechts' : 'Links'}: ${s.wuerfel} Würfel und ${s.kg} kg`">
            <TransitionGroup name="gs-weg"><button v-for="n in s.wuerfel" :key="n" type="button" class="gs-wuerfel" :disabled="!kannWeg(i, 'wuerfel', 1)" aria-label="Diesen Würfel wegnehmen" @click="nimm(i, 'wuerfel', 1)" /></TransitionGroup>
            <b v-if="s.kg" class="gs-kg">{{ s.kg }} kg</b>
          </div>
        </div>
        <div class="gs-fuss" />
      </div>
      <div class="gs-minus">
        <div v-for="i in [0, 1]" :key="i"><button v-for="n in [1, 5]" :key="n" type="button" class="gs-knopf" :disabled="!kannWeg(i, 'kg', n)" :aria-label="`${i ? 'Rechts' : 'Links'} ${n} kg wegnehmen`" @click="nimm(i, 'kg', n)">− {{ n }} kg</button></div>
      </div>
      <p class="gs-hilfe" aria-live="polite">{{ neigung ? `Die Waage kippt. Nimm ${neigung > 0 ? 'rechts' : 'links'} gleich viel weg oder beginne von vorn.` : 'Zum Ausprobieren: Tippe auf Würfel oder nimm kg weg.' }}</p>
      <button type="button" class="gs-knopf" :disabled="gesperrt || !weg.some((w) => w.wuerfel || w.kg)" @click="vonVorn">Von vorn</button>
      <label class="gs-antwort">Ein Würfel: <input :class="marke(0)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[0]" :disabled="gesperrt" @input="zahl($event, 0)" @keydown.enter.prevent="emit('pruefen')" /> kg</label>
    </template>

    <template v-else-if="spiel.art === 'tausch' && unten">
      <div class="gs-waage" role="group" aria-label="Obere Waage">
        <div class="gs-balken">
          <div class="gs-schale"><i class="gs-wuerfel" role="img" aria-label="1 Würfel" /></div>
          <div class="gs-schale" :aria-label="`${spiel.kugeln} Kugeln, ${spiel.plus} kg`"><i v-for="n in spiel.kugeln" :key="n" class="gs-kugel" /><b v-if="spiel.plus" class="gs-kg">{{ spiel.plus }} kg</b></div>
        </div>
        <div class="gs-fuss" />
      </div>
      <div class="gs-waage" role="group" aria-label="Untere Waage">
        <div class="gs-balken">
          <div class="gs-schale" :aria-label="`${unten.wuerfel} Würfel, ${unten.kugeln} Kugeln, ${unten.kg} kg`">
            <TransitionGroup name="gs-weg">
              <button v-for="n in unten.wuerfel" :key="`w${n}`" type="button" class="gs-wuerfel" :disabled="gesperrt" aria-label="Diesen Würfel tauschen" @click="getauscht++" />
              <i v-for="n in unten.kugeln" :key="`k${n}`" class="gs-kugel" />
            </TransitionGroup>
            <b v-if="unten.kg" class="gs-kg">{{ unten.kg }} kg</b>
          </div>
          <div class="gs-schale"><b class="gs-kg">{{ spiel.kg }} kg</b></div>
        </div>
        <div class="gs-fuss" />
      </div>
      <p class="gs-hilfe">{{ unten.wuerfel ? 'Tippe unten auf einen Würfel, um ihn zu tauschen.' : 'Unten sind alle Würfel getauscht.' }}</p>
      <button type="button" class="gs-knopf" :disabled="gesperrt || !getauscht" @click="vonVorn">Von vorn</button>
      <div class="gs-felder">
        <label v-for="(name, i) in ['Eine Kugel', 'Ein Würfel']" :key="name" class="gs-antwort">{{ name }}: <input :class="marke(i)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[i]" :disabled="gesperrt" @input="zahl($event, i)" @keydown.enter.prevent="emit('pruefen')" /> kg</label>
      </div>
    </template>

    <template v-else-if="spiel.art === 'symbole'">
      <div class="gs-zeilen">
        <div v-for="(z, r) in spiel.zeilen" :key="r" class="gs-zeile"><small>{{ r + 1 }}</small>
          <template v-for="(x, i) in z.zeichen" :key="i"><span v-if="i">{{ z.op }}</span><i class="gs-symbol" :class="`gs-symbol--${x}`" role="img" :aria-label="ZEICHEN[x]">{{ SYMBOLE[x] }}</i></template>
          <span>=</span><b>{{ z.ergebnis }}</b>
        </div>
      </div>
      <div class="gs-felder">
        <label v-for="(_, i) in ein" :key="i" class="gs-antwort"><i class="gs-symbol" :class="`gs-symbol--${i}`" role="img" :aria-label="ZEICHEN[i]">{{ SYMBOLE[i] }}</i> = <input :class="marke(i)" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :value="ein[i]" :disabled="gesperrt" @input="zahl($event, i)" @keydown.enter.prevent="emit('pruefen')" /></label>
      </div>
    </template>
  </div>
</template>

<style scoped>
.gs { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; color: var(--aufg-frage-text); font-size: var(--spiel-geschichte); }
button { font: inherit; color: inherit; }
i { font-style: normal; }
input {
  box-sizing: border-box; width: 3.2em; height: 2.3em; padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit;
  background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein);
}
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.gs-hilfe { margin: 0; min-height: 2.8em; text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.gs-knopf { padding: var(--abstand-2) var(--abstand-3); font-size: var(--text-normal); white-space: nowrap; background: var(--aufg-faerbe-leer); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius); }
.gs-knopf:disabled { opacity: 0.4; }
.gs-antwort { display: flex; align-items: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); white-space: nowrap; }
.gs-felder { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3) var(--abstand-5); }

/* Maschine: auf dem Handy von oben nach unten, sonst von links nach rechts */
.gs-band { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-1); }
.gs-station { display: flex; align-items: center; gap: var(--abstand-2); padding: var(--abstand-2) var(--abstand-4); font-weight: var(--gewicht-fett); white-space: nowrap; color: var(--aufg-gold-text); background: var(--aufg-gold-hinter); border: var(--linie-aktiv) solid var(--aufg-gold-1); border-radius: var(--radius); }
.gs-pfeil { width: 0; height: 0; border: 0.4em solid transparent; border-top-color: var(--aufg-gold-rand); border-bottom-width: 0; }
.gs-pfeil--quer { transform: rotate(-90deg); }
.gs-ziel { font-size: 1.4em; }
@media (min-width: 760px) {
  .gs-band { flex-direction: row; gap: var(--abstand-2); }
  .gs-band .gs-pfeil { transform: rotate(-90deg); }
}
.gs-paare { display: grid; grid-template-columns: repeat(3, auto); align-items: center; justify-items: center; gap: var(--abstand-2) var(--abstand-5); font-size: 1.2em; }
.gs-kopf { font-size: var(--text-normal); color: var(--aufg-text-klein); }
.gs-regel { display: flex; align-items: center; gap: var(--abstand-2); }
.gs-regel .gs-station { padding: var(--abstand-2) var(--abstand-3); }

.gs-saetze { box-sizing: border-box; display: grid; gap: var(--abstand-2); width: var(--spiel-kartenliste); margin: 0; padding: var(--abstand-3) var(--abstand-4); list-style: none; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-trenner); border-radius: var(--radius); }
.gs-schloss { display: flex; gap: var(--abstand-3); padding: var(--abstand-3); background: var(--aufg-gold-hinter); border: var(--linie-aktiv) solid var(--aufg-gold-1); border-radius: var(--radius); }
.gs-rad { display: grid; gap: var(--abstand-1); justify-items: center; }
.gs-rad button { display: grid; place-items: center; width: var(--spiel-zahlfeld); height: var(--spiel-zeile); padding: 0; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.gs-rad output { box-sizing: border-box; display: grid; place-items: center; width: var(--spiel-zahlfeld); height: var(--spiel-hoehe); font-size: 1.6em; font-weight: var(--gewicht-fett); background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.gs-spitze { width: 0; height: 0; border: 0.5em solid transparent; border-bottom-color: currentColor; border-top-width: 0; }
.gs-spitze--ab { transform: rotate(180deg); }

/* Der Platz auf den Schalen bleibt gleich, auch wenn etwas wegkommt */
.gs-waage { display: flex; flex-direction: column; align-items: center; width: var(--spiel-tafel); }
.gs-balken { box-sizing: border-box; display: grid; grid-template-columns: 1fr 1fr; gap: var(--abstand-5); width: 100%; border-bottom: var(--linie-aktiv) solid var(--aufg-gold-1); transition: transform var(--dauer-mittel); }
.gs-balken--links { transform: rotate(-3deg); }
.gs-balken--rechts { transform: rotate(3deg); }
.gs-schale { box-sizing: border-box; display: flex; flex-wrap: wrap; align-content: flex-end; align-items: flex-end; justify-content: center; gap: var(--abstand-1); min-height: var(--spiel-schale); padding: var(--abstand-2) var(--abstand-1); }
.gs-fuss { width: 0; height: 0; border: 0.8em solid transparent; border-bottom-color: var(--aufg-gold-1); border-top-width: 0; }
.gs-wuerfel, .gs-kugel { flex: none; box-sizing: border-box; width: var(--spiel-wuerfel); height: var(--spiel-wuerfel); padding: 0; border: 0; }
.gs-wuerfel { background: linear-gradient(var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); border-radius: var(--radius-klein); }
.gs-wuerfel:disabled { opacity: 1; }
.gs-kugel { background: linear-gradient(var(--aufg-antwort-b-1), var(--aufg-antwort-b-2)); border-radius: 50%; }
.gs-kg { display: grid; place-items: center; height: var(--spiel-wuerfel); padding: 0 var(--abstand-2); white-space: nowrap; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-text-klein); border-radius: var(--radius-klein); box-sizing: border-box; }
.gs-minus { display: grid; grid-template-columns: 1fr 1fr; gap: var(--abstand-5); width: var(--spiel-tafel); }
.gs-minus > div { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); }
.gs-weg-enter-active, .gs-weg-leave-active { transition: transform var(--dauer-mittel), opacity var(--dauer-mittel); }
.gs-weg-enter-from, .gs-weg-leave-to { opacity: 0; transform: translateY(-1.5em); }

.gs-zeilen { display: grid; gap: var(--abstand-2); }
.gs-zeile { display: flex; align-items: center; gap: 0.25em; font-size: 1.1em; font-weight: var(--gewicht-fett); }
.gs-zeile small { width: 1.4em; font-size: var(--text-normal); font-weight: normal; color: var(--aufg-text-klein); }
.gs-symbol { font-size: 1.4em; line-height: 1; }
.gs-symbol--0 { color: var(--aufg-antwort-b-1); }
.gs-symbol--1 { color: var(--aufg-antwort-a-1); }
.gs-symbol--2 { color: var(--aufg-antwort-d-1); }

.gs-richtig { border-color: var(--aufg-richtig); }
.gs-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.gs-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
.gs-rad output.gs-richtig, .gs-rad output.gs-loesung { border-color: var(--aufg-richtig); }
.gs-rad output.gs-fast { border-color: var(--aufg-fast-ring); }
.gs-rad output.gs-loesung { border-style: dashed; }
</style>

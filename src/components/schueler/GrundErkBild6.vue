<script setup lang="ts">
/* Die Bilder der Erklärungen zu Grundoperationen, Level 6: Maschine rückwärts, Zahlenpaare, Sieb und Schloss, Waage, Zeichen.
   «fertig»: Die Karte ist gelöst, jetzt bewegt sich das Bild zur Antwort. Alle Bilder behalten dabei ihre Grösse. */
import type { GrundBild6, Schale6, SiebZahl, Waage6 } from '../../api/erklaerungGrund6'
import type { Wechsel } from '../../api/erklaerungGrund3'
import GrundStreifen from './GrundStreifen.vue'

const props = defineProps<{ bild: GrundBild6; fertig: boolean; getippt: number[] }>()
const emit = defineEmits<{ tippen: [i: number] }>()
const txt = (w: Wechsel) => (props.fertig ? w.d ?? w.t : w.t)
const neu = (w: Wechsel) => props.fertig && w.d !== undefined
const NAME = ['Kreis', 'Dreieck', 'Quadrat']

const faellt = (z: SiebZahl) => z.raus || (props.fertig && props.bild.art === 'schloss' && !!props.bild.bleibt && !props.bild.bleibt.includes(z.n))
const bleibt = (z: SiebZahl) => props.fertig && props.bild.art === 'schloss' && !!props.bild.bleibt?.includes(z.n)
const ziffern = (t: string) => (t === '?' ? ['?', '?'] : [...t])

/** Nach dem Tauschen liegt links etwas anderes */
const linke = (w: Waage6): Schale6 => (props.fertig && w.nach ? w.nach : w.links)
const getauscht = (w: Waage6, seite: number) => props.fertig && !!w.nach && seite === 0
const geht = (s: Schale6, was: 'w' | 'kg', i = 0) => props.fertig && (was === 'kg' ? !!s.weg?.kg : i > s.w - (s.weg?.w ?? 0))
</script>

<template>
  <div class="g6">
    <!-- Oben fährt die Zahl vorwärts durch die Stationen, unten zurück -->
    <div v-if="bild.art === 'film'" class="g6-film" :class="{ 'g6-film--lang': bild.werte.length > 3 }" :style="{ gridTemplateColumns: `repeat(${bild.werte.length * 2}, 1fr)` }" role="group" aria-label="Rechenmaschine">
      <span v-for="(h, i) in bild.hin" :key="`h${i}`" class="g6-hin" :class="{ 'g6-an': h.an, 'g6-lauf': bild.probe && fertig }" :style="{ gridColumn: `${2 * i + 2} / span 2`, animationDelay: `${0.9 + i * 0.7}s` }"><b :key="txt(h)" :class="{ 'g6-auf': neu(h) }">{{ txt(h) }}</b><i class="g6-pfeil" /></span>
      <span v-for="(x, i) in bild.werte" :key="`w${i}`" class="g6-wert" :class="{ 'g6-an': x.an, 'g6-wert--leer': !txt(x), 'g6-lauf': bild.probe && fertig }" :style="{ gridColumn: `${2 * i + 1} / span 2`, animationDelay: `${0.7 + i * 0.7}s` }"><b :key="txt(x)" :class="{ 'g6-auf': neu(x) && bild.neu !== i, 'g6-von-rechts': neu(x) && bild.neu === i && bild.zurueck, 'g6-von-links': neu(x) && bild.neu === i && !bild.zurueck }">{{ txt(x) }}</b></span>
      <template v-if="bild.zurueck">
        <span v-for="(r, i) in bild.zurueck" :key="`r${i}`" class="g6-rueck" :class="{ 'g6-an': r.an, 'g6-rueck--leer': !r.t }" :style="{ gridColumn: `${2 * i + 2} / span 2` }"><i class="g6-pfeil" /><b :key="txt(r)" :class="{ 'g6-dreh': neu(r) }" :style="{ animationDelay: `${(bild.zurueck.length - 1 - i) * 0.35}s` }">{{ txt(r) }}</b></span>
      </template>
    </div>

    <template v-else-if="bild.art === 'paare'">
      <div class="g6-paare" role="group" aria-label="Zahlenpaare">
        <template v-for="([x, y], i) in bild.paare" :key="i"><b class="g6-hinein" :style="{ gridRow: i + 1 }">{{ x }}</b><i class="g6-pfeil" :style="{ gridRow: i + 1 }" /><b class="g6-heraus" :style="{ gridRow: i + 1 }">{{ y }}</b></template>
        <span class="g6-sprung g6-sprung--l">{{ bild.schritte }}</span>
        <span class="g6-sprung g6-sprung--r" :class="{ 'g6-gold': bild.plus.an }"><b :key="txt(bild.plus)" :class="{ 'g6-auf': neu(bild.plus) }">{{ txt(bild.plus) }}</b></span>
      </div>
      <div v-if="bild.streifen" class="g6-streifen"><GrundStreifen :streifen="bild.streifen" :fertig="fertig" /></div>
    </template>

    <template v-else-if="bild.art === 'schloss'">
      <ol class="g6-saetze"><li v-for="(s, i) in bild.saetze" :key="i" :class="{ 'g6-saetze--an': s.an }">{{ i + 1 }}. {{ s.t }}</li></ol>
      <div v-if="bild.zahlen" class="g6-sieb" :class="{ 'g6-sieb--zehner': bild.zehner }" role="group" aria-label="Zahlen im Sieb">
        <component
          :is="bild.tippbar ? 'button' : 'span'" v-for="(z, i) in bild.zahlen" :key="z.n" class="g6-zahl"
          :class="{ 'g6-an': z.t.an || getippt.includes(z.n), 'g6-zahl--faellt': faellt(z), 'g6-zahl--bleibt': bleibt(z) }" :style="{ gridColumn: bild.zehner ? ((z.n - 1) % 10) + 1 : undefined, transitionDelay: `${(i % 7) * 60}ms` }"
          v-bind="bild.tippbar ? { type: 'button', disabled: fertig, 'aria-pressed': getippt.includes(z.n), 'data-op': z.n } : {}" @click="bild.tippbar && emit('tippen', z.n)"
        ><b :key="txt(z.t)" :class="{ 'g6-auf': neu(z.t) }" :style="{ animationDelay: z.t.an ? undefined : `${0.5 + i * 0.08}s` }">{{ txt(z.t) }}</b></component>
      </div>
      <div v-if="bild.tausch" class="g6-tausch" role="group" aria-label="Ziffern vertauschen">
        <span class="g6-ziffern"><b v-for="(x, i) in ziffern(String(bild.tausch.von))" :key="i" :class="`g6-ziffer--${i}`">{{ x }}</b></span>
        <i class="g6-pfeil" />
        <span class="g6-ziffern"><b v-for="(x, i) in ziffern(txt(bild.tausch.zu))" :key="`${i}${txt(bild.tausch.zu)}`" :class="[x === '?' ? 'g6-ziffer--leer' : `g6-ziffer--${1 - i}`, { [`g6-tauscht-${i}`]: neu(bild.tausch.zu) }]">{{ x }}</b></span>
        <strong class="g6-plus" :class="{ 'g6-plus--zu': !bild.tausch.plus }"><span v-if="bild.tausch.plus" :key="txt(bild.tausch.plus)" :class="{ 'g6-auf': neu(bild.tausch.plus) }">{{ txt(bild.tausch.plus) }}</span></strong>
      </div>
      <div v-if="bild.code" class="g6-schloss" :class="{ 'g6-schloss--auf': fertig }" role="img" :aria-label="fertig ? `Das Schloss ist offen: ${bild.code}` : 'Das Schloss ist zu'">
        <svg viewBox="0 0 60 34" aria-hidden="true"><path d="M12 34 V20 a18 16 0 0 1 36 0 V34" /></svg>
        <span><b v-for="(x, i) in fertig ? [...String(bild.code)] : ['?', '?']" :key="`${i}${x}`" :class="{ 'g6-auf': fertig }">{{ x }}</b></span>
      </div>
    </template>

    <template v-else-if="bild.art === 'waage'">
      <div v-for="(w, n) in bild.waagen" :key="n" class="g6-waage" :class="{ 'g6-waage--klein': bild.waagen.length > 1 }" role="group" :aria-label="bild.waagen.length > 1 ? (n ? 'Untere Waage' : 'Obere Waage') : 'Waage'">
        <div class="g6-balken" :style="{ transform: `rotate(${3 * (w.kipp?.[fertig ? 1 : 0] ?? 0)}deg)` }">
          <div v-for="(s, seite) in [linke(w), w.rechts]" :key="`${seite}${getauscht(w, seite)}`" class="g6-schale" :class="{ 'g6-schale--neu': getauscht(w, seite) }">
            <span class="g6-stapel">
              <i v-for="i in s.w" :key="`w${i}`" class="g6-wuerfel" :class="{ 'g6-fliegt': geht(s, 'w', i) }" :style="{ transitionDelay: `${i * 80}ms` }"><b v-if="w.wert?.w" :key="txt(w.wert.w)" :class="{ 'g6-auf': neu(w.wert.w) }">{{ txt(w.wert.w) }}</b></i>
              <i v-for="i in s.k ?? 0" :key="`k${i}`" class="g6-kugel" :style="{ animationDelay: `${i * 90}ms` }"><b v-if="w.wert?.k" :key="txt(w.wert.k)" :class="{ 'g6-auf': neu(w.wert.k) }">{{ txt(w.wert.k) }}</b></i>
            </span>
            <span v-if="s.kg" class="g6-kg" :class="{ 'g6-fliegt': geht(s, 'kg'), 'g6-an': s.kg.an }"><b :key="txt(s.kg)" :class="{ 'g6-auf': neu(s.kg) }">{{ txt(s.kg) }}</b></span>
          </div>
        </div>
        <div class="g6-fuss" />
      </div>
    </template>

    <template v-else>
      <div class="g6-zeilen">
        <component
          :is="bild.tippbar ? 'button' : 'div'" v-for="(z, r) in bild.zeilen" :key="r" class="g6-zeile" :class="{ 'g6-an': z.an || getippt.includes(r), 'g6-zeile--summe': bild.summe }"
          v-bind="bild.tippbar ? { type: 'button', disabled: fertig, 'aria-pressed': getippt.includes(r), 'data-op': r } : {}" @click="bild.tippbar && emit('tippen', r)"
        >
          <small>{{ r + 1 }}</small>
          <template v-for="(x, i) in z.zeichen" :key="i">
            <span v-if="i">{{ z.op }}</span>
            <span class="g6-symbol" :class="`g6-symbol--${x}`">
              <svg viewBox="0 0 40 40" role="img" :aria-label="NAME[x]"><circle v-if="x === 0" cx="20" cy="20" r="18" /><path v-else-if="x === 1" d="M20 2 L39 37 H1 Z" /><rect v-else x="3" y="3" width="34" height="34" rx="4" /></svg>
              <b :key="txt(bild.werte[x])" :class="{ 'g6-auf': neu(bild.werte[x]) }" :style="{ animationDelay: `${(r + i) * 0.12}s` }">{{ txt(bild.werte[x]) }}</b>
            </span>
          </template>
          <span>=</span><b class="g6-ergebnis">{{ z.ergebnis.t }}</b>
        </component>
      </div>
      <p v-if="bild.summe" class="g6-summe" :class="{ 'g6-an': bild.summe.t.an || bild.summe.r.an }"><b :key="txt(bild.summe.t)" :class="{ 'g6-auf': neu(bild.summe.t) }">{{ txt(bild.summe.t) }}</b> = <b :key="`r${txt(bild.summe.r)}`" :class="{ 'g6-auf': neu(bild.summe.r) }">{{ txt(bild.summe.r) }}</b></p>
    </template>
  </div>
</template>

<style scoped>
.g6 { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--abstand-3); width: 100%; min-height: var(--spiel-erkbild); color: var(--aufg-frage-text); font-size: var(--spiel-geschichte); }
.g6 b { display: inline-block; }
.g6 i { font-style: normal; }
.g6 button { font: inherit; color: inherit; }
.g6-an { border-color: var(--aufg-gold-1) !important; }
.g6-gold { color: var(--aufg-gold-1); }
.g6-pfeil { flex: none; width: 0; height: 0; border: 0.35em solid transparent; border-left: 0.5em solid var(--aufg-gold-rand); border-right-width: 0; }

.g6-film { display: grid; gap: var(--abstand-3) 0; width: min(100%, 460px); font-weight: var(--gewicht-fett); }
.g6-film > span { box-sizing: border-box; display: flex; align-items: center; justify-content: center; justify-self: center; min-height: 2.3em; white-space: nowrap; border: var(--linie-mittel) solid transparent; border-radius: var(--radius-klein); }
.g6-hin, .g6-rueck { gap: 0.35em; padding: 0 0.5em; }
.g6-hin { grid-row: 1; color: var(--aufg-knopf-text); background: var(--aufg-antwort-a-1); }
.g6-hin .g6-pfeil { border-left-color: var(--aufg-knopf-text); }
.g6-wert { grid-row: 2; width: calc(100% - 8px); max-width: 4.6em; background: var(--aufg-zweit-flaeche); }
.g6-film .g6-wert { border-color: var(--aufg-teil-rand-erk); min-height: 2.6em; }
.g6-film .g6-wert--leer { border-style: dashed; }
.g6-rueck { grid-row: 3; color: var(--aufg-gold-text); background: var(--aufg-gold-hinter); }
.g6-film .g6-rueck { border-color: var(--aufg-gold-rand); }
.g6-rueck .g6-pfeil { rotate: 180deg; border-left-color: var(--aufg-gold-1); }
.g6-film .g6-rueck--leer { visibility: hidden; }
.g6-film--lang .g6-hin, .g6-film--lang .g6-rueck { padding: 0 0.3em; }
.g6-lauf { animation: g6-lauf 0.6s ease-in-out; }

.g6-paare { display: grid; grid-template-columns: 5.5em 2.9em auto 2.9em 5.5em; align-items: center; justify-items: center; gap: var(--abstand-1); font-weight: var(--gewicht-fett); }
.g6-paare > b, .g6-paare > i { padding: 0.2em 0; }
.g6-paare .g6-pfeil { grid-column: 3; padding: 0; }
.g6-hinein, .g6-heraus { width: 100%; text-align: center; color: var(--aufg-knopf-text); border-radius: var(--radius-klein); }
.g6-hinein { grid-column: 2; background: var(--aufg-antwort-a-1); }
.g6-heraus { grid-column: 4; background: var(--aufg-antwort-b-1); }
.g6-sprung { box-sizing: border-box; grid-row: 1 / 3; display: flex; align-items: center; width: 100%; height: 70%; white-space: nowrap; }
.g6-sprung--l { grid-column: 1; justify-content: flex-end; padding-right: 0.4em; border-right: 0; font-size: 0.85em; }
.g6-sprung--r { grid-column: 5; padding-left: 0.4em; }
.g6-sprung--l::after, .g6-sprung--r::before { content: ''; width: 0.5em; height: 100%; margin: 0 0.35em; border: var(--linie-mittel) solid var(--aufg-gold-1); }
.g6-sprung--l::after { order: 1; margin-right: 0; border-right: 0; border-radius: 0.6em 0 0 0.6em; }
.g6-sprung--r::before { margin-left: 0; border-left: 0; border-radius: 0 0.6em 0.6em 0; }
.g6-streifen { width: 100%; }

.g6-saetze { box-sizing: border-box; display: grid; gap: 0.15em; max-width: 100%; margin: 0; padding: var(--abstand-2) var(--abstand-3); list-style: none; font-size: 0.86em; line-height: 1.35; text-align: left; background: var(--aufg-zweit-flaeche); border-radius: var(--radius-klein); }
.g6-saetze li { opacity: 0.6; }
.g6-saetze .g6-saetze--an { opacity: 1; font-weight: var(--gewicht-fett); color: var(--aufg-gold-text); }
.g6-sieb { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); max-width: 100%; }
.g6-sieb--zehner { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 3px; width: 100%; max-width: 480px; font-size: 0.86em; }
.g6-zahl { box-sizing: border-box; display: grid; place-items: center; min-width: 2.7em; min-height: 2.3em; padding: 0; white-space: nowrap; font-weight: var(--gewicht-fett); background: var(--aufg-faerbe-leer); border: var(--linie-mittel) solid var(--aufg-teil-rand-erk); border-radius: var(--radius-klein); transition: opacity 0.7s ease-in, transform 0.7s ease-in, background 0.3s; }
.g6-sieb--zehner .g6-zahl { min-width: 0; }
.g6-zahl.g6-an { background: var(--aufg-gold-hinter); }
.g6-zahl--faellt { opacity: 0.18; transform: translateY(8px) scale(0.86); }
.g6-zahl.g6-zahl--bleibt { color: var(--aufg-knopf-text); background: var(--aufg-richtig); border-color: var(--aufg-richtig) !important; opacity: 1; }

.g6-tausch { display: flex; align-items: center; justify-content: center; gap: var(--abstand-3); padding-top: var(--abstand-4); font-size: 1.25em; font-weight: var(--gewicht-fett); }
.g6-ziffern { display: flex; gap: 3px; }
.g6-ziffern b { box-sizing: border-box; display: grid; place-items: center; width: 1.7em; height: 2em; color: var(--aufg-knopf-text); border-radius: var(--radius-klein); }
.g6-ziffern .g6-ziffer--0 { background: var(--aufg-antwort-a-1); }
.g6-ziffern .g6-ziffer--1 { background: var(--aufg-antwort-b-1); }
.g6-ziffern .g6-ziffer--leer { color: var(--aufg-gold-1); border: var(--linie-mittel) dashed var(--aufg-gold-1); }
.g6-plus { min-width: 2.6em; color: var(--aufg-gold-1); white-space: nowrap; }
.g6-plus span { display: inline-block; }
.g6-plus--zu { display: none; }
.g6-tauscht-0 { animation: g6-bogen-l 0.9s ease-in-out both; }
.g6-tauscht-1 { animation: g6-bogen-r 0.9s ease-in-out both; }

.g6-schloss { display: grid; justify-items: center; margin-top: var(--abstand-2); }
.g6-schloss svg { width: 3em; margin-bottom: -2px; fill: none; stroke: var(--aufg-gold-1); stroke-width: 6; transform-origin: 80% 100%; transition: transform 0.6s 0.5s ease-out; }
.g6-schloss--auf svg { stroke: var(--aufg-richtig); transform: translateY(-3px) rotate(16deg); }
.g6-schloss > span { position: relative; display: flex; gap: 0.5em; justify-content: center; min-width: 3.6em; padding: 0.3em 0.5em; font-size: 1.15em; color: var(--aufg-knopf-text); background: var(--aufg-gold-1); border-radius: var(--radius-klein); }
.g6-schloss--auf > span { background: var(--aufg-richtig); }

.g6-waage { display: flex; flex-direction: column; align-items: center; width: min(100%, 460px); }
.g6-balken { box-sizing: border-box; display: grid; grid-template-columns: 1fr 1fr; gap: var(--abstand-5); width: 100%; border-bottom: var(--linie-aktiv) solid var(--aufg-gold-1); transition: transform 0.9s 0.5s ease-in-out; }
.g6-schale { display: flex; align-items: flex-end; justify-content: center; gap: var(--abstand-1); min-height: 6.6em; padding: 0 2px 3px; }
.g6-waage--klein .g6-schale { min-height: 2.6em; }
.g6-waage--klein:nth-of-type(2) .g6-schale { min-height: 5.2em; }
.g6-stapel { display: flex; flex-wrap: wrap-reverse; align-items: flex-end; justify-content: center; gap: 3px; }
.g6-stapel:empty { display: none; }
.g6-wuerfel, .g6-kugel { flex: none; display: grid; place-items: center; width: 1.8em; height: 1.8em; font-size: 0.9em; color: var(--aufg-knopf-text); }
.g6-wuerfel { background: var(--aufg-antwort-a-1); border-radius: var(--radius-klein); }
.g6-kugel { background: var(--aufg-antwort-b-1); border-radius: 50%; }
.g6-schale--neu .g6-kugel { animation: g6-rollt 0.6s ease-out both; }
.g6-schale--neu .g6-kg { animation: g6-rollt 0.6s 0.5s ease-out both; }
.g6-kg { box-sizing: border-box; flex: none; display: grid; place-items: center; min-height: 2.1em; padding: 0 0.5em; white-space: nowrap; font-size: 0.9em; font-weight: var(--gewicht-fett); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-text-klein); border-radius: var(--radius-klein); }
.g6-wuerfel, .g6-kg { transition: transform 0.7s ease-in, opacity 0.7s ease-in; }
.g6-fliegt { transform: translateY(-3em); opacity: 0; }
.g6-fuss { width: 0; height: 0; border: 0.7em solid transparent; border-bottom-color: var(--aufg-gold-1); border-top-width: 0; }

.g6-zeilen { display: grid; gap: var(--abstand-2); }
.g6-zeile { box-sizing: border-box; display: flex; align-items: center; gap: 0.35em; padding: 0.25em 0.6em; font-weight: var(--gewicht-fett); background: none; border: var(--linie-mittel) solid transparent; border-radius: var(--radius-klein); }
button.g6-zeile { background: var(--aufg-faerbe-leer); border-color: var(--aufg-teil-rand-erk); }
.g6-zeile.g6-an { background: var(--aufg-gold-hinter); }
.g6-zeile small { width: 1em; font-size: var(--text-normal); font-weight: normal; color: var(--aufg-text-klein); }
.g6-symbol { position: relative; display: grid; place-items: center; width: 1.9em; height: 1.9em; }
.g6-symbol svg { position: absolute; inset: 0; }
.g6-symbol b { position: relative; font-size: 0.86em; color: var(--aufg-knopf-text); }
.g6-symbol--0 { fill: var(--aufg-antwort-b-1); }
.g6-symbol--1 { fill: var(--aufg-antwort-a-1); }
.g6-symbol--1 b { top: 0.16em; }
.g6-symbol--2 { fill: var(--aufg-antwort-d-1); }
.g6-ergebnis { margin-left: auto; min-width: 2em; text-align: right; }
.g6-summe { min-width: 60%; margin: 0; padding: var(--abstand-2); text-align: center; font-weight: var(--gewicht-fett); border-top: var(--linie-aktiv) solid var(--aufg-teil-rand-erk); }

.g6-auf { animation: g6-auf 0.6s ease-out both; }
.g6-dreh { animation: g6-dreh 0.7s ease-in-out both; }
.g6-von-rechts { animation: g6-von-rechts 0.9s ease-in-out both; }
.g6-von-links { animation: g6-von-links 0.9s ease-in-out both; }
@keyframes g6-auf { 0% { opacity: 0; transform: scale(0.5); } 60% { opacity: 1; transform: scale(1.2); } }
@keyframes g6-dreh { from { opacity: 0; transform: rotateX(180deg); } }
@keyframes g6-von-rechts { 0% { opacity: 0; transform: translateX(4.4em); } 30% { opacity: 1; } }
@keyframes g6-von-links { 0% { opacity: 0; transform: translateX(-4.4em); } 30% { opacity: 1; } }
@keyframes g6-lauf { 50% { transform: translateY(-6px); filter: brightness(1.4); } }
@keyframes g6-bogen-l { 0% { transform: translateX(1.7em); } 50% { transform: translate(0.85em, -1.1em); } }
@keyframes g6-bogen-r { 0% { transform: translateX(-1.7em); } 50% { transform: translate(-0.85em, 1.1em); } }
@keyframes g6-rollt { from { opacity: 0; transform: translateX(-2.5em) rotate(-180deg); } }
@media (prefers-reduced-motion: reduce) { .g6 * { animation: none !important; transition: none !important; } }
</style>

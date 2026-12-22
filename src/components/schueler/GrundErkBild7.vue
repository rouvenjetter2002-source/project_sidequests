<script setup lang="ts">
/* Die Bilder der Erklärungen zu Grundoperationen, Level 7: Änderungen, Rechteck, Vergleich, Kreis der letzten Ziffern, Tore, Gruppen mit Rest, Paare.
   «fertig»: Die Karte ist gelöst, jetzt bewegt sich das Bild zur Antwort. Alle Bilder behalten dabei ihre Grösse. */
import { computed } from 'vue'
import type { GrundBild7 } from '../../api/erklaerungGrund7'
import type { Wechsel } from '../../api/erklaerungGrund3'

const props = defineProps<{ bild: GrundBild7; fertig: boolean; getippt: number[] }>()
const emit = defineEmits<{ tippen: [i: number] }>()
const txt = (w: Wechsel) => (props.fertig ? w.d ?? w.t : w.t)
const neu = (w: Wechsel) => props.fertig && w.d !== undefined

/* Änderungen: Jede Zeile beginnt dort, wo die vorherige aufhört */
const START = 52
const JE = 2.2
const treppe = computed(() => {
  const b = props.bild
  if (b.art !== 'wirkung') return []
  let x = START
  const zeilen = b.d.map((d, i) => {
    const von = x
    x += d * JE
    return { name: i ? 'zweite Zahl' : 'erste Zahl', links: Math.min(von, x), breit: Math.abs(d) * JE, plus: d > 0, text: `${Math.abs(d)} ${d > 0 ? 'mehr' : 'weniger'}`, da: b.bis > i || (b.frage === i && props.fertig), fragt: b.frage === i, balken: false }
  })
  return [{ name: 'vorher', links: 0, breit: START, plus: true, text: '', da: true, fragt: false, balken: true }, ...zeilen, { name: 'nachher', links: 0, breit: x, plus: true, text: '', da: b.frage === 2 && props.fertig, fragt: b.frage === 2, balken: true }]
})

/* Gruppen: volle Gruppen, dann der Rest, dann die neuen Punkte */
const gruppen = computed(() => {
  const b = props.bild
  if (b.art !== 'gruppen') return []
  const teile = (n: number, neue: boolean) => [...Array.from({ length: Math.floor(n / b.m) }, () => ({ n: b.m, neue })), ...(n % b.m ? [{ n: n % b.m, neue }] : [])]
  return [...teile(b.n, false), ...(b.dazu ? teile(b.dazu, true) : [])]
})
const zeigtNeue = computed(() => props.bild.art === 'gruppen' && (props.bild.schonDa || props.fertig))
const passt = (n: number) => props.fertig && props.bild.art === 'zahlen' && props.bild.bleibt.includes(n)
const faellt = (n: number) => props.fertig && props.bild.art === 'zahlen' && !props.bild.bleibt.includes(n)
</script>

<template>
  <div class="g7">
    <p v-if="'kopf' in bild" class="g7-kopf">{{ bild.kopf }}</p>
    <p v-if="'satz' in bild" class="g7-satz">{{ bild.satz }}</p>

    <div v-if="bild.art === 'wirkung'" class="g7-treppe" role="group" aria-label="So ändert sich das Ergebnis">
      <template v-for="(r, i) in treppe" :key="i">
        <small>{{ r.name }}</small>
        <span class="g7-spur">
          <i v-if="r.da" class="g7-stueck" :class="[r.balken ? 'g7-stueck--ganz' : r.plus ? 'g7-stueck--plus' : 'g7-stueck--weg', { 'g7-waechst': r.fragt }]" :style="{ left: `${r.links}%`, width: `${r.breit}%`, transformOrigin: r.balken || r.plus ? 'left' : 'right' }" />
          <b v-if="!r.balken && r.da" :class="{ 'g7-auf': r.fragt }" :style="r.links > 50 ? { right: `${100 - r.links + 1.5}%` } : { left: `${r.links + r.breit + 1.5}%` }">{{ r.text }}</b>
          <b v-else-if="r.fragt && !r.da" class="g7-gold" :style="{ left: '2%' }">?</b>
        </span>
      </template>
    </div>

    <div v-else-if="bild.art === 'rechteck'" class="g7-rechteck" :class="{ 'g7-rechteck--spalte': bild.spalte }" role="group" aria-label="Rechteck aus Reihen und Feldern">
      <span class="g7-oben"><b :key="txt(bild.oben)" :class="{ 'g7-auf': neu(bild.oben), 'g7-gold': bild.oben.an }">{{ txt(bild.oben) }}</b><template v-if="bild.oben.t !== '' "> pro Reihe</template></span>
      <span class="g7-links" :class="{ 'g7-links--zu': !txt(bild.links) }"><b :key="txt(bild.links)" :class="{ 'g7-auf': neu(bild.links), 'g7-gold': bild.links.an }">{{ txt(bild.links) }}</b><small>Reihen</small></span>
      <span class="g7-haupt"><b v-if="bild.mitte" :key="txt(bild.mitte)" :class="{ 'g7-auf': neu(bild.mitte) }">{{ txt(bild.mitte) }}</b></span>
      <span v-if="bild.reihe" class="g7-reihe" :class="[bild.reihe.plus ? 'g7-dazu' : 'g7-weg', { 'g7-reihe--gross': bild.reihe.gross, 'g7-reihe--faellt': fertig && neu(bild.reihe.t) && !bild.reihe.plus }]"><b :key="txt(bild.reihe.t)" :class="{ 'g7-auf': neu(bild.reihe.t) }">{{ txt(bild.reihe.t) }}</b></span>
      <span v-else class="g7-reihe g7-reihe--leer" />
      <span v-if="bild.spalte" class="g7-spalte" :class="[bild.spalte.plus ? 'g7-dazu' : 'g7-weg', { 'g7-spalte--faellt': fertig && !bild.spalte.plus }]"><b :key="txt(bild.spalte.t)" :class="{ 'g7-auf': neu(bild.spalte.t) }">{{ txt(bild.spalte.t) }}</b></span>
    </div>

    <div v-else-if="bild.art === 'vergleich'" class="g7-vergleich" role="group" aria-label="Was dazukommt und was wegfällt">
      <template v-for="(x, i) in [bild.plus, bild.weg]" :key="i">
        <small>{{ i ? 'fällt weg' : 'kommt dazu' }}</small>
        <span class="g7-spur"><i class="g7-leiste" :class="i ? 'g7-weg' : 'g7-dazu'" :style="{ width: `${bild.laenge[i][fertig ? 1 : 0]}%` }"><b :key="txt(x)" :class="{ 'g7-auf': neu(x) }">{{ txt(x) }}</b></i></span>
      </template>
      <span class="g7-unterschied"><b v-if="txt(bild.unterschied)" :key="txt(bild.unterschied)" :class="{ 'g7-auf': neu(bild.unterschied) }">Unterschied: {{ txt(bild.unterschied) }}</b></span>
    </div>

    <div v-else-if="bild.art === 'kreis'" class="g7-kreis" role="group" aria-label="Kreis der letzten Ziffern">
      <svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="72" /></svg>
      <span
        v-for="(x, i) in bild.ziffern" :key="i" class="g7-feld" :class="[`g7-feld--${i}`, { 'g7-an': x.an || (fertig && bild.ziel === i), 'g7-feld--leer': !txt(x) }]"
      >
        <template v-if="fertig && bild.lauf"><i v-for="r in Math.ceil(bild.lauf / 4)" v-show="(r - 1) * 4 + i < bild.lauf" :key="r" class="g7-blitz" :style="{ animationDelay: `${((r - 1) * 4 + i) * (bild.lauf > 4 ? 0.13 : 0.3)}s` }" /></template>
        <b :key="txt(x)" :class="{ 'g7-auf': neu(x) }">{{ txt(x) }}</b><small>{{ i + 1 }}</small>
      </span>
      <strong><b :key="txt(bild.mitte)" :class="{ 'g7-auf': neu(bild.mitte), 'g7-gold': bild.mitte.an }">{{ txt(bild.mitte) }}</b></strong>
    </div>

    <template v-else-if="bild.art === 'zahlen'">
      <p class="g7-schild">{{ bild.schild }}</p>
      <div class="g7-zahlen" role="group" aria-label="Zahlen">
        <component
          :is="bild.tippbar ? 'button' : 'span'" v-for="(n, i) in bild.zahlen" :key="n" class="g7-zahl" :class="{ 'g7-an': getippt.includes(n), 'g7-zahl--passt': passt(n), 'g7-zahl--faellt': faellt(n) }" :style="{ transitionDelay: `${i * 70}ms` }"
          v-bind="bild.tippbar ? { type: 'button', disabled: fertig, 'aria-pressed': getippt.includes(n), 'data-op': n } : {}" @click="bild.tippbar && emit('tippen', n)"
        >{{ n }}</component>
      </div>
    </template>

    <template v-else-if="bild.art === 'tore'">
      <div class="g7-tore" role="group" aria-label="Zwei Tore">
        <span v-for="(t, i) in bild.tore" :key="i" class="g7-torname" :class="`g7-torname--${i}`"><b>Tor {{ i + 1 }}</b>{{ t }}</span>
        <span class="g7-bahn">
          <i v-for="i in 2" :key="i" class="g7-tor" :class="[`g7-tor--${i}`, { 'g7-tor--auf': bild.wo[fertig ? 1 : 0] >= i, 'g7-tor--zu': i === 2 && fertig && bild.wo[1] === 1 }]" />
          <b class="g7-laeufer" :class="{ 'g7-laeufer--stopp': fertig && bild.wo[1] === 1, 'g7-laeufer--durch': fertig && bild.wo[1] === 2 }" :style="{ left: `${[12, 50, 88][bild.wo[fertig ? 1 : 0]]}%` }">{{ txt(bild.zahl) }}</b>
        </span>
      </div>
      <p class="g7-unten">
        <b v-if="bild.rechnung" :key="txt(bild.rechnung)" :class="{ 'g7-auf': neu(bild.rechnung) }">{{ txt(bild.rechnung) }}</b>
        <b v-if="bild.schluss && fertig" class="g7-stempel">{{ bild.schluss }}</b>
      </p>
    </template>

    <template v-else-if="bild.art === 'gruppen'">
      <div class="g7-gruppen" role="group" :aria-label="`Punkte in Gruppen zu ${bild.m}`">
        <span v-for="(x, i) in gruppen" :key="i" class="g7-gruppe" :class="{ 'g7-gruppe--rest': x.n < bild.m, 'g7-gruppe--neu': x.neue, 'g7-gruppe--wartet': x.neue && !zeigtNeue, 'g7-faellt-ein': x.neue && fertig && !bild.schonDa, 'g7-puls': x.n < bild.m && fertig && (bild.schonDa || !bild.dazu) }"><i v-for="p in bild.m" :key="p" :class="{ 'g7-luecke': p > x.n }" /></span>
      </div>
      <p class="g7-unten"><b :key="txt(bild.schild)" :class="{ 'g7-auf': neu(bild.schild), 'g7-gold': bild.schild.an }">{{ txt(bild.schild) }}</b></p>
    </template>

    <template v-else-if="bild.art === 'paare'">
      <div class="g7-paare" role="group" aria-label="Zahlen in Paaren">
        <template v-for="(x, i) in bild.spalten" :key="i">
          <span v-if="x" class="g7-paar" :class="{ 'g7-paar--an': bild.an.includes(i) }" :style="{ '--g7-spaet': `${i * 0.09}s` }"><b>{{ x[0] }}</b><b class="g7-hinten" :class="{ 'g7-klappt': !txt(bild.schild) && bild.an[0] === 0 }">{{ x[1] }}</b><small :key="txt(bild.summen[i])" :class="{ 'g7-auf': neu(bild.summen[i]) }">{{ txt(bild.summen[i]) }}</small></span>
          <span v-else class="g7-punkte">…</span>
        </template>
      </div>
      <p class="g7-unten"><b :key="txt(bild.schild)" :class="{ 'g7-auf': neu(bild.schild), 'g7-gold': bild.schild.an }">{{ txt(bild.schild) }}</b></p>
    </template>

    <template v-else-if="bild.art === 'schritte'">
      <div class="g7-schritte" :class="{ 'g7-schritte--zahlen': bild.punkte }" role="group" aria-label="Schritte von Zahl zu Zahl">
        <template v-for="(n, i) in [...bild.zahlen, bild.ende]" :key="i">
          <span v-if="i" class="g7-hupf" :class="{ 'g7-hupf--an': fertig }" :style="{ animationDelay: `${i * 0.2}s` }"><template v-if="i === bild.zahlen.length">…</template><template v-else>+ {{ bild.schritt }}</template></span>
          <b :class="{ 'g7-lauf': fertig && bild.punkte }" :style="{ animationDelay: `${i * 0.2}s` }">{{ n }}</b>
        </template>
      </div>
      <p class="g7-unten"><b :key="txt(bild.schild)" :class="{ 'g7-auf': neu(bild.schild), 'g7-gold': bild.schild.an }">{{ txt(bild.schild) }}</b></p>
    </template>

    <div v-else class="g7-versuche" role="group" aria-label="Versuche">
      <small>Paare</small><small>letzte Zahl</small><small>Summe</small>
      <template v-for="(r, i) in bild.zeilen" :key="i">
        <b v-for="(x, k) in [r.paare, r.bis, r.summe]" :key="k" :class="{ 'g7-an': x.an, 'g7-ziel': fertig && r.ziel }"><span :key="txt(x)" :class="{ 'g7-auf': neu(x) }" :style="{ animationDelay: `${i * 0.2}s` }">{{ txt(x) }}</span></b>
      </template>
    </div>
  </div>
</template>

<style scoped>
.g7 { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--abstand-3); width: 100%; min-height: var(--spiel-erkbild); color: var(--aufg-frage-text); font-size: var(--spiel-geschichte); }
.g7 { overflow-x: clip; }
.g7 p { margin: 0; }
.g7 i { font-style: normal; }
.g7 b, .g7 b > span { display: inline-block; }
.g7 button { font-family: inherit; font-size: inherit; color: inherit; }
.g7 small { font-size: 0.82em; color: var(--aufg-text-klein); }
.g7-gold { color: var(--aufg-gold-1); }
.g7-an { border-color: var(--aufg-gold-1) !important; }
.g7-kopf { font-weight: var(--gewicht-fett); white-space: nowrap; }
.g7-satz { max-width: 440px; padding: var(--abstand-1) var(--abstand-2); text-align: center; line-height: 1.3; font-size: 0.92em; font-weight: var(--gewicht-fett); background: var(--aufg-zweit-flaeche); border-radius: var(--radius-klein); }
.g7-dazu { color: var(--aufg-knopf-text); background: var(--aufg-antwort-b-1); }
.g7-weg { color: var(--aufg-knopf-text); background: var(--aufg-antwort-d-1); }
.g7-unten { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-3); min-height: 2em; font-size: 1.1em; }

.g7-treppe, .g7-vergleich { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: var(--abstand-2) var(--abstand-3); width: min(100%, 460px); }
.g7-treppe small, .g7-vergleich small { text-align: right; white-space: nowrap; }
.g7-spur { position: relative; height: 1.9em; border-radius: var(--radius-klein); background: var(--aufg-zweit-flaeche); }
.g7-vergleich .g7-spur { height: 2.4em; }
.g7-spur > b { position: absolute; top: 50%; translate: 0 -50%; white-space: nowrap; }
.g7-stueck { position: absolute; inset-block: 0; border-radius: var(--radius-klein); }
.g7-stueck--ganz { background: var(--aufg-antwort-a-1); }
.g7-stueck--plus { background: var(--aufg-antwort-b-1); }
.g7-stueck--weg { background: var(--aufg-antwort-d-1); }
.g7-waechst { animation: g7-waechst 0.9s ease-in-out both; }
.g7-leiste { box-sizing: border-box; display: flex; align-items: center; justify-content: center; min-width: 2.2em; height: 100%; border-radius: var(--radius-klein); transition: width 0.9s ease-in-out; }
.g7-unterschied { grid-column: 1 / -1; min-height: 1.6em; text-align: center; color: var(--aufg-gold-1); }

.g7-rechteck { display: grid; grid-template: auto 6.4em 2em / 4.2em minmax(0, 11em) 3em; gap: 2px; justify-content: center; width: 100%; padding-right: 1.2em; box-sizing: border-box; }
.g7-oben { grid-area: 1 / 2 / 2 / 4; text-align: center; padding-bottom: 0.2em; }
.g7-links { grid-area: 2 / 1; display: flex; flex-direction: column; align-items: flex-end; justify-content: center; padding-right: 0.5em; line-height: 1.2; }
.g7-links--zu { display: none; }
.g7-rechteck:has(.g7-links--zu) { grid-template-columns: 0 minmax(0, 11em) 3em; padding-right: 0; }
.g7-haupt { grid-area: 2 / 2 / 3 / 4; display: grid; place-items: center; font-size: 1.1em; color: var(--aufg-knopf-text); background: repeating-linear-gradient(var(--aufg-antwort-a-1) 0 0.72em, var(--st-jedes) 0.72em 0.8em); border-radius: var(--radius-klein); }
.g7-haupt b { padding: 0.1em 0.5em; background: var(--aufg-antwort-a-1); border-radius: var(--radius-klein); }
.g7-reihe { grid-area: 3 / 2 / 4 / 4; display: grid; place-items: center; border-radius: var(--radius-klein); transition: transform 0.8s 0.4s ease-in, opacity 0.8s 0.4s ease-in; }
.g7-reihe.g7-dazu { animation: g7-von-unten 0.7s ease-out both; }
.g7-reihe--faellt { transform: translateY(5px); opacity: 0.7; }
.g7-rechteck:has(.g7-reihe--gross) { grid-template-rows: auto 4.2em 4.2em; }
.g7-rechteck--spalte .g7-haupt { grid-area: 2 / 2 / 4 / 3; }
.g7-rechteck--spalte .g7-links { grid-area: 2 / 1 / 4 / 2; }
.g7-rechteck--spalte .g7-reihe--leer { display: none; }
.g7-spalte { grid-area: 2 / 3 / 4 / 4; display: grid; place-items: center; border-radius: var(--radius-klein); white-space: nowrap; transition: transform 0.8s 0.4s ease-in, opacity 0.8s 0.4s ease-in; }
.g7-spalte.g7-dazu { animation: g7-von-rechts 0.7s ease-out both; }
.g7-spalte--faellt { transform: translateX(8px); opacity: 0.7; }

.g7-kreis { position: relative; width: 12.5em; height: 12.5em; }
.g7-kreis svg { position: absolute; inset: 0; fill: none; stroke: var(--aufg-gold-rand); stroke-width: 4; stroke-dasharray: 5 7; }
.g7-kreis strong { position: absolute; inset: 0; display: grid; place-items: center; }
.g7-feld { box-sizing: border-box; position: absolute; display: grid; place-items: center; width: 3.1em; height: 3.1em; margin: -1.55em; background: var(--aufg-karte); border: var(--linie-aktiv) solid var(--aufg-teil-rand-erk); border-radius: 50%; }
.g7-feld b { font-size: 1.3em; }
.g7-feld small { position: absolute; z-index: 1; top: -0.8em; left: -0.8em; display: grid; place-items: center; width: 1.7em; height: 1.7em; font-weight: var(--gewicht-fett); color: var(--aufg-knopf-text); background: var(--aufg-antwort-a-1); border-radius: 50%; }
.g7-feld--leer { border-style: dashed; }
.g7-feld--0 { top: 14%; left: 50%; }
.g7-feld--1 { top: 50%; left: 86%; }
.g7-feld--2 { top: 86%; left: 50%; }
.g7-feld--3 { top: 50%; left: 14%; }
.g7-blitz { position: absolute; inset: -3px; border: var(--linie-aktiv) solid var(--aufg-gold-1); border-radius: 50%; opacity: 0; animation: g7-blitz 0.5s ease-out; }

.g7-schild { padding: var(--abstand-1) var(--abstand-3); text-align: center; font-weight: var(--gewicht-fett); color: var(--aufg-gold-text); background: var(--aufg-gold-hinter); border-radius: var(--radius-klein); }
.g7-zahlen { display: grid; grid-template-columns: repeat(3, 5em); justify-content: center; gap: var(--abstand-2); }
button.g7-zahl, .g7-zahl { box-sizing: border-box; display: grid; place-items: center; min-height: 2.6em; padding: 0; font-weight: var(--gewicht-fett); background: var(--aufg-faerbe-leer); border: var(--linie-mittel) solid var(--aufg-teil-rand-erk); border-radius: var(--radius-klein); transition: opacity 0.6s ease-in, transform 0.6s ease-in, background 0.3s; }
.g7-zahl.g7-an { background: var(--aufg-gold-hinter); }
.g7-zahl.g7-zahl--passt { color: var(--aufg-knopf-text); background: var(--aufg-richtig); border-color: var(--aufg-richtig) !important; opacity: 1; }
.g7-zahl--faellt { opacity: 0.3; transform: translateY(5px) scale(0.92); }

.g7-tore { display: grid; grid-template-columns: 1fr 1fr; gap: var(--abstand-3) var(--abstand-2); width: min(100%, 460px); }
.g7-torname { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; text-align: center; font-size: 0.9em; line-height: 1.25; }
.g7-torname b { color: var(--aufg-gold-1); }
.g7-bahn { position: relative; grid-column: 1 / -1; height: 4em; background: var(--aufg-zweit-flaeche); border-radius: var(--radius-klein); }
.g7-tor { position: absolute; inset-block: 0; width: 6px; margin-left: -3px; background: var(--aufg-gold-1); border-radius: 3px; transform-origin: top; transition: transform 0.4s ease-in-out, background 0.4s; }
.g7-tor--1 { left: 28%; }
.g7-tor--2 { left: 72%; }
.g7-tor--auf { transform: scaleY(0.12); }
.g7-tor--zu { background: var(--aufg-falsch); }
.g7-laeufer { box-sizing: border-box; position: absolute; top: 50%; display: grid !important; place-items: center; min-width: 2.7em; height: 2.4em; padding: 0 0.3em; translate: -50% -50%; color: var(--aufg-knopf-text); background: var(--aufg-antwort-a-1); border-radius: var(--radius-klein); transition: left 1s 0.2s ease-in-out, background 0.3s 1.1s; }
.g7-laeufer--durch { background: var(--aufg-richtig); }
.g7-laeufer--stopp { background: var(--aufg-antwort-b-1); }
.g7-stempel { padding: 0.1em 0.6em; color: var(--aufg-knopf-text); background: var(--aufg-gold-1); border-radius: var(--radius-klein); animation: g7-stempel 0.5s 0.2s ease-out both; }

.g7-gruppen { display: flex; flex-wrap: wrap; align-content: center; justify-content: center; gap: 6px; max-width: 440px; }
.g7-gruppe { display: flex; gap: 3px; padding: 4px; border: var(--linie-mittel) solid var(--aufg-teil-rand-erk); border-radius: 999px; }
.g7-gruppe i { width: 0.72em; height: 0.72em; background: var(--aufg-antwort-a-1); border-radius: 50%; }
.g7-gruppe--neu i { background: var(--aufg-antwort-b-1); }
.g7-gruppe--rest { border-style: dashed; border-color: var(--aufg-gold-1); }
.g7-gruppe .g7-luecke { box-sizing: border-box; background: none; border: 1px dashed var(--aufg-text-klein); }
.g7-gruppe--wartet { visibility: hidden; }
.g7-faellt-ein { animation: g7-faellt-ein 0.7s ease-out both; }
.g7-puls { animation: g7-puls 0.7s 0.2s ease-in-out 1; }

.g7-paare { display: flex; justify-content: center; gap: 5px; max-width: 100%; }
.g7-paar { display: grid; justify-items: center; gap: 3px; opacity: 0.45; transition: opacity 0.4s; }
.g7-paar--an { opacity: 1; }
.g7-paar b { box-sizing: border-box; display: grid; place-items: center; min-width: 2.35em; height: 2.3em; padding: 0 0.2em; color: var(--aufg-knopf-text); background: var(--aufg-antwort-a-1); border-radius: var(--radius-klein); }
.g7-paar .g7-hinten { background: var(--aufg-antwort-b-1); }
.g7-paar .g7-klappt { animation: g7-klappt 0.6s var(--g7-spaet) ease-out both; }
.g7-paar small { min-height: 1.4em; color: var(--aufg-gold-1); font-weight: var(--gewicht-fett); }
.g7-punkte { align-self: center; }

.g7-schritte { display: flex; align-items: flex-end; justify-content: center; gap: 4px; }
.g7-schritte > b { box-sizing: border-box; display: grid; place-items: center; min-width: 2.4em; height: 2.4em; padding: 0 0.2em; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-teil-rand-erk); border-radius: var(--radius-klein); }
.g7-hupf { min-width: 1.9em; padding-bottom: 0.2em; margin-bottom: 1.9em; text-align: center; font-size: 0.86em; white-space: nowrap; border-top: var(--linie-aktiv) solid var(--aufg-gold-1); border-radius: 50% 50% 0 0; }
.g7-schritte--zahlen .g7-hupf { opacity: 0.5; }
.g7-schritte--zahlen > b { border-color: var(--aufg-gold-1); }
.g7-hupf--an, .g7-lauf { animation: g7-lauf 0.5s ease-in-out; }

.g7-versuche { display: grid; grid-template-columns: repeat(3, minmax(4.6em, auto)); gap: var(--abstand-2); text-align: center; }
.g7-versuche > b { box-sizing: border-box; display: grid; place-items: center; min-height: 2.3em; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-teil-rand-erk); border-radius: var(--radius-klein); transition: background 0.4s 0.8s, color 0.4s 0.8s; }
.g7-versuche > .g7-ziel { color: var(--aufg-knopf-text); background: var(--aufg-richtig); border-color: var(--aufg-richtig) !important; }

.g7-auf { animation: g7-auf 0.6s ease-out both; }
@keyframes g7-auf { 0% { opacity: 0; transform: scale(0.5); } 60% { opacity: 1; transform: scale(1.2); } }
@keyframes g7-waechst { from { transform: scaleX(0); } }
@keyframes g7-von-unten { from { opacity: 0; transform: translateY(1.6em); } }
@keyframes g7-von-rechts { from { opacity: 0; transform: translateX(1.6em); } }
@keyframes g7-blitz { 0% { opacity: 0; transform: scale(0.8); } 40% { opacity: 1; transform: scale(1.12); } 100% { opacity: 0; } }
@keyframes g7-stempel { from { opacity: 0; transform: scale(1.8) rotate(-8deg); } }
@keyframes g7-faellt-ein { from { opacity: 0; transform: translateY(-2em); } }
@keyframes g7-puls { 50% { transform: scale(1.18); } }
@keyframes g7-klappt { from { opacity: 0; transform: translateX(1em) rotate(60deg); } }
@keyframes g7-lauf { 50% { transform: translateY(-7px); } }
@media (prefers-reduced-motion: reduce) { .g7 * { animation: none !important; transition: none !important; } .g7-blitz { display: none; } }
</style>

<script setup lang="ts">
/* Handlungs-Aufgaben zu «Rechtecke und Zahlentricks»: Beet abstecken, Terme zu Beeten, Fläche schreiben, Beet teilen,
   Beet-Tabelle, Terme zum Trick, Trick bauen, Gedanken lesen, Körbe gerade/ungerade, Beweis Zeile für Zeile.
   Karten kann man ziehen oder antippen. Der Baustein meldet jede Änderung mit «aendern». Geprüft wird auf der Aufgabenseite (rechteckSpiel.ts). */
import { computed, ref } from 'vue'
import { beweisSumme, KORB_NAME, gegenText, schrittText, tabelleFeld, trickStaende, trickWert, umTerm, WIESE, type RechteckSpiel, type SpielMarke } from '../../api'
import BeetFigur from './BeetFigur.vue'
import { useZiehen } from './ziehen'

const props = defineProps<{ spiel: RechteckSpiel; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()
const s = computed(() => props.spiel)
const marke = (i: number) => (props.marken[i] ? `rs-${props.marken[i]}` : '')
const setze = (i: number, t: string) => { if (!props.gesperrt && props.ein[i] !== t) emit('aendern', props.ein.map((x, k) => (k === i ? t : x))) }
const wurzel = ref<HTMLElement | null>(null)
function tippe(e: Event, i: number, art: 'zahl' | 'term') {
  const el = e.target as HTMLInputElement
  el.value = art === 'zahl' ? el.value.replace(/\D/g, '').slice(0, 3) : el.value.replace(/[^\dnN+\-−()⋅·* ]/g, '').slice(0, 18)
  setze(i, el.value)
}
/** Enter: zum nächsten leeren Feld, sonst prüfen */
function enter() {
  const leer = [...(wurzel.value?.querySelectorAll<HTMLInputElement>('input') ?? [])].find((x) => x.value === '' && !x.disabled)
  if (leer) leer.focus()
  else emit('pruefen')
}

/* ---------- Karten in Plätze legen (Terme zu Beeten, Trick bauen): ein[Platz] = Nummer der Karte ---------- */
const platz = ref(0)
const liegt = (k: number) => props.ein.includes(String(k))
function legeAuf(k: number, p: number) {
  if (props.gesperrt) return
  const woher = props.ein.indexOf(String(k))
  /* Liegt dort schon eine Karte, tauschen die beiden */
  const neu = props.ein.map((x, i) => (i === p ? String(k) : i === woher ? props.ein[p] : x))
  emit('aendern', neu)
  const leer = neu.findIndex((x) => !x)
  platz.value = leer < 0 ? p : leer
}
function tippKarte(k: number) {
  const ziel = !props.ein[platz.value] && platz.value < props.ein.length ? platz.value : props.ein.findIndex((x) => !x)
  if (!liegt(k) && ziel >= 0) legeAuf(k, ziel)
}
function tippPlatz(p: number) { setze(p, ''); platz.value = p }
const karten = computed(() => (s.value.art === 'rPaare' ? s.value.karten : s.value.art === 'rTrick' ? s.value.karten.map(schrittText) : []))
const inPlatz = (p: number) => (props.ein[p] ? karten.value[Number(props.ein[p])] : '')

/* ---------- Körbe: ein[Karte] = Korb ---------- */
const gewaehlt = ref(0)
function inKorb(i: number, k: string) {
  if (props.gesperrt || i < 0) return
  const neu = props.ein.map((x, j) => (j === i ? k : x))
  emit('aendern', neu)
  gewaehlt.value = neu.findIndex((x) => !x)
}

const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({
  darf: () => !props.gesperrt,
  fallen: (k, ziel) => {
    if (s.value.art === 'rKoerbe') { if (ziel) inKorb(k, ziel); else if (props.ein[k]) { setze(k, ''); gewaehlt.value = k } }
    else if (ziel) legeAuf(k, Number(ziel))
    else if (liegt(k)) tippPlatz(props.ein.indexOf(String(k)))
  },
})
const geist = computed(() => { const k = zug.value?.teil ?? 0; return s.value.art === 'rKoerbe' ? s.value.terme[k].t : karten.value[k] })

/* ---------- Trick ---------- */
const luecke = (zeile: number) => (s.value.art === 'rKette' ? s.value.weg.indexOf(zeile) : -1)
const staende = computed(() => (s.value.art === 'rKette' || s.value.art === 'rLesen' ? trickStaende(s.value.schritte) : []))
const feldNr = (f: string) => (s.value.art === 'rTabelle' ? s.value.weg.indexOf(f) : -1)
const meiste = computed(() => (s.value.art === 'rPaare' ? Math.max(...s.value.plaetze.map((p) => p.beet?.breit ?? 0)) : 0))
const laengste = computed(() => (s.value.art === 'rPaare' ? Math.max(...s.value.plaetze.map((p) => (p.beet ? p.beet.kurz + 3.6 : 0))) : 0))
/** Nach dem Prüfen liegen die beiden Teile getrennt, mit ihren Flächen */
const schnitt = computed(() => Number(props.ein[0]))
const geteilt = computed(() => s.value.art === 'rSchnitt' && !!props.gesperrt && schnitt.value > 0 && schnitt.value < s.value.beet.kurz)
const teilTexte = computed(() => { const x = s.value; return x.art === 'rSchnitt' ? [umTerm({ a: x.beet.breit * x.beet.lang, b: x.beet.breit * schnitt.value }), String(x.beet.breit * (x.beet.kurz - schnitt.value))] : [] })
</script>

<template>
  <div ref="wurzel" class="rs" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <!-- Beet abstecken -->
    <div v-if="s.art === 'rBeet'" class="rs-beet" :class="marke(0) || marke(1)">
      <BeetFigur :beet="{ breit: Number(ein[0]), lang: s.lang, kurz: Number(ein[1]) }" :reihen="WIESE" :wiese="WIESE" :griff="!gesperrt" @ziehen="emit('aendern', [String($event.breit), String($event.kurz)])" />
    </div>

    <!-- Terme zu Beeten -->
    <template v-else-if="s.art === 'rPaare'">
      <div class="rs-plaetze" :class="{ 'rs-plaetze--bild': s.plaetze[0].beet }">
        <div v-for="(p, i) in s.plaetze" :key="i" class="rs-paar">
          <BeetFigur v-if="p.beet" class="rs-minibeet" :beet="p.beet" :reihen="meiste" :platz="laengste" klein />
          <span v-else class="rs-text"><b>{{ p.text.split(': ')[0] }}</b>{{ p.text.split(': ')[1] }}</span>
          <button type="button" class="rs-platz" :class="[marke(i), { 'rs-platz--voll': ein[i], 'rs-platz--an': platz === i && !ein[i] && !gesperrt, 'rs-platz--ueber': zug?.aktiv && zug.ueber === String(i) }]" :data-ziel="i" :disabled="gesperrt" :aria-label="`${p.text}: ${inPlatz(i) || 'leer'}`" @pointerdown="ein[i] && greif($event, Number(ein[i]))" @click="getippt(() => tippPlatz(i))">{{ inPlatz(i) }}</button>
        </div>
      </div>
      <div class="rs-reihe" role="group" aria-label="Karten"><button v-for="(t, i) in karten" :key="i" type="button" class="rs-karte" :class="{ 'rs-weg': liegt(i) }" :disabled="gesperrt || liegt(i)" @pointerdown="greif($event, i)" @click="getippt(() => tippKarte(i))">{{ t }}</button></div>
    </template>

    <!-- Fläche als Term -->
    <template v-else-if="s.art === 'rTerm'">
      <div v-if="s.form === 'bild'" class="rs-beet"><BeetFigur :beet="s.beet" :reihen="s.beet.breit" /></div>
      <label class="rs-ganz">Fläche: <input :class="marke(0)" class="rs-lang" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" :value="ein[0]" :disabled="gesperrt" aria-label="Fläche als Term" @input="tippe($event, 0, 'term')" @keydown.enter.prevent="enter" /></label>
    </template>

    <!-- Beet teilen -->
    <template v-else-if="s.art === 'rSchnitt'">
      <div class="rs-beet" :class="marke(0)">
        <BeetFigur :beet="s.beet" :reihen="s.beet.breit" teilbar :schnur="gesperrt ? undefined : schnitt" :luecke="geteilt ? schnitt : undefined" :texte="geteilt ? teilTexte : undefined" @schnur="setze(0, String($event))" />
      </div>
      <label v-if="s.ganz" class="rs-ganz">Ganze Fläche: <input :class="marke(1)" class="rs-lang" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" :value="ein[1]" :disabled="gesperrt" aria-label="Ganze Fläche ohne Klammer" @input="tippe($event, 1, 'term')" @keydown.enter.prevent="enter" /></label>
    </template>

    <!-- Beet-Tabelle -->
    <div v-else-if="s.art === 'rTabelle'" class="rs-tabelle" :style="{ '--spalten': s.laengen.length }">
      <small class="rs-ecke">Breite ⋅ Länge</small>
      <template v-for="f in [...s.laengen.map((_, i) => `l${i}`), 'b', ...s.laengen.map((_, i) => `f${i}`)]" :key="f">
        <input v-if="feldNr(f) >= 0" class="rs-feld" :class="[`rs-feld--${f[0]}`, { 'rs-feld--n': f[0] !== 'b' && s.laengen[Number(f[1])].a }, marke(feldNr(f))]" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" :value="ein[feldNr(f)]" :disabled="gesperrt" :aria-label="f === 'b' ? 'Breite' : `${f[0] === 'l' ? 'Länge' : 'Fläche'} von Teil ${Number(f[1]) + 1}`" @input="tippe($event, feldNr(f), 'term')" @keydown.enter.prevent="enter" />
        <span v-else class="rs-feld" :class="[`rs-feld--${f[0]}`, { 'rs-feld--n': f[0] !== 'b' && s.laengen[Number(f[1])].a }]">{{ tabelleFeld(s, f) }}</span>
      </template>
    </div>

    <!-- Rechtecke finden -->
    <div v-else-if="s.art === 'rFinden'" class="rs-finden">
      <div class="rs-finde rs-kind--kopf"><small>Breite</small><span /><small>Länge</small></div>
      <div v-for="(k, i) in s.breiten" :key="i" class="rs-finde">
        <b v-if="k" class="rs-fest">{{ k }}</b>
        <input v-else :class="marke(2 * i)" type="text" inputmode="numeric" autocomplete="off" :value="ein[2 * i]" :disabled="gesperrt" :aria-label="`Breite von Rechteck ${i + 1}`" @input="tippe($event, 2 * i, 'zahl')" @keydown.enter.prevent="enter" />
        <span>⋅</span>
        <input :class="marke(2 * i + 1)" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" :value="ein[2 * i + 1]" :disabled="gesperrt" :aria-label="`Länge von Rechteck ${i + 1}`" @input="tippe($event, 2 * i + 1, 'term')" @keydown.enter.prevent="enter" />
      </div>
    </div>

    <!-- Gegenbeispiel -->
    <div v-else-if="s.art === 'rGegen'" class="rs-beweis">
      <label v-for="(x, i) in s.saetze" :key="i" class="rs-zeile"><span>{{ gegenText(x) }}</span><span class="rs-bei">n = <input :class="marke(i)" type="text" inputmode="numeric" autocomplete="off" :value="ein[i]" :disabled="gesperrt" @input="tippe($event, i, 'zahl')" @keydown.enter.prevent="enter" /></span></label>
    </div>

    <!-- Terme zum Trick -->
    <ol v-else-if="s.art === 'rKette'" class="rs-kette">
      <li class="rs-zeile"><span>Denk dir eine Zahl.</span><b class="rs-term">n</b></li>
      <li v-for="(x, i) in s.schritte" :key="i" class="rs-zeile">
        <span>{{ schrittText(x) }}</span>
        <input v-if="luecke(i) >= 0" :class="marke(luecke(i))" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" :value="ein[luecke(i)]" :disabled="gesperrt" :aria-label="`Term nach: ${schrittText(x)}`" @input="tippe($event, luecke(i), 'term')" @keydown.enter.prevent="enter" />
        <b v-else class="rs-term">{{ umTerm(staende[i + 1]) }}</b>
      </li>
    </ol>

    <!-- Trick bauen -->
    <template v-else-if="s.art === 'rTrick'">
      <ol class="rs-kette rs-kette--bau">
        <li class="rs-zeile rs-zeile--fest">Denk dir eine Zahl.</li>
        <li v-for="(_, p) in ein" :key="p"><button type="button" class="rs-platz rs-platz--breit" :class="[marke(p), { 'rs-platz--voll': ein[p], 'rs-platz--an': platz === p && !ein[p] && !gesperrt, 'rs-platz--ueber': zug?.aktiv && zug.ueber === String(p) }]" :data-ziel="p" :disabled="gesperrt" :aria-label="`Platz ${p + 1}: ${inPlatz(p) || 'leer'}`" @pointerdown="ein[p] && greif($event, Number(ein[p]))" @click="getippt(() => tippPlatz(p))">{{ inPlatz(p) }}</button></li>
        <li class="rs-zeile rs-zeile--ziel">{{ s.ziel.a ? (s.ziel.b ? `Ergebnis: deine Zahl + ${s.ziel.b}` : 'Ergebnis: deine Zahl') : `Ergebnis: immer ${s.ziel.b}` }}</li>
      </ol>
      <div class="rs-reihe" role="group" aria-label="Anweisungen"><button v-for="(t, i) in karten" :key="i" type="button" class="rs-karte" :class="{ 'rs-weg': liegt(i) }" :disabled="gesperrt || liegt(i)" @pointerdown="greif($event, i)" @click="getippt(() => tippKarte(i))">{{ t }}</button></div>
    </template>

    <!-- Gedanken lesen -->
    <template v-else-if="s.art === 'rLesen'">
      <ol class="rs-kette rs-kette--text"><li class="rs-zeile">Denk dir eine Zahl.</li><li v-for="(x, i) in s.schritte" :key="i" class="rs-zeile">{{ schrittText(x) }}</li></ol>
      <div class="rs-kinder">
        <div class="rs-kind rs-kind--kopf"><span /><small>Ergebnis</small><small>gedachte Zahl</small></div>
        <label v-for="(p, i) in s.personen" :key="i" class="rs-kind"><span>{{ p.name }}</span><b>{{ trickWert(staende[staende.length - 1], p.zahl) }}</b>
          <input :class="marke(i)" type="text" inputmode="numeric" autocomplete="off" :value="ein[i]" :disabled="gesperrt" :aria-label="`Gedachte Zahl von ${p.name}`" @input="tippe($event, i, 'zahl')" @keydown.enter.prevent="enter" /></label>
      </div>
    </template>

    <!-- Gerade, ungerade, mal so mal so -->
    <template v-else-if="s.art === 'rKoerbe'">
      <div class="rs-reihe" role="group" aria-label="Terme"><button v-for="(x, i) in s.terme" :key="i" type="button" class="rs-karte" :class="{ 'rs-weg': ein[i], 'rs-karte--an': gewaehlt === i && !ein[i] && !gesperrt }" :disabled="gesperrt || !!ein[i]" :aria-pressed="gewaehlt === i" @pointerdown="greif($event, i)" @click="getippt(() => (gewaehlt = i))">{{ x.t }}</button></div>
      <div class="rs-koerbe">
        <div v-for="(name, k) in KORB_NAME" :key="k" class="rs-korb" :class="{ 'rs-platz--ueber': zug?.aktiv && zug.ueber === k }" :data-ziel="k">
          <button type="button" class="rs-korbkopf" :disabled="gesperrt || gewaehlt < 0 || !!ein[gewaehlt]" @click="inKorb(gewaehlt, k)">{{ name }}</button>
          <div class="rs-korbinhalt" @click.self="gewaehlt >= 0 && !ein[gewaehlt] && inKorb(gewaehlt, k)"><button v-for="i in s.terme.map((_, j) => j).filter((j) => ein[j] === k)" :key="i" type="button" class="rs-karte" :class="marke(i)" :disabled="gesperrt" :aria-label="`${s.terme[i].t} wieder herausnehmen`" @pointerdown="greif($event, i)" @click="getippt(() => { setze(i, ''); gewaehlt = i })">{{ s.terme[i].t }}</button></div>
        </div>
      </div>
    </template>

    <!-- Beweis -->
    <template v-else>
      <p class="rs-zahlen"><b v-for="(t, i) in s.zahlen" :key="i">{{ umTerm(t) }}</b></p>
      <div class="rs-beweis">
        <label class="rs-zeile"><span>Summe, kurz geschrieben</span>
          <b v-if="s.summeDa" class="rs-term">{{ beweisSumme(s) }}</b>
          <input v-else :class="marke(0)" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" :value="ein[0]" :disabled="gesperrt" @input="tippe($event, 0, 'term')" @keydown.enter.prevent="enter" /></label>
        <label class="rs-zeile"><span>Als Zahl mal Klammer</span><input :class="marke(ein.length - 2)" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" :value="ein[ein.length - 2]" :disabled="gesperrt" @input="tippe($event, ein.length - 2, 'term')" @keydown.enter.prevent="enter" /></label>
        <label class="rs-zeile"><span>Also immer teilbar durch</span><input :class="marke(ein.length - 1)" type="text" inputmode="numeric" autocomplete="off" :value="ein[ein.length - 1]" :disabled="gesperrt" @input="tippe($event, ein.length - 1, 'zahl')" @keydown.enter.prevent="enter" /></label>
      </div>
    </template>

    <Teleport to="body"><span v-if="zug?.aktiv" data-thema="schueler" class="rs-hand" :style="{ transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true">{{ geist }}</span></Teleport>
  </div>
</template>

<style scoped>
.rs { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-5); width: 100%; color: var(--aufg-frage-text); font-size: var(--text-gross); font-weight: var(--gewicht-halbfett); }
.rs p, .rs ol { margin: 0; padding: 0; list-style: none; }
button { font: inherit; color: inherit; }
button:disabled { opacity: 1; }
small { font-size: var(--text-normal); font-weight: normal; color: var(--aufg-text-leise); }
input {
  box-sizing: border-box; width: 7em; height: var(--spiel-zeile); padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit;
  background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein);
}
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--linie-duenn); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.rs-ganz { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-2); width: 100%; }
input.rs-lang { width: min(100%, 11em); }

/* Beete */
.rs-beet { display: grid; justify-items: center; box-sizing: border-box; width: min(100%, 460px); border-radius: var(--radius); }

/* Karten zum Ziehen */
.rs-reihe { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); width: var(--spiel-tafel); }
.rs-karte, .rs-platz--voll { touch-action: none; user-select: none; -webkit-user-select: none; }
.rs-karte:not(:disabled), .rs-platz--voll:not(:disabled) { cursor: grab; }
.rs-karte { box-sizing: border-box; min-width: 56px; min-height: var(--spiel-zeile); padding: var(--abstand-1) var(--abstand-3); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); white-space: nowrap; font-weight: var(--gewicht-fett); }
.rs-karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.rs-weg { visibility: hidden; }
.rs-platz { box-sizing: border-box; width: 128px; min-height: var(--spiel-zeile); padding: 0 var(--abstand-2); background: var(--aufg-karte); border: var(--linie-mittel) dashed var(--aufg-gold-rand); border-radius: var(--radius-klein); font-weight: var(--gewicht-fett); white-space: nowrap; }
.rs-platz--breit { width: 100%; }
.rs-platz--voll { border-style: solid; background: var(--aufg-gold-hinter); }
.rs-platz--an, .rs-platz--ueber { border-color: var(--aufg-gold-1); }
.rs-platz--ueber { background: var(--aufg-gold-hinter); }
.rs-hand { position: fixed; left: 0; top: 0; z-index: var(--ebene-hand); box-sizing: border-box; padding: var(--abstand-2) var(--abstand-3); pointer-events: none; white-space: nowrap; background: var(--aufg-karte); color: var(--aufg-frage-text); border: var(--linie-mittel) solid var(--aufg-gold-1); border-radius: var(--radius-klein); box-shadow: var(--knopf-kopf-schatten); font-size: var(--text-gross); font-weight: var(--gewicht-fett); }

/* Terme zu Beeten */
.rs-plaetze { display: flex; flex-direction: column; gap: var(--abstand-2); width: var(--spiel-tafel); }
.rs-paar { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--abstand-3); padding: var(--abstand-2) var(--abstand-3); background: var(--aufg-zweit-flaeche); border-radius: var(--radius-klein); }
.rs-text { font-weight: normal; }
.rs-text b { display: block; }
.rs-plaetze--bild { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); width: 100%; }
.rs-plaetze--bild .rs-paar { grid-template-columns: minmax(0, 1fr); justify-items: center; }
.rs-minibeet { width: 100%; }

/* Tabelle */
.rs-tabelle { display: grid; grid-template-columns: 5.2em repeat(var(--spalten), minmax(0, 7em)); gap: var(--abstand-1); max-width: 100%; }
.rs-ecke { display: grid; place-items: center; text-align: center; }
.rs-feld { box-sizing: border-box; display: grid; place-items: center; width: 100%; min-width: 0; height: var(--spiel-zeile); font-weight: var(--gewicht-fett); }
.rs-feld--b, .rs-feld--f { height: 112px; }
.rs-feld--l, .rs-feld--b { color: var(--aufg-gold-text); }
span.rs-feld--f { background: var(--st-einmal); border-radius: var(--radius-klein); color: var(--farbe-text); }
span.rs-feld--f.rs-feld--n { background: var(--st-jedes); color: var(--farbe-kopf); }
input.rs-feld--f { border-color: var(--st-einmal); }
input.rs-feld--f.rs-feld--n { border-color: var(--st-jedes); }

/* Zahlentricks und Beweis */
.rs-kette, .rs-beweis { display: flex; flex-direction: column; gap: var(--abstand-1); width: min(100%, 460px); }
.rs-zeile { box-sizing: border-box; display: flex; align-items: center; justify-content: space-between; gap: var(--abstand-3); min-height: var(--spiel-zeile); padding: var(--abstand-1) var(--abstand-1) var(--abstand-1) var(--abstand-3); background: var(--aufg-zweit-flaeche); border-radius: var(--radius-klein); }
.rs-zeile input { flex: none; background: var(--aufg-karte); }
.rs-term { flex: none; width: 7em; text-align: center; color: var(--st-jedes); }
.rs-kette--bau, .rs-kette--text { width: min(100%, 320px); }
.rs-zeile--fest, .rs-zeile--ziel, .rs-kette--text .rs-zeile { justify-content: center; }
.rs-zeile--ziel { background: var(--aufg-gold-hinter); color: var(--aufg-gold-text); }
.rs-kette--text .rs-zeile { min-height: 40px; }
.rs-kinder { display: flex; flex-direction: column; gap: var(--abstand-2); width: min(100%, 400px); }
.rs-kind { display: grid; grid-template-columns: 1fr 5em 6em; align-items: center; justify-items: center; }
.rs-kind > span { justify-self: start; }
.rs-kind small { text-align: center; }
.rs-kind input { width: 4em; }
.rs-zahlen { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); }
.rs-zahlen b { display: grid; place-items: center; min-width: 64px; min-height: var(--spiel-zeile); padding: 0 var(--abstand-2); background: var(--st-jedes); color: var(--farbe-kopf); border-radius: var(--radius-klein); }

.rs-finden { display: flex; flex-direction: column; gap: var(--abstand-2); }
.rs-finde { display: grid; grid-template-columns: 5em auto 7em; align-items: center; justify-items: center; gap: var(--abstand-2); }
.rs-finde input { width: 100%; }
.rs-fest { display: grid; place-items: center; width: 100%; height: var(--spiel-zeile); background: var(--aufg-zweit-flaeche); border-radius: var(--radius-klein); }
.rs-bei { flex: none; white-space: nowrap; }
.rs-bei input, .rs-beweis .rs-bei input { width: 3.2em; }

/* Körbe */
.rs-koerbe { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--abstand-2); width: var(--spiel-tafel); }
.rs-korb { display: flex; flex-direction: column; border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein) var(--radius-klein) var(--radius-gross) var(--radius-gross); overflow: hidden; }
.rs-korbkopf { min-height: 60px; padding: var(--abstand-1); background: var(--aufg-gold-hinter); border: 0; border-bottom: var(--linie-mittel) solid var(--aufg-gold-rand); font-size: var(--text-normal); }
.rs-korbinhalt { display: flex; flex-direction: column; gap: var(--abstand-1); min-height: 164px; padding: var(--abstand-1) var(--abstand-1) var(--abstand-4); }
.rs-korbinhalt .rs-karte { min-width: 0; padding: 0; font-size: var(--text-normal); }

@media (max-width: 560px) {
  .rs-plaetze--bild { grid-template-columns: minmax(0, 1fr); }
  .rs-plaetze--bild .rs-paar { grid-template-columns: minmax(0, 1fr) auto; }
  .rs-plaetze:not(.rs-plaetze--bild) .rs-paar { grid-template-columns: minmax(0, 1fr); gap: var(--abstand-2); }
  .rs-plaetze:not(.rs-plaetze--bild) .rs-platz { width: 100%; }
  .rs-platz:not(.rs-platz--breit) { width: 108px; }
  .rs-tabelle { grid-template-columns: 3.4em repeat(var(--spalten), minmax(0, 7em)); width: 100%; }
  .rs-kette .rs-term, .rs-kette input, .rs-beweis input, .rs-beweis .rs-term { width: 5.4em; }
}
.rs .rs-richtig { border-color: var(--aufg-richtig-2); outline: var(--linie-mittel) solid var(--aufg-richtig-2); }
.rs .rs-fast { border-color: var(--aufg-antwort-b-2); outline: var(--linie-mittel) solid var(--aufg-antwort-b-2); }
.rs .rs-loesung { border-color: var(--aufg-richtig-2); outline: var(--linie-mittel) dashed var(--aufg-richtig-2); }
</style>

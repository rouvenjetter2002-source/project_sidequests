<script setup lang="ts">
/* Handlungs-Aufgaben zu «Terme umformen»: Lücke füllen, Rechteck bauen, Körbe, Domino, Term tarnen, Weg durchs Feld,
   Zauberquadrat, Klammer bauen, Kleckse, Heft korrigieren. Karten kann man ziehen oder antippen.
   Der Baustein zeichnet und meldet jede Änderung mit «aendern». Geprüft wird auf der Aufgabenseite (umformSpiel.ts). */
import { computed, ref } from 'vue'
import { bauLuecken, nachbarn, umTerm, wegFelder, type SpielMarke, type UmformSpiel } from '../../api'
import { useZiehen } from './ziehen'

const props = defineProps<{ spiel: UmformSpiel; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()
const s = computed(() => props.spiel)
const marke = (i: number) => (props.marken[i] ? `um-${props.marken[i]}` : '')
const setze = (i: number, t: string) => { if (!props.gesperrt && props.ein[i] !== t) emit('aendern', props.ein.map((x, k) => (k === i ? t : x))) }
const wurzel = ref<HTMLElement | null>(null)
function tippe(e: Event, i: number, art: 'zahl' | 'term', max = 10) {
  const el = e.target as HTMLInputElement
  el.value = art === 'zahl' ? el.value.replace(/\D/g, '').slice(0, 3) : el.value.replace(/[^\dnN+\-−()⋅·* ]/g, '').slice(0, max)
  setze(i, el.value)
}
/** Enter: zum nächsten leeren Feld, sonst prüfen */
function enter() {
  const leer = [...(wurzel.value?.querySelectorAll<HTMLInputElement>('input') ?? [])].find((x) => x.value === '' && !x.disabled)
  if (leer) leer.focus()
  else emit('pruefen')
}

/* ---------- Karten in Plätze legen (Rechteck, Domino, Klammer bauen): ein[Platz] = Nummer der Karte ---------- */
const fest = (platz: number) => s.value.art === 'uRechteck' && s.value.fest && platz === 0
const platz = ref(0)
const liegt = (k: number) => props.ein.includes(String(k))
function legeAuf(k: number, p: number) {
  if (props.gesperrt || fest(p)) return
  const woher = props.ein.indexOf(String(k))
  if (woher >= 0 && fest(woher)) return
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
function tippPlatz(p: number) { if (!fest(p)) { setze(p, ''); platz.value = p } }

/* ---------- Körbe: ein[Karte] = Korb ---------- */
const KOERBE = [{ k: 'i', name: 'immer' }, { k: 'm', name: 'manchmal' }, { k: 'n', name: 'nie' }]
const gewaehlt = ref(0)
function inKorb(i: number, k: string) {
  if (props.gesperrt || i < 0) return
  const neu = props.ein.map((x, j) => (j === i ? k : x))
  emit('aendern', neu)
  gewaehlt.value = neu.findIndex((x) => !x)
}

/* ---------- Ziehen ---------- */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({
  darf: () => !props.gesperrt,
  fallen: (k, ziel) => {
    if (s.value.art === 'uLuecke') setze(k, ziel === 'luecke' ? '1' : '')
    else if (s.value.art === 'uKoerbe') { if (ziel) inKorb(k, ziel); else if (props.ein[k]) { setze(k, ''); gewaehlt.value = k } }
    else if (ziel) legeAuf(k, Number(ziel))
    else if (liegt(k)) tippPlatz(props.ein.indexOf(String(k)))
  },
})
const geist = computed(() => {
  const x = s.value, k = zug.value?.teil ?? 0
  return x.art === 'uLuecke' ? umTerm(x.stuecke[k]) : x.art === 'uRechteck' ? umTerm(x.karten[k]) : x.art === 'uKoerbe' ? `${x.aussagen[k].l} = ${x.aussagen[k].r}` : x.art === 'uDomino' ? x.steine[k].oben : x.art === 'uBauen' ? String(x.karten[k]) : ''
})

/* ---------- Lücke: n ist in der Zeichnung keine ganze Zahl, damit man nicht ablesen kann, was passt ---------- */
const N_CM = 7.4
const cm = (t: { a: number; b: number }) => t.a * N_CM + t.b
const belegt = computed(() => (s.value.art === 'uLuecke' ? s.value.stuecke.filter((_, i) => props.ein[i]).reduce((x, t) => x + cm(t), 0) : 0))
const ganz = computed(() => (s.value.art === 'uLuecke' ? cm(s.value.ziel) : 1))
const massstab = computed(() => Math.max(belegt.value, ganz.value))

/* ---------- Weg: über die Felder wischen oder Feld um Feld antippen ---------- */
const weg = computed(() => (s.value.art === 'uWeg' ? wegFelder(props.ein[0]) : []))
const wegPunkte = computed(() => { const x = s.value; return x.art === 'uWeg' ? weg.value.map((f) => `${(f % x.spalten) + 0.5},${Math.floor(f / x.spalten) + 0.5}`).join(' ') : '' })
let wischt = false
function wegZu(f: number, tippen = false) {
  const x = s.value
  if (x.art !== 'uWeg' || props.gesperrt) return
  const da = weg.value.indexOf(f)
  /* Zurück auf ein früheres Feld kürzt den Weg */
  if (da >= 0) { const bis = tippen && da === weg.value.length - 1 && da > 0 ? da : da + 1; if (bis < weg.value.length) setze(0, weg.value.slice(0, bis).join(',')); return }
  if (nachbarn(f, weg.value[weg.value.length - 1], x.spalten)) setze(0, [...weg.value, f].join(','))
}
let zuletzt = -1
function wegBei(e: PointerEvent) {
  if (!wischt) return
  const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-feld]')
  if (!el || !wurzel.value?.contains(el)) return
  const f = Number(el.dataset.feld)
  if (f !== zuletzt) { zuletzt = f; wegZu(f) }
}
function wegStart(e: PointerEvent) {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-feld]')
  if (!el) return
  wischt = true
  if (el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId)
  zuletzt = Number(el.dataset.feld)
  wegZu(zuletzt, true)
}

/* ---------- Kleckse und Klammer bauen ---------- */
const stuecke = computed(() => (s.value.art === 'uKleckse' ? s.value.text.split('■') : []))
const luecke = (zeile: number, stelle: number) => (s.value.art === 'uBauen' ? bauLuecken(s.value).findIndex((x) => x.zeile === zeile && x.stelle === stelle) : -1)
</script>

<template>
  <div ref="wurzel" class="um" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <!-- Lücke füllen -->
    <template v-if="s.art === 'uLuecke'">
      <div class="um-luecke">
        <p class="um-mass" :style="{ width: `${(ganz / massstab) * 100}%` }"><span>{{ umTerm(s.ziel) }} cm</span></p>
        <div class="um-graben" :class="{ 'um-graben--ueber': zug?.aktiv && zug.ueber === 'luecke' }" data-ziel="luecke">
          <TransitionGroup name="um-brett">
            <button v-for="i in s.stuecke.map((_, k) => k).filter((k) => ein[k])" :key="i" type="button" class="um-brett" :class="[{ 'um-brett--n': s.stuecke[i].a }, marke(i)]" :style="{ width: `${(cm(s.stuecke[i]) / massstab) * 100}%` }" :disabled="gesperrt" :aria-label="`Brett ${umTerm(s.stuecke[i])} wieder herausnehmen`" @pointerdown="greif($event, i)" @click="getippt(() => setze(i, ''))">{{ umTerm(s.stuecke[i]) }}</button>
          </TransitionGroup>
          <i v-if="belegt > ganz" class="um-kante" :style="{ left: `${(ganz / massstab) * 100}%` }" />
        </div>
      </div>
      <div class="um-reihe" role="group" aria-label="Bretter"><button v-for="(t, i) in s.stuecke" :key="i" type="button" class="um-karte um-karte--brett" :class="{ 'um-brett--n': t.a, 'um-weg': ein[i] }" :style="{ width: `${2.4 + cm(t) * 0.22}em` }" :disabled="gesperrt || !!ein[i]" @pointerdown="greif($event, i)" @click="getippt(() => setze(i, '1'))">{{ umTerm(t) }}</button></div>
    </template>

    <!-- Rechteck bauen -->
    <template v-else-if="s.art === 'uRechteck'">
      <div class="um-rechteck">
        <template v-for="(ort, p) in ['oben', 'rechts']" :key="ort">
          <button type="button" class="um-platz" :class="[`um-${ort}`, marke(p), { 'um-platz--voll': ein[p], 'um-platz--an': platz === p && !ein[p] && !gesperrt, 'um-platz--ueber': zug?.aktiv && zug.ueber === String(p) }]" :data-ziel="p" :disabled="gesperrt || fest(p)" :aria-label="`Seite ${ort}: ${ein[p] ? umTerm(s.karten[Number(ein[p])]) : 'leer'}`" @pointerdown="ein[p] && greif($event, Number(ein[p]))" @click="getippt(() => tippPlatz(p))">{{ ein[p] ? umTerm(s.karten[Number(ein[p])]) : '?' }}</button>
          <span class="um-gegen" :class="`um-${ort}-gegen`">{{ ein[p] ? umTerm(s.karten[Number(ein[p])]) : '?' }}</span>
        </template>
        <div class="um-flaeche"><span>Umfang<b>{{ umTerm(s.ziel) }} cm</b></span></div>
      </div>
      <div class="um-reihe" role="group" aria-label="Längen"><button v-for="(t, i) in s.karten" v-show="!(s.fest && i === 0)" :key="i" type="button" class="um-karte" :class="{ 'um-weg': liegt(i) }" :disabled="gesperrt || liegt(i)" @pointerdown="greif($event, i)" @click="getippt(() => tippKarte(i))">{{ umTerm(t) }}</button></div>
    </template>

    <!-- Immer, manchmal, nie -->
    <template v-else-if="s.art === 'uKoerbe'">
      <div class="um-reihe um-reihe--karten" role="group" aria-label="Behauptungen">
        <button v-for="(x, i) in s.aussagen" :key="i" type="button" class="um-karte" :class="{ 'um-weg': ein[i], 'um-karte--an': gewaehlt === i && !ein[i] && !gesperrt }" :disabled="gesperrt || !!ein[i]" :aria-pressed="gewaehlt === i" @pointerdown="greif($event, i)" @click="getippt(() => (gewaehlt = i))">{{ x.l }} = {{ x.r }}</button>
      </div>
      <div class="um-koerbe">
        <div v-for="k in KOERBE" :key="k.k" class="um-korb" :class="{ 'um-korb--ueber': zug?.aktiv && zug.ueber === k.k }" :data-ziel="k.k">
          <button type="button" class="um-korbkopf" :disabled="gesperrt || gewaehlt < 0 || !!ein[gewaehlt]" @click="inKorb(gewaehlt, k.k)">{{ k.name }}</button>
          <div class="um-korbinhalt">
            <button v-for="i in s.aussagen.map((_, j) => j).filter((j) => ein[j] === k.k)" :key="i" type="button" class="um-imkorb" :class="marke(i)" :disabled="gesperrt" :aria-label="`${s.aussagen[i].l} = ${s.aussagen[i].r} wieder herausnehmen`" @pointerdown="greif($event, i)" @click="getippt(() => { setze(i, ''); gewaehlt = i })"><span>{{ s.aussagen[i].l }}</span><span>= {{ s.aussagen[i].r }}</span></button>
          </div>
        </div>
      </div>
    </template>

    <!-- Term-Domino -->
    <template v-else-if="s.art === 'uDomino'">
      <div class="um-domino">
        <div class="um-kette">
          <div class="um-ende"><small>Start</small>{{ s.start }}</div>
          <button v-for="(x, p) in ein" :key="p" type="button" class="um-stein" :class="[marke(p), { 'um-stein--leer': !x, 'um-platz--an': platz === p && !x && !gesperrt, 'um-platz--ueber': zug?.aktiv && zug.ueber === String(p) }]" :data-ziel="p" :disabled="gesperrt" :aria-label="x ? `Stein ${s.steine[Number(x)].oben} und ${s.steine[Number(x)].unten} wegnehmen` : `Platz ${p + 1} leer`" @pointerdown="x && greif($event, Number(x))" @click="getippt(() => tippPlatz(p))">
            <template v-if="x"><span>{{ s.steine[Number(x)].oben }}</span><span>{{ s.steine[Number(x)].unten }}</span></template>
          </button>
          <div class="um-ende">{{ s.ende }}<small>Ziel</small></div>
        </div>
        <div class="um-steine" role="group" aria-label="Steine"><button v-for="(x, i) in s.steine" :key="i" type="button" class="um-stein" :class="{ 'um-weg': liegt(i) }" :disabled="gesperrt || liegt(i)" @pointerdown="greif($event, i)" @click="getippt(() => tippKarte(i))"><span>{{ x.oben }}</span><span>{{ x.unten }}</span></button></div>
      </div>
    </template>

    <!-- Term tarnen -->
    <template v-else-if="s.art === 'uTarnen'">
      <div class="um-tarnung">
        <div class="um-tafel"><small>Der Term</small><b>{{ umTerm(s.ziel) }}</b></div>
        <span class="um-gleich" aria-hidden="true">=</span>
        <label class="um-tafel um-tafel--gold"><small>{{ s.regel === 'drei' ? 'Mit genau 3 Teilen' : s.regel === 'minus' ? 'Mit einem Minus' : 'Dein getarnter Term' }}</small>
          <input :class="marke(0)" class="um-lang" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" :value="ein[0]" :disabled="gesperrt" aria-label="Dein getarnter Term" @input="tippe($event, 0, 'term', 16)" @keydown.enter.prevent="enter" /></label>
      </div>
    </template>

    <!-- Weg durchs Feld -->
    <template v-else-if="s.art === 'uWeg'">
      <p class="um-ziel">Sammle <b>{{ umTerm(s.ziel) }}</b></p>
      <div class="um-feld" :class="marke(0)" :style="{ '--spalten': s.spalten }" role="group" aria-label="Felder" @pointerdown="wegStart" @pointermove="wegBei" @pointerup="wischt = false" @pointercancel="wischt = false" @pointerleave="wischt = false">
        <button v-for="(t, i) in s.felder" :key="i" type="button" class="um-kachel" :class="{ 'um-kachel--weg': weg.includes(i), 'um-kachel--start': i === s.start }" :data-feld="i" :disabled="gesperrt" :aria-pressed="weg.includes(i)" @keydown.enter.prevent="wegZu(i, true)" @keydown.space.prevent="wegZu(i, true)">{{ umTerm(t) }}</button>
        <svg class="um-spur" :viewBox="`0 0 ${s.spalten} ${s.felder.length / s.spalten}`" aria-hidden="true"><polyline :points="wegPunkte" /></svg>
      </div>
      <p class="um-gesammelt" aria-live="polite">{{ weg.map((f, i) => { const t = umTerm((s as Extract<UmformSpiel, { art: 'uWeg' }>).felder[f]); return i && !t.startsWith('−') ? `+ ${t}` : t.replace(/^−/, i ? '− ' : '−') }).join(' ') }}</p>
      <button type="button" class="um-neu" :disabled="gesperrt || weg.length < 2" @click="setze(0, String(s.start))">Neu beginnen</button>
    </template>

    <!-- Zauberquadrat -->
    <template v-else-if="s.art === 'uQuadrat'">
      <div class="um-quadrat">
        <template v-for="(t, i) in s.felder" :key="i">
          <input v-if="s.weg.includes(i)" class="um-qfeld" :class="marke(s.weg.indexOf(i))" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" :value="ein[s.weg.indexOf(i)]" :disabled="gesperrt" :aria-label="`Feld in Zeile ${Math.floor(i / 3) + 1}, Spalte ${(i % 3) + 1}`" @input="tippe($event, s.weg.indexOf(i), 'term', 8)" @keydown.enter.prevent="enter" />
          <span v-else class="um-qfeld">{{ umTerm(t) }}</span>
        </template>
      </div>
    </template>

    <!-- Klammer bauen -->
    <template v-else-if="s.art === 'uBauen'">
      <p v-for="(z, i) in s.zeilen" :key="i" class="um-rechnung">
        <template v-for="(x, k) in z" :key="k">
          <button v-if="x === null" type="button" class="um-platz um-platz--zahl" :class="[marke(luecke(i, k)), { 'um-platz--voll': ein[luecke(i, k)], 'um-platz--an': platz === luecke(i, k) && !ein[luecke(i, k)] && !gesperrt, 'um-platz--ueber': zug?.aktiv && zug.ueber === String(luecke(i, k)) }]" :data-ziel="luecke(i, k)" :disabled="gesperrt" :aria-label="`Lücke ${luecke(i, k) + 1}`" @pointerdown="ein[luecke(i, k)] && greif($event, Number(ein[luecke(i, k)]))" @click="getippt(() => tippPlatz(luecke(i, k)))">{{ ein[luecke(i, k)] ? s.karten[Number(ein[luecke(i, k)])] : '' }}</button>
          <template v-else>{{ x }}</template>{{ ['(', 'n+', ')'][k] }}
        </template>
        <span>= {{ umTerm(s.ziel) }}</span>
      </p>
      <div class="um-reihe" role="group" aria-label="Zahlen"><button v-for="(x, i) in s.karten" :key="i" type="button" class="um-karte um-karte--zahl" :class="{ 'um-weg': liegt(i) }" :disabled="gesperrt || liegt(i)" @pointerdown="greif($event, i)" @click="getippt(() => tippKarte(i))">{{ x }}</button></div>
    </template>

    <!-- Verkleckste Klammer -->
    <template v-else-if="s.art === 'uKleckse'">
      <p class="um-rechnung um-rechnung--gross"><template v-for="(t, i) in stuecke" :key="i"><span>{{ t }}</span><input v-if="i < ein.length" class="um-klecks" :class="marke(i)" type="text" inputmode="numeric" autocomplete="off" :value="ein[i]" :disabled="gesperrt" :aria-label="`Zahl unter dem ${ein.length > 1 ? `${i + 1}. ` : ''}Klecks`" @input="tippe($event, i, 'zahl')" @keydown.enter.prevent="enter" /></template></p>
    </template>

    <!-- Heft korrigieren -->
    <template v-else>
      <div class="um-heft" role="group" :aria-label="`Heft von ${s.wer}`">
        <p class="um-zeile"><small>Aufgabe</small><b>{{ s.zeilen[0] }}</b></p>
        <button v-for="(t, i) in s.zeilen.slice(1)" :key="i" type="button" class="um-zeile um-zeile--tipp" :class="ein[0] === String(i + 1) ? ['um-zeile--an', marke(0)] : ''" :aria-pressed="ein[0] === String(i + 1)" :disabled="gesperrt" @click="ein[0] !== String(i + 1) && emit('aendern', [String(i + 1), ''])"><small>Zeile {{ i + 1 }}</small><b>= {{ t }}</b></button>
      </div>
      <label class="um-ganz" :class="{ 'um-aus': !ein[0] }">Richtig: <input :class="marke(1)" class="um-lang" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" :value="ein[1]" :disabled="gesperrt || !ein[0]" aria-label="Die Zeile richtig geschrieben" @input="tippe($event, 1, 'term', 18)" @keydown.enter.prevent="enter" /></label>
    </template>

    <Teleport to="body"><span v-if="zug?.aktiv" data-thema="schueler" class="um-hand" :style="{ minWidth: `${Math.min(zug.breite, 150)}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true">{{ geist }}<template v-if="s.art === 'uDomino'"><i />{{ s.steine[zug.teil].unten }}</template></span></Teleport>
  </div>
</template>

<style scoped>
.um { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-5); width: 100%; color: var(--aufg-frage-text); font-size: var(--text-gross); font-weight: var(--gewicht-halbfett); }
.um p { margin: 0; }
button { font: inherit; color: inherit; }
button:disabled { opacity: 1; }
small { font-size: var(--text-normal); font-weight: normal; color: var(--aufg-text-leise); }
input {
  box-sizing: border-box; width: 3.4em; height: var(--spiel-zeile); padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit;
  background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein);
}
input.um-lang { width: min(100%, 11em); }
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--linie-duenn); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.um-ganz { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-2); width: 100%; }
/* Der Platz ist von Anfang an da, damit nichts springt */
.um-aus { visibility: hidden; }

/* Karten zum Ziehen */
.um-reihe { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); width: var(--spiel-tafel); }
.um-karte, .um-stein, .um-imkorb, .um-platz--voll, .um-brett { touch-action: none; user-select: none; -webkit-user-select: none; }
.um-karte:not(:disabled), .um-stein:not(:disabled), .um-imkorb:not(:disabled), .um-brett:not(:disabled), .um-platz--voll:not(:disabled) { cursor: grab; }
.um-karte { box-sizing: border-box; min-width: 56px; min-height: var(--spiel-zeile); padding: var(--abstand-1) var(--abstand-3); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); white-space: nowrap; font-weight: var(--gewicht-fett); }
.um-karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.um-weg { visibility: hidden; }
.um-reihe--karten { flex-direction: column; }
.um-reihe--karten .um-weg { visibility: visible; opacity: 0.2; }
.um-platz { box-sizing: border-box; min-width: 78px; min-height: var(--spiel-zeile); padding: 0 var(--abstand-2); background: var(--aufg-karte); border: var(--linie-mittel) dashed var(--aufg-gold-rand); border-radius: var(--radius-klein); font-weight: var(--gewicht-fett); }
.um-platz--voll { border-style: solid; background: var(--aufg-gold-hinter); }
.um-platz--an { border-color: var(--aufg-gold-1); }
.um-platz--ueber { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.um-hand { position: fixed; left: 0; top: 0; z-index: var(--ebene-hand); box-sizing: border-box; padding: var(--abstand-2) var(--abstand-3); pointer-events: none; text-align: center; background: var(--aufg-karte); color: var(--aufg-frage-text); border: var(--linie-mittel) solid var(--aufg-gold-1); border-radius: var(--radius-klein); box-shadow: var(--knopf-kopf-schatten); font-size: var(--text-gross); font-weight: var(--gewicht-fett); }
.um-hand i { display: block; margin: var(--abstand-1) 0; border-top: var(--linie-mittel) solid var(--aufg-gold-rand); }

/* Lücke füllen */
.um-luecke { width: var(--spiel-tafel); }
.um-mass { box-sizing: border-box; text-align: center; border: solid var(--aufg-gold-text); border-width: 0 var(--linie-mittel); color: var(--aufg-gold-text); font-weight: var(--gewicht-fett); background: linear-gradient(var(--aufg-gold-text), var(--aufg-gold-text)) center / 100% var(--linie-mittel) no-repeat; transition: width 0.25s ease-out; }
.um-mass span { padding: 0 var(--abstand-2); background: var(--aufg-karte); }
.um-graben { position: relative; box-sizing: border-box; display: flex; height: 64px; margin-top: var(--abstand-2); background: var(--aufg-faerbe-leer); border-radius: var(--radius-klein); outline: var(--linie-mittel) dashed var(--aufg-gold-rand); }
.um-graben--ueber { background: var(--aufg-gold-hinter); outline-color: var(--aufg-gold-1); }
.um-brett { box-sizing: border-box; flex: none; min-width: 0; height: 100%; padding: 0; overflow: hidden; background: var(--st-einmal); border: var(--linie-duenn) solid var(--aufg-karte); border-radius: var(--radius-klein); font-weight: var(--gewicht-fett); transition: width 0.25s ease-out; }
.um-karte--brett { background: var(--st-einmal); padding: 0; }
.um-brett--n { background: var(--st-jedes); color: var(--farbe-kopf); }
.um-kante { position: absolute; top: calc(-1 * var(--abstand-2)); bottom: calc(-1 * var(--abstand-2)); border-left: var(--linie-aktiv) solid var(--aufg-antwort-b-2); pointer-events: none; }
.um-brett-enter-active { transition: transform 0.25s ease-out, opacity 0.2s; }
.um-brett-enter-from { transform: translateY(-24px); opacity: 0; }

/* Rechteck bauen */
.um-rechteck { display: grid; grid-template-columns: 78px minmax(0, 220px) 78px; grid-template-rows: auto 130px auto; align-items: center; justify-items: center; gap: var(--abstand-2); max-width: 100%; }
.um-flaeche { grid-area: 2 / 2; display: grid; place-items: center; box-sizing: border-box; width: 100%; height: 100%; border: var(--linie-aktiv) solid var(--aufg-gold-1); background: var(--aufg-faerbe-leer); text-align: center; }
.um-flaeche b { display: block; color: var(--aufg-gold-text); font-size: 1.15em; }
.um-oben { grid-area: 1 / 2; min-width: 96px; }
.um-oben-gegen { grid-area: 3 / 2; }
.um-rechts { grid-area: 2 / 3; }
.um-rechts-gegen { grid-area: 2 / 1; }
.um-gegen { color: var(--aufg-text-leise); }

/* Körbe */
.um-koerbe { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--abstand-2); width: var(--spiel-tafel); }
.um-korb { display: flex; flex-direction: column; border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein) var(--radius-klein) var(--radius-gross) var(--radius-gross); overflow: hidden; }
.um-korb--ueber { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.um-korbkopf { min-height: 48px; padding: var(--abstand-1); background: var(--aufg-gold-hinter); border: 0; border-bottom: var(--linie-mittel) solid var(--aufg-gold-rand); }
.um-korbinhalt { display: flex; flex-direction: column; gap: var(--abstand-1); min-height: 128px; padding: var(--abstand-1) var(--abstand-1) var(--abstand-4); }
.um-imkorb { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 var(--abstand-1); padding: var(--abstand-2) var(--abstand-1); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid transparent; border-radius: var(--radius-klein); font-size: var(--text-normal); }
.um-imkorb span { white-space: nowrap; }

/* Domino: links die Kette, rechts der Vorrat */
.um-domino { display: flex; align-items: flex-start; justify-content: center; gap: var(--abstand-6); width: 100%; }
.um-kette { display: flex; flex-direction: column; align-items: center; width: 148px; }
.um-steine { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3); width: 148px; }
.um-ende { display: flex; flex-direction: column; align-items: center; justify-content: center; box-sizing: border-box; width: 100%; min-height: 58px; background: var(--aufg-gold-hinter); border: var(--linie-mittel) solid var(--aufg-gold-1); border-radius: var(--radius-klein); }
.um-stein { box-sizing: border-box; display: grid; grid-template-rows: 1fr 1fr; width: 100%; height: 72px; padding: 0; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); white-space: nowrap; }
.um-stein span { display: grid; place-items: center; }
.um-stein span + span { border-top: var(--linie-mittel) solid var(--aufg-chip-rand); }
.um-stein--leer { border-style: dashed; background: none; }
.um-stein.um-platz--an { border-color: var(--aufg-gold-1); }
.um-stein.um-platz--ueber { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); }

/* Term tarnen */
.um-tarnung { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-3); }
.um-tafel { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--abstand-2); min-width: 150px; min-height: 124px; padding: var(--abstand-3) var(--abstand-4); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius); }
.um-tafel--gold { border-color: var(--aufg-gold-rand); }
.um-tafel b, .um-gleich { font-size: var(--spiel-schrift); }
@media (max-width: 560px) { .um-tarnung { flex-direction: column; gap: var(--abstand-1); width: 100%; } .um-tafel { width: min(100%, 300px); min-height: 96px; } }

/* Weg durchs Feld */
.um-ziel b { color: var(--aufg-gold-text); font-size: 1.3em; }
.um-feld { position: relative; display: grid; grid-template-columns: repeat(var(--spalten), minmax(0, 1fr)); width: min(100%, calc(var(--spalten) * 88px)); touch-action: none; user-select: none; -webkit-user-select: none; border-radius: var(--radius); outline: var(--linie-mittel) solid transparent; outline-offset: var(--abstand-1); }
.um-feld .um-kachel { position: relative; z-index: 1; box-sizing: border-box; aspect-ratio: 1.2; min-width: 0; margin: var(--abstand-1); padding: 0; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); font-weight: var(--gewicht-fett); }
.um-feld .um-kachel--weg { background: var(--st-jedes); color: var(--farbe-kopf); border-color: transparent; }
.um-feld .um-kachel--start { background: var(--aufg-gold-1); color: var(--farbe-kopf); }
.um-spur { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
/* Die Linie liegt hinter den Feldern und verbindet sie wie Brücken: So bleiben die Terme lesbar */
.um-spur polyline { fill: none; stroke: var(--st-jedes); stroke-width: 0.26; }
.um-gesammelt { min-height: 1.5em; text-align: center; color: var(--aufg-text-leise); }
.um-neu { min-height: 44px; padding: 0 var(--abstand-4); background: none; border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-rund); font-size: var(--text-normal); }
.um-neu:disabled { opacity: 0.4; }

/* Zauberquadrat */
.um-quadrat { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--abstand-1); width: min(100%, 360px); padding: var(--abstand-1); box-sizing: border-box; background: var(--aufg-gold-hinter); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius); }
.um-qfeld { box-sizing: border-box; display: grid; place-items: center; width: 100%; min-width: 0; height: 70px; background: var(--aufg-zweit-flaeche); border-radius: var(--radius-klein); font-weight: var(--gewicht-fett); }
input.um-qfeld { place-items: normal; background: var(--aufg-karte); }

/* Rechnungen */
.um-rechnung { display: flex; flex-wrap: nowrap; align-items: center; justify-content: center; gap: var(--abstand-1); white-space: nowrap; font-size: var(--spiel-rechnung); font-weight: var(--gewicht-fett); }
.um-platz--zahl { min-width: 0; width: 2.2em; }
.um-karte--zahl { font-size: 1.15em; }
.um-rechnung--gross { gap: 0; }
.um-klecks { width: 2.5em; margin: 0 var(--linie-mittel); background: var(--aufg-antwort-c-kante); border-color: var(--aufg-antwort-c-kante); color: var(--farbe-text); border-radius: 46% 54% 50% 50% / 55% 45% 58% 42%; }

/* Heft */
.um-heft { box-sizing: border-box; display: flex; flex-direction: column; gap: var(--abstand-1); width: var(--spiel-kartenliste); padding: var(--abstand-3); background: var(--aufg-zweit-flaeche); border: var(--linie-duenn) solid var(--aufg-chip-rand); border-radius: var(--radius); }
.um-zeile { box-sizing: border-box; display: grid; grid-template-columns: 5em 1fr; align-items: center; width: 100%; min-height: var(--spiel-zeile); padding: 0 var(--abstand-2); text-align: left; white-space: nowrap; border-bottom: var(--linie-mittel) solid var(--aufg-chip-rand); }
.um-zeile--tipp { background: none; border: var(--linie-aktiv) solid transparent; border-radius: var(--radius-klein); }
.um-zeile--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }

.um .um-richtig { border-color: var(--aufg-richtig-2); outline-color: var(--aufg-richtig-2); }
.um .um-fast { border-color: var(--aufg-antwort-b-2); outline-color: var(--aufg-antwort-b-2); }
.um .um-loesung { border-color: var(--aufg-richtig-2); border-style: dashed; outline-color: var(--aufg-richtig-2); }
@media (prefers-reduced-motion: reduce) { .um-brett-enter-active, .um-brett, .um-mass { transition: none; } }
</style>

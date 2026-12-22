<script setup lang="ts">
/* Handlungs-Aufgaben zu «Terme im Alltag»: Preisschild schreiben, Fehler auf dem Zettel suchen, zuordnen, Körbe füllen,
   Schilder anhängen, Angebot erfinden, Kleckse füllen, Korb packen, Zahlen färben.
   Der Baustein zeichnet und meldet jede Änderung mit «aendern». Geprüft wird auf der Aufgabenseite (alltagSpiel.ts). */
import { computed, ref } from 'vue'
import { alltagTerm, klecksStellen, korbTerm, type AlltagSpiel, type SpielMarke } from '../../api'
import { tausender } from '../../api/zahlAnzeige'
import WareBild from './WareBild.vue'

const props = defineProps<{ spiel: AlltagSpiel; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()

const s = computed(() => props.spiel)
const marke = (i: number) => (props.marken[i] ? `al-${props.marken[i]}` : '')
const setze = (i: number, t: string) => { if (!props.gesperrt) emit('aendern', props.ein.map((x, k) => (k === i ? t : x))) }
const wurzel = ref<HTMLElement | null>(null)
function tippe(e: Event, i: number, art: 'zahl' | 'term') {
  const el = e.target as HTMLInputElement
  el.value = art === 'zahl' ? el.value.replace(/\D/g, '').slice(0, 3) : el.value.replace(/[^\dnN+\-−()⋅·* ]/g, '').slice(0, 10)
  setze(i, el.value)
}
/** Enter: zum nächsten leeren Feld, sonst prüfen */
function enter() {
  const leer = [...(wurzel.value?.querySelectorAll<HTMLInputElement>('input') ?? [])].find((x) => x.value === '' && !x.disabled)
  if (leer) leer.focus()
  else emit('pruefen')
}

/* ---------- Detektiv: Zeile oder Term antippen, dann verbessern ---------- */
const verdaechtig = (nr: string) => { if (!props.gesperrt && props.ein[0] !== nr) emit('aendern', [nr, '']) }

/* ---------- Zuordnen (Drei gehören zusammen, Schilder am Term): Platz wählen, dann Karte antippen ---------- */
const platz = ref(0)
const plaetze = computed(() => (s.value.art === 'aGruppen' ? s.value.gruppen.length * 2 : s.value.art === 'aAnhaenger' ? s.value.teile.length : 0))
const leererPlatz = (l: string[], passt: (i: number) => boolean) => l.findIndex((x, i) => i < plaetze.value && !x && passt(i))
function waehlePlatz(i: number) {
  if (props.gesperrt) return
  if (props.ein[i]) setze(i, '')
  platz.value = i
}
/** Karte auf den gewählten Platz legen. «spalte»: 0 Term, 1 Zettel, null = überall */
function lege(text: string, spalte: 0 | 1 | null) {
  if (props.gesperrt) return
  const passt = (i: number) => spalte === null || i % 2 === spalte
  const ohne = props.ein.map((x, i) => (i < plaetze.value && x === text ? '' : x))
  const ziel = platz.value < plaetze.value && passt(platz.value) && !ohne[platz.value] ? platz.value : leererPlatz(ohne, passt)
  if (ziel < 0) return
  const neu = ohne.map((x, i) => (i === ziel ? text : x))
  emit('aendern', neu)
  const weiter = leererPlatz(neu, passt)
  platz.value = weiter >= 0 ? weiter : Math.max(0, leererPlatz(neu, () => true))
}
const liegt = (text: string) => props.ein.some((x, i) => i < plaetze.value && x === text)

/* ---------- Körbe ---------- */
const karte = ref(0)
const koerbe = computed(() => (s.value.art === 'aKoerbe' ? [{ k: 'e', name: 'einmal' }, { k: 'm', name: `für ${s.value.jede}` }, ...(s.value.dritter ? [{ k: 'w', name: 'gehört nicht zum Preis' }] : [])] : []))
const naechsteKarte = (l: string[]) => { const i = l.findIndex((x) => !x); karte.value = i }
function inKorb(k: string) {
  if (props.gesperrt || karte.value < 0 || karte.value >= props.ein.length) return
  const neu = props.ein.map((x, i) => (i === karte.value ? k : x))
  emit('aendern', neu)
  naechsteKarte(neu)
}
/** Eine Karte aus dem Korb nehmen */
function heraus(i: number) {
  if (props.gesperrt) return
  setze(i, '')
  karte.value = i
}

/* ---------- Angebot erfinden: Der Term auf dem Schild wächst mit ---------- */
const erfunden = computed(() => {
  const [a, b] = props.ein.map(Number)
  return a ? alltagTerm(a, b || 0) : '?'
})

/* ---------- Kleckse ---------- */
const stelle = (zeile: number, was: 'n' | 'p') => (s.value.art === 'aKlecks' ? klecksStellen(s.value).findIndex((k) => k.zeile === zeile && k.was === was) : -1)

/* ---------- Korb packen ---------- */
const MAX_STUECK = 14
const imKorb = computed(() => (s.value.art === 'aBudget' ? Number(props.ein[0] || 0) : 0))
const packe = (d: number) => setze(0, String(Math.max(0, Math.min(MAX_STUECK, imKorb.value + d))))

/* ---------- Zahlen färben: Farbe wählen, dann über die Zahlen wischen ---------- */
const farbe = ref<'A' | 'B' | 'G'>('A')
let malt = false
function maleBei(e: PointerEvent) {
  if (!malt || props.gesperrt) return
  const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-nr]')
  if (!el || !wurzel.value?.contains(el)) return
  const i = Number(el.dataset.nr)
  if (props.ein[i] !== farbe.value) setze(i, farbe.value)
}
function maleStart(e: PointerEvent) {
  malt = true
  const el = e.target as HTMLElement
  if (el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId)
  maleBei(e)
}
const FARBNAME = (f: string) => (s.value.art !== 'aStrahl' ? '' : f === 'A' ? `${s.value.a.name} günstiger` : f === 'B' ? `${s.value.b.name} günstiger` : f === 'G' ? 'beide gleich' : 'noch leer')
</script>

<template>
  <div ref="wurzel" class="al">
    <!-- Schilderwerkstatt -->
    <template v-if="s.art === 'aSchild'">
      <div class="al-regal">
        <div class="al-waren"><span v-for="i in s.anzahl" :key="i" class="al-ware"><WareBild :bild="s.bild" /></span></div>
        <p v-if="s.gesamt" class="al-preis">zusammen <span :class="{ 'al-alt': s.rabatt }">{{ s.gesamt }} Fr.</span><b v-if="s.rabatt" class="al-aktion">heute {{ s.rabatt }} Fr. weniger</b></p>
        <p v-else class="al-preis">1 Stück: {{ s.preis }} Fr.</p>
      </div>
      <label class="al-zettel al-zettel--schild"><span>n {{ s.viele }} kosten</span>
        <span class="al-satz"><input :class="marke(0)" class="al-term" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" :value="ein[0]" :disabled="gesperrt" aria-label="Term für den Preis" @input="tippe($event, 0, 'term')" @keydown.enter.prevent="enter" /> Franken</span>
      </label>
    </template>

    <!-- Zettel-Detektiv -->
    <template v-else-if="s.art === 'aDetektiv'">
      <div class="al-zettel al-zettel--liste" role="group" aria-label="Zettel">
        <component :is="s.termWaehlbar ? 'button' : 'div'" :type="s.termWaehlbar ? 'button' : undefined" class="al-zeile al-zeile--kopf" :class="[s.termWaehlbar ? 'al-tippbar' : '', ein[0] === 't' ? ['al-an', marke(0)] : '']" :disabled="s.termWaehlbar ? gesperrt : undefined" @click="s.termWaehlbar && verdaechtig('t')"><span>n {{ s.viele }}</span><b>{{ alltagTerm(s.gezeigt) }} Fr.</b></component>
        <button v-for="(z, i) in s.zeilen" :key="i" type="button" class="al-zeile al-tippbar" :class="ein[0] === String(i) ? ['al-an', marke(0)] : ''" :aria-pressed="ein[0] === String(i)" :disabled="gesperrt" @click="verdaechtig(String(i))"><span>{{ z.n }} {{ s.viele }}</span><b>{{ z.betrag }} Fr.</b></button>
      </div>
      <label class="al-ganz" :class="{ 'al-aus': !ein[0] }">{{ ein[0] === 't' ? 'Richtiger Term:' : 'Richtiger Preis:' }}
        <input :class="marke(1)" class="al-term" type="text" :inputmode="ein[0] === 't' ? 'text' : 'numeric'" autocomplete="off" autocapitalize="off" spellcheck="false" :value="ein[1]" :disabled="gesperrt || !ein[0]" @input="tippe($event, 1, ein[0] === 't' ? 'term' : 'zahl')" @keydown.enter.prevent="enter" />
      </label>
    </template>

    <!-- Drei gehören zusammen -->
    <template v-else-if="s.art === 'aGruppen'">
      <div class="al-gruppen">
        <div v-for="(g, i) in s.gruppen" :key="i" class="al-gruppe">
          <p>{{ g.text }}</p>
          <button v-for="k in [0, 1]" :key="k" type="button" class="al-platz" :class="[marke(2 * i + k), { 'al-platz--an': platz === 2 * i + k && !gesperrt, 'al-platz--voll': ein[2 * i + k] }]" :disabled="gesperrt" :aria-label="`${k ? 'Zettel' : 'Term'} zu: ${g.text} ${ein[2 * i + k] || 'leer'}`" @click="waehlePlatz(2 * i + k)">{{ ein[2 * i + k] || (k ? 'Zettel' : 'Term') }}</button>
        </div>
      </div>
      <div class="al-reihe" role="group" aria-label="Terme"><button v-for="t in s.terme" :key="t" type="button" class="al-karte" :class="{ 'al-weg': liegt(t) }" :disabled="gesperrt" @click="lege(t, 0)">{{ t }}</button></div>
      <div class="al-reihe" role="group" aria-label="Zettel"><button v-for="t in s.zettel" :key="t" type="button" class="al-karte al-karte--papier" :class="{ 'al-weg': liegt(t) }" :disabled="gesperrt" @click="lege(t, 1)">{{ t }}</button></div>
    </template>

    <!-- Einmal oder jedes Mal? -->
    <template v-else-if="s.art === 'aKoerbe'">
      <div class="al-stapel" role="group" aria-label="Karten">
        <button v-for="(k, i) in s.karten" :key="i" type="button" class="al-karte al-karte--papier al-karte--satz" :class="{ 'al-weg': ein[i], 'al-karte--an': karte === i && !ein[i] && !gesperrt }" :disabled="gesperrt || !!ein[i]" :aria-pressed="karte === i" @click="karte = i">{{ k.text }}</button>
      </div>
      <div class="al-koerbe" :style="{ '--koerbe': koerbe.length }">
        <div v-for="x in koerbe" :key="x.k" class="al-korb">
          <button type="button" class="al-korbkopf" :disabled="gesperrt || karte < 0 || !!ein[karte]" @click="inKorb(x.k)">{{ x.name }}</button>
          <div class="al-korbinhalt">
            <button v-for="i in s.karten.map((_, k) => k).filter((k) => ein[k] === x.k)" :key="i" type="button" class="al-imkorb" :class="marke(i)" :disabled="gesperrt" :aria-label="`${s.karten[i].text} Wieder herausnehmen`" @click="heraus(i)">{{ s.karten[i].wert ? `${s.karten[i].wert} Fr.` : s.karten[i].text }}</button>
          </div>
        </div>
      </div>
      <p class="al-ergebnis" aria-live="polite">Preis für n {{ s.viele }}: <b>{{ korbTerm(s, ein) || '…' }}</b></p>
    </template>

    <!-- Schilder am Term -->
    <template v-else-if="s.art === 'aAnhaenger'">
      <div class="al-anhaenger">
        <template v-for="(t, i) in s.teile" :key="i">
          <span v-if="i && (s.gedreht ? i === 1 : i === 2)" class="al-plus">+</span>
          <div class="al-teil"><b>{{ t.text }}</b><i class="al-schnur" />
            <button type="button" class="al-platz al-platz--schild" :class="[marke(i), { 'al-platz--an': platz === i && !gesperrt, 'al-platz--voll': ein[i] }]" :disabled="gesperrt" :aria-label="`Schild an ${t.text}: ${ein[i] || 'leer'}`" @click="waehlePlatz(i)">{{ ein[i] || '?' }}</button>
          </div>
        </template>
      </div>
      <div class="al-reihe" role="group" aria-label="Schilder"><button v-for="t in s.schilder" :key="t" type="button" class="al-karte al-karte--papier" :class="{ 'al-weg': liegt(t) }" :disabled="gesperrt" @click="lege(t, null)">{{ t }}</button></div>
      <div v-if="s.neu" class="al-neu"><p>{{ s.neu.satz }}</p>
        <label class="al-ganz">Neuer Term: <input :class="marke(s.teile.length)" class="al-term" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" :value="ein[s.teile.length]" :disabled="gesperrt" @input="tippe($event, s.teile.length, 'term')" @keydown.enter.prevent="enter" /></label>
      </div>
    </template>

    <!-- Erfinde ein Angebot -->
    <template v-else-if="s.art === 'aErfinden'">
      <div class="al-zettel al-zettel--angebot">
        <b class="al-titel">{{ s.ort }}</b>
        <label class="al-zeile"><span>{{ s.einmalKurz }}</span><span><input :class="marke(1)" type="text" inputmode="numeric" autocomplete="off" :value="ein[1]" :disabled="gesperrt || s.fest === 'grund'" @input="tippe($event, 1, 'zahl')" @keydown.enter.prevent="enter" /> Fr.</span></label>
        <label class="al-zeile"><span>pro {{ s.eins }}</span><span><input :class="marke(0)" type="text" inputmode="numeric" autocomplete="off" :value="ein[0]" :disabled="gesperrt || s.fest === 'preis'" @input="tippe($event, 0, 'zahl')" @keydown.enter.prevent="enter" /> Fr.</span></label>
        <p class="al-zeile al-zeile--summe"><span>n {{ s.viele }}</span><b>{{ erfunden }} Fr.</b></p>
      </div>
      <div class="al-reihe"><span v-for="z in s.ziele" :key="z.n" class="al-ziel">{{ z.n }} {{ s.viele }}: {{ z.preis }} Fr.</span></div>
    </template>

    <!-- Verkleckster Zettel -->
    <template v-else-if="s.art === 'aKlecks'">
      <div class="al-zettel al-zettel--liste">
        <div class="al-zeile al-zeile--kopf"><span>n {{ s.viele }}</span>
          <span v-if="s.termWeg" class="al-klecks al-klecks--breit"><input :class="marke(ein.length - 1)" class="al-term" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" :value="ein[ein.length - 1]" :disabled="gesperrt" aria-label="Term unter dem Klecks" @input="tippe($event, ein.length - 1, 'term')" @keydown.enter.prevent="enter" /> Fr.</span>
          <b v-else>{{ alltagTerm(s.preis, s.grund) }} Fr.</b>
        </div>
        <div v-for="(z, i) in s.zeilen" :key="i" class="al-zeile">
          <span v-if="z.weg === 'n'" class="al-klecks"><input :class="marke(stelle(i, 'n'))" type="text" inputmode="numeric" autocomplete="off" :value="ein[stelle(i, 'n')]" :disabled="gesperrt" :aria-label="`Zeile ${i + 1}: Anzahl`" @input="tippe($event, stelle(i, 'n'), 'zahl')" @keydown.enter.prevent="enter" /> {{ s.viele }}</span>
          <span v-else>{{ z.n }} {{ s.viele }}</span>
          <span v-if="z.weg === 'p'" class="al-klecks"><input :class="marke(stelle(i, 'p'))" type="text" inputmode="numeric" autocomplete="off" :value="ein[stelle(i, 'p')]" :disabled="gesperrt" :aria-label="`Zeile ${i + 1}: Preis`" @input="tippe($event, stelle(i, 'p'), 'zahl')" @keydown.enter.prevent="enter" /> Fr.</span>
          <b v-else>{{ s.preis * z.n + s.grund }} Fr.</b>
        </div>
      </div>
    </template>

    <!-- Einkaufen mit Budget -->
    <template v-else-if="s.art === 'aBudget'">
      <div class="al-zettel al-zettel--liste">
        <p class="al-zeile"><span>1 {{ s.eins }}</span><b>{{ s.preis }} Fr.</b></p>
        <p v-for="f in s.fix" :key="f.text" class="al-zeile"><span>{{ f.anzahl ? `${f.text}, je` : `${f.text} (einmal)` }}</span><b>{{ f.preis ?? f.wert }} Fr.</b></p>
        <p v-if="s.fix.length === 1" class="al-zeile"><span>n {{ s.viele }} mit Lieferung</span><b>{{ alltagTerm(s.preis, s.fix[0].wert) }} Fr.</b></p>
        <p class="al-zeile al-zeile--summe"><span>Budget</span><b>{{ tausender(s.budget) }} Fr.</b></p>
      </div>
      <div class="al-einkauf" :class="marke(0)" aria-live="polite" :aria-label="`Im Korb: ${imKorb} ${imKorb === 1 ? s.eins : s.viele}`">
        <TransitionGroup name="al-fall">
          <template v-for="f in s.fix" :key="f.text"><span v-for="i in f.anzahl ?? 0" :key="`${f.text}${i}`" class="al-ware al-ware--fest"><WareBild v-if="f.bild" :bild="f.bild" /></span></template>
          <span v-for="i in imKorb" :key="i" class="al-ware"><WareBild :bild="s.bild" /></span>
        </TransitionGroup>
      </div>
      <div class="al-packen">
        <button type="button" class="al-rund" :disabled="gesperrt || !imKorb" aria-label="Ein Stück herausnehmen" @click="packe(-1)">−</button>
        <b>{{ imKorb }} {{ imKorb === 1 ? s.eins : s.viele }}</b>
        <button type="button" class="al-rund" :disabled="gesperrt || imKorb >= MAX_STUECK" aria-label="Ein Stück dazulegen" @click="packe(1)">+</button>
      </div>
      <label v-if="s.rest" class="al-ganz">Übrig: <input :class="marke(1)" type="text" inputmode="numeric" autocomplete="off" :value="ein[1]" :disabled="gesperrt" @input="tippe($event, 1, 'zahl')" @keydown.enter.prevent="enter" /> Fr.</label>
    </template>

    <!-- Färbe den Strahl -->
    <template v-else>
      <div class="al-pinsel" role="group" aria-label="Farbe wählen">
        <button v-for="f in (['A', 'G', 'B'] as const)" :key="f" type="button" class="al-farbe" :class="[`al-f${f}`, { 'al-farbe--an': farbe === f }]" :aria-pressed="farbe === f" :disabled="gesperrt" @click="farbe = f">
          <template v-if="f === 'G'"><span>beide</span><b>gleich</b></template>
          <template v-else><span>{{ s[f === 'A' ? 'a' : 'b'].name }}</span><b>{{ alltagTerm(s[f === 'A' ? 'a' : 'b'].preis, s[f === 'A' ? 'a' : 'b'].grund) }}</b></template>
        </button>
      </div>
      <p class="al-hilfe">Wähle oben eine Farbe und wische dann über die Zahlen.</p>
      <div class="al-strahl" role="group" :style="{ '--spalten': s.max / 2 }" :aria-label="`Zahlen 1 bis ${s.max}`" @pointerdown="maleStart" @pointermove="maleBei" @pointerup="malt = false" @pointercancel="malt = false" @pointerleave="malt = false">
        <button v-for="(x, i) in ein" :key="i" type="button" class="al-zahl" :class="[x ? `al-f${x}` : '', marke(i)]" :data-nr="i" :disabled="gesperrt" :aria-label="`${i + 1}: ${FARBNAME(x)}`" @keydown.enter.prevent="setze(i, farbe)" @keydown.space.prevent="setze(i, farbe)"><b>{{ i + 1 }}</b><small>{{ x === 'G' ? 'gleich' : x === 'A' ? s.a.name : x === 'B' ? s.b.name : '' }}</small></button>
      </div>
      <p class="al-hilfe">Anzahl {{ s.viele }}</p>
    </template>
  </div>
</template>

<style scoped>
.al { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; color: var(--aufg-frage-text); font-size: var(--text-gross); font-weight: var(--gewicht-halbfett); }
.al p { margin: 0; }
button { font: inherit; color: inherit; }
button:disabled { opacity: 1; }
input {
  box-sizing: border-box; width: 3.4em; height: var(--spiel-zeile); padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit;
  background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein);
}
input.al-term { width: 6em; }
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--linie-duenn); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.al-hilfe { font-size: var(--text-normal); font-weight: normal; color: var(--aufg-text-leise); text-align: center; }
.al-ganz { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-2); }
/* Der Platz ist von Anfang an da, damit nichts springt */
.al-aus { visibility: hidden; }

/* Zettel und Schilder: ruhige dunkle Karten wie in den Lektionen */
.al-zettel { box-sizing: border-box; display: flex; flex-direction: column; gap: var(--abstand-1); width: var(--spiel-kartenliste); padding: var(--abstand-3); background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); border: var(--linie-duenn) solid var(--aufg-chip-rand); border-radius: var(--radius); }
.al-zettel--schild { align-items: center; border: var(--linie-mittel) solid var(--aufg-gold-rand); gap: var(--abstand-2); width: min(100%, 320px); }
.al-zettel--angebot { width: min(100%, 340px); border: var(--linie-mittel) solid var(--aufg-gold-rand); }
.al-satz { display: flex; align-items: center; gap: var(--abstand-2); }
.al-titel { text-align: center; }
.al-zeile { box-sizing: border-box; display: flex; align-items: center; justify-content: space-between; gap: var(--abstand-2); width: 100%; min-height: var(--spiel-zeile); padding: 0 var(--abstand-2); text-align: left; }
.al-zeile b { white-space: nowrap; }
.al-zeile--kopf { border: 0; border-bottom: var(--linie-mittel) solid var(--aufg-chip-rand); background: none; }
.al-zeile--summe { border-top: var(--linie-mittel) solid var(--aufg-chip-rand); }
.al-tippbar { background: none; border: var(--linie-aktiv) solid transparent; border-radius: var(--radius-klein); }
.al-tippbar.al-zeile--kopf { border-bottom-color: var(--aufg-chip-rand); }
.al-tippbar.al-an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.al-klecks { display: inline-flex; align-items: center; gap: var(--abstand-2); }
.al-klecks input { background: var(--aufg-antwort-c-kante); border-color: var(--aufg-antwort-c-kante); color: var(--farbe-text); border-radius: 46% 54% 50% 50% / 55% 45% 58% 42%; }

.al-regal { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-2); }
.al-waren { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); }
.al-ware { display: block; width: 44px; height: 44px; }
.al-ware--fest { opacity: 0.65; }
.al-preis { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); color: var(--aufg-gold-text); }
.al-alt { text-decoration: line-through; }
.al-aktion { color: var(--aufg-richtig); }

.al-gruppen { display: grid; gap: var(--abstand-3); width: var(--spiel-tafel); }
.al-gruppe { display: grid; grid-template-columns: 2fr 3fr; gap: var(--abstand-2); padding: var(--abstand-3); background: var(--aufg-zweit-flaeche); border-radius: var(--radius); }
.al-gruppe p { grid-column: 1 / -1; }
.al-platz { min-width: 0; min-height: var(--spiel-zeile); padding: 0 var(--abstand-2); background: none; border: var(--linie-mittel) dashed var(--aufg-gold-rand); border-radius: var(--radius-klein); color: var(--aufg-text-leise); }
.al-platz--voll { border-style: solid; color: var(--aufg-frage-text); background: var(--aufg-gold-hinter); animation: al-rein 0.25s ease-out; }
.al-platz--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.al-reihe { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); }
.al-karte { min-height: var(--spiel-zeile); padding: var(--abstand-1) var(--abstand-4); background: var(--aufg-zweit-flaeche); color: var(--aufg-gold-text); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.al-karte--papier { color: var(--aufg-frage-text); }
.al-karte--satz { width: 100%; text-align: left; }
.al-karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.al-karte.al-weg { opacity: 0.25; }

.al-stapel { display: grid; gap: var(--abstand-2); width: var(--spiel-kartenliste); }
.al-koerbe { display: grid; grid-template-columns: repeat(var(--koerbe), minmax(0, 1fr)); gap: var(--abstand-2); width: var(--spiel-tafel); }
.al-korb { display: flex; flex-direction: column; border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein) var(--radius-klein) var(--radius-gross) var(--radius-gross); overflow: hidden; }
.al-korbkopf { min-height: 60px; padding: var(--abstand-1); background: var(--aufg-gold-hinter); border: 0; border-bottom: var(--linie-mittel) solid var(--aufg-gold-rand); font-size: var(--text-normal); }
.al-korbinhalt { display: flex; flex-direction: column; gap: var(--abstand-1); min-height: 100px; padding: var(--abstand-1); }
.al-imkorb { padding: var(--abstand-2) var(--abstand-1); background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); border: var(--linie-aktiv) solid transparent; border-radius: var(--radius-klein); font-size: var(--text-klein); overflow-wrap: anywhere; hyphens: auto; animation: al-rein 0.25s ease-out; }
.al-ergebnis b { color: var(--aufg-gold-text); font-size: 1.3em; }

.al-anhaenger { display: flex; justify-content: center; gap: var(--abstand-2); width: 100%; }
.al-teil { display: flex; flex: 0 1 130px; flex-direction: column; align-items: center; min-width: 0; }
.al-teil b, .al-plus { font-size: var(--spiel-ziel); line-height: 1.2; }
.al-schnur { height: var(--abstand-4); border-left: var(--linie-mittel) solid var(--aufg-gold-rand); }
.al-platz--schild { width: 100%; min-height: 72px; padding: var(--abstand-1); font-size: var(--text-klein); overflow-wrap: anywhere; hyphens: auto; }
.al-neu { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-2); text-align: center; }

.al-ziel { padding: var(--abstand-1) var(--abstand-3); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-rund); color: var(--aufg-gold-text); }

.al-einkauf { box-sizing: border-box; display: flex; flex-wrap: wrap; align-content: flex-end; justify-content: center; gap: var(--abstand-1); width: var(--spiel-kartenliste); min-height: 168px; padding: var(--abstand-3); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-top-style: dashed; border-radius: var(--radius-klein) var(--radius-klein) var(--abstand-6) var(--abstand-6); }
.al-packen { display: flex; align-items: center; gap: var(--abstand-3); }
.al-packen b { min-width: 8em; text-align: center; }
.al-rund { width: 54px; height: 54px; padding: 0; font-size: 1.5em; line-height: 1; background: var(--aufg-gold-hinter); border: var(--linie-aktiv) solid var(--aufg-gold-1); border-radius: var(--radius-rund); }
.al-rund:disabled { opacity: 0.4; }

.al-pinsel { display: grid; grid-template-columns: 1fr auto 1fr; gap: var(--abstand-2); width: var(--spiel-kartenliste); }
.al-farbe { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 64px; padding: var(--abstand-1) var(--abstand-3); border: var(--linie-aktiv) solid transparent; border-radius: var(--radius); opacity: 0.75; }
.al-farbe:disabled { opacity: 0.75; }
.al-farbe--an, .al-farbe--an:disabled { opacity: 1; border-color: var(--farbe-text); }
.al-farbe span { font-size: var(--text-klein); }
.al-strahl { display: grid; grid-template-columns: repeat(var(--spalten), minmax(0, 1fr)); gap: var(--abstand-1); width: var(--spiel-kartenliste); touch-action: none; user-select: none; }
.al-zahl { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 58px; padding: 0; background: var(--aufg-faerbe-leer); border: var(--linie-aktiv) solid transparent; border-radius: var(--radius-klein); }
.al-zahl small { height: 1.2em; font-size: 11px; font-weight: var(--gewicht-halbfett); }
.al-fA { background: var(--aufg-antwort-a-1); color: var(--farbe-kopf); }
.al-fB { background: var(--aufg-antwort-b-1); color: var(--farbe-kopf); }
.al-fG { background: var(--aufg-antwort-c-1); color: var(--farbe-kopf); }

.al-richtig, .al-zettel input.al-richtig, .al-tippbar.al-an.al-richtig { border-color: var(--aufg-richtig-2); }
.al-fast, .al-zettel input.al-fast, .al-tippbar.al-an.al-fast { border-color: var(--aufg-antwort-b-2); }
.al-zahl.al-fast { box-shadow: 0 0 0 var(--linie-mittel) var(--aufg-antwort-b-2); }
.al-loesung, .al-zettel input.al-loesung, .al-tippbar.al-an.al-loesung { border-color: var(--aufg-richtig-2); border-style: dashed; }

@keyframes al-rein { from { transform: translateY(-14px); opacity: 0; } }
.al-fall-enter-active { transition: transform 0.35s cubic-bezier(0.3, 1.3, 0.6, 1), opacity 0.2s; }
.al-fall-leave-active { transition: opacity 0.15s; }
.al-fall-enter-from { transform: translateY(-70px); opacity: 0; }
.al-fall-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .al-imkorb, .al-platz--voll { animation: none; } .al-fall-enter-active { transition: none; } }
</style>

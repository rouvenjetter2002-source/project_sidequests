<script setup lang="ts">
/* Stationen mit einer Tabelle (2. Sek, Lektion «Folgen darstellen», Schritt 1): Figuren einordnen, Lücken füllen, Sprünge einzeichnen, Fehler suchen, Zahlen zudecken.
   Ziehen, Drüberwischen und Antippen gehen immer. Auf schwer schreibt das Kind auch einen eigenen Satz (keine Note). */
import { computed, onBeforeUnmount, ref } from 'vue'
import { tabTipp, tabWert, type Tabelle } from '../../api/lernenSek2L1'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import PlaettchenFigur from './PlaettchenFigur.vue'
import StationFortschritt from './StationFortschritt.vue'
import WerteTabelle from './WerteTabelle.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import { useZiehen } from './ziehen'

const props = defineProps<{ daten: Tabelle; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => leeren() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => jetzt.value.rede ?? props.daten.rede, rede)
const spielt = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const gemacht = computed(() => rede.value >= 2 && ausgang.value[Math.min(nr.value, aufgaben.length - 1)] !== 'offen')

/** Eingetippte Zahlen (Figur → Text), gelegte Figuren (Platz → Figur), eingezeichnete Sprünge, zugedeckte Felder */
const text = ref<Record<number, string>>(f.z('text', {}))
const gelegt = ref<Record<number, number>>(f.z('gelegt', {}))
const boegen = ref<number[]>(f.z('boegen', []))
const zu = ref<number[]>(f.z('zu', []))
const zahl = ref(f.z('zahl', ''))
const wahl = ref<number | null>(f.z<number | null>('wahl', null))
const satz = ref(f.z('satz', ''))
const muster = ref(f.z('muster', false))
const rot = ref<number[]>([])
const gewaehlt = ref<number | null>(null)
function leeren() { text.value = {}; gelegt.value = {}; boegen.value = []; zu.value = []; zahl.value = ''; wahl.value = null; rot.value = []; gewaehlt.value = null }
function anders() { tipp.value = ''; rot.value = [] }

/* ---------- Bild ---------- */
const R = computed(() => jetzt.value.reihe)
/** Alle Figuren im gleichen Massstab: die grösste füllt ihr Feld */
const breite = (n: number) => (Math.ceil(R.value.s / 4) + n) * 24 + 10
const anteil = (n: number) => `${(breite(n) / breite(jetzt.value.spalten)) * 100}%`
const mitFiguren = computed(() => jetzt.value.art === 'ziehen' || !!jetzt.value.bilder)
const figurBei = (n: number) => (jetzt.value.art === 'ziehen' ? gelegt.value[n] : jetzt.value.bilder?.includes(n) ? n : undefined)
const lose = computed(() => (jetzt.value.art === 'ziehen' ? jetzt.value.lose.filter((x) => !Object.values(gelegt.value).includes(x)) : []))
const istFeld = (n: number) => jetzt.value.art === 'fuellen' && jetzt.value.felder.includes(n)
/** Verbessert ist die falsche Zahl, sobald die Aufgabe «Verbessere» gelöst ist */
const steht = (n: number): number | undefined => {
  const a = jetzt.value
  if (a.falsch?.figur === n && !(a.art === 'zahl' && gemacht.value)) return a.falsch.wert
  return a.zeigt.includes(n) ? tabWert(a.reihe, n) : undefined
}
const zeigtBoegen = computed(() => { const a = jetzt.value; return a.art === 'boegen' ? boegen.value : a.bogen ? Array.from({ length: a.bogen[1] - a.bogen[0] }, (_, i) => a.bogen![0] + i) : [] })
/** Ist der Zuwachs schon gefunden, steht er auf den Bögen */
const bogenText = computed(() => { const a = jetzt.value; return a.bogen && (a.art === 'fuellen' || (a.art === 'zahl' && a.richtig === a.reihe.k && gemacht.value)) ? `+${a.reihe.k}` : '' })
const mitBoegen = computed(() => aufgaben.some((a) => a.art === 'boegen'))

/** Lose Figuren: alle im gleichen Massstab, auch wenn sie auf dem Handy zusammenrücken müssen */
const karte = (n: number) => { const l = jetzt.value.art === 'ziehen' ? jetzt.value.lose : [n]; const summe = l.reduce((t, x) => t + breite(x), 0); return `min(${breite(n) * 0.95 + 24}px, (100% - ${l.length * 28}px) * ${(breite(n) / summe).toFixed(4)} + 16px)` }

/* ---------- Ziehen ---------- */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => spielt.value && jetzt.value.art === 'ziehen', fallen: (t, ziel) => setze(t, ziel === null ? 0 : Number(ziel)) })
function setze(figur: number, platz: number) {
  const neu = { ...gelegt.value }, vorher = Object.keys(neu).map(Number).find((p) => neu[p] === figur), dort = neu[platz]
  if (vorher !== undefined) { delete neu[vorher]; if (platz && dort !== undefined && dort !== figur) neu[vorher] = dort }
  if (platz) neu[platz] = figur
  gelegt.value = neu; gewaehlt.value = null; anders()
}
function tippePlatz(n: number) { if (gewaehlt.value !== null) setze(gewaehlt.value, n); else if (gelegt.value[n] !== undefined) setze(gelegt.value[n], 0) }

/* ---------- Bögen und Zudecken: antippen oder drüberwischen. Das erste Feld bestimmt, ob an oder aus. ---------- */
const liste = () => (jetzt.value.art === 'boegen' ? boegen : zu)
let wisch: { an: boolean; da: Set<number> } | null = null
let gewischt = false
function stelle(n: number, an: boolean) { const l = liste(); l.value = an ? [...new Set([...l.value, n])] : l.value.filter((x) => x !== n); anders() }
function wischStart(e: PointerEvent, n: number) {
  if (!spielt.value || (e.pointerType === 'mouse' && e.button !== 0)) return
  e.preventDefault()
  wisch = { an: !liste().value.includes(n), da: new Set([n]) }; gewischt = true
  stelle(n, wisch.an)
  window.addEventListener('pointermove', wischWeiter); window.addEventListener('pointerup', wischEnde, { once: true }); window.addEventListener('pointercancel', wischEnde, { once: true })
}
function wischWeiter(e: PointerEvent) {
  const x = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-wisch]')?.dataset.wisch
  if (!wisch || x === undefined || wisch.da.has(Number(x))) return
  wisch.da.add(Number(x)); stelle(Number(x), wisch.an)
}
function wischEnde() { wisch = null; window.removeEventListener('pointermove', wischWeiter); window.setTimeout(() => { gewischt = false }, 0) }
onBeforeUnmount(wischEnde)
/** Mit der Tastatur kommt nur ein Klick, ohne Zeiger davor */
function wischKlick(n: number) { if (!gewischt && spielt.value) stelle(n, !liste().value.includes(n)) }

/* ---------- Prüfen ---------- */
const nurZahl = (e: Event) => { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 3); return el.value }
const kannPruefen = computed(() => {
  const a = jetzt.value
  if (!spielt.value) return false
  if (a.art === 'ziehen') return lose.value.length === 0
  if (a.art === 'fuellen') return a.felder.every((n) => text.value[n])
  if (a.art === 'boegen') return boegen.value.length > 0
  if (a.art === 'zudecken') return zu.value.length > 0
  return a.art === 'zahl' ? zahl.value !== '' : wahl.value !== null
})
function loesen() {
  const a = jetzt.value
  rot.value = []
  if (a.art === 'ziehen') gelegt.value = Object.fromEntries(a.lose.map((x) => [x, x]))
  else if (a.art === 'fuellen') text.value = Object.fromEntries(a.felder.map((n) => [n, String(tabWert(a.reihe, n))]))
  else if (a.art === 'boegen') boegen.value = Array.from({ length: a.bis - a.von }, (_, i) => a.von + i)
  else if (a.art === 'zudecken') zu.value = Array.from({ length: a.spalten - 2 }, (_, i) => i + 2)
  else if (a.art === 'zahl') zahl.value = String(a.richtig)
  else if (a.art === 'finden') wahl.value = a.falsch!.figur
  else if (a.art === 'wahl' || a.art === 'paare') wahl.value = a.richtig
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'fuellen') {
    const falsch = a.felder.filter((n) => Number(text.value[n]) !== tabWert(a.reihe, n))
    if (!falsch.length) return f.richtig()
    /* Zuerst die Zahl ansprechen, die am nächsten bei einer bekannten liegt: Dort begann der Fehler */
    const nah = (n: number) => Math.min(...a.zeigt.map((z) => Math.abs(z - n)), 99)
    const n = [...falsch].sort((x, y) => nah(x) - nah(y))[0]
    rot.value = [n]
    return f.falsch(tabTipp(a, n, Number(text.value[n])), loesen)
  }
  if (a.art === 'zudecken') {
    const frei = a.spalten - zu.value.length
    if (frei === 2) return f.richtig()
    return f.falsch(frei > 2 ? 'Man kann die Tabelle noch ausfüllen. Du kannst aber noch mehr zudecken.' : frei === 1 ? 'Mit nur einer Zahl weiss man nicht, wie viel dazukommt.' : 'Ohne eine einzige Zahl kann man nichts ausrechnen.', loesen)
  }
  const ok = a.art === 'ziehen' ? a.lose.every((x) => gelegt.value[x] === x)
    : a.art === 'boegen' ? boegen.value.length === a.bis - a.von && boegen.value.every((n) => n >= a.von && n < a.bis)
    : a.art === 'zahl' ? Number(zahl.value) === a.richtig
    : a.art === 'finden' ? wahl.value === a.falsch!.figur
    : (a.art === 'wahl' || a.art === 'paare') && wahl.value === a.richtig
  if (ok) f.richtig(); else f.falsch(a.tipp, loesen)
}
standMelden(() => ({ ...f.stand(), text: text.value, gelegt: gelegt.value, boegen: boegen.value, zu: zu.value, zahl: zahl.value, wahl: wahl.value, satz: satz.value, muster: muster.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) rede.value = 2
  if (!spielt.value) return
  if (jetzt.value.art === 'satz') { satz.value = jetzt.value.muster; muster.value = true } else loesen()
}
defineExpose({ richtigEinsetzen })
const BUCHSTABEN = ['A', 'B', 'C', 'D']
const farbe = (k: number) => `wahlknopf--${'abcd'[k]}`
</script>

<template>
  <div class="st ta">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="t" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild ta__bild" :class="{ 'ta__bild--fest': jetzt.art !== 'ziehen' && jetzt.art !== 'paare' }" :aria-label="daten.bildText" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
      <div v-if="jetzt.art === 'paare'" class="ta__paare">
        <div v-for="(p, k) in jetzt.paare" :key="k" class="ta__paar" :class="{ 'ta__paar--an': wahl === k, 'ta__paar--gut': gemacht && k === jetzt.richtig }">
          <b class="ta__pname">Tabelle {{ BUCHSTABEN[k] }}</b>
          <span class="wt__nr">Figur {{ p.von }}</span><span class="wt__nr">Figur {{ p.bis }}</span>
          <span class="wt__zelle">{{ p.a }}</span><span class="wt__zelle">{{ p.b }}</span>
        </div>
      </div>
      <WerteTabelle v-else :spalten="jetzt.spalten" :mit-figuren="mitFiguren" :mit-boegen="mitBoegen" :boegen="zeigtBoegen" :bogen-text="bogenText">
        <template #figur="{ n }">
          <button v-if="jetzt.art === 'ziehen'" type="button" class="ta__ablage" :class="{ 'ta__ablage--ueber': (zug?.aktiv && zug.ueber === String(n)) || (gewaehlt !== null && gelegt[n] === undefined), 'ta__ablage--da': gelegt[n] !== undefined }" :disabled="!spielt" :data-ziel="n" :aria-label="gelegt[n] !== undefined ? `Figur unter Nummer ${n} wegnehmen` : `Leerer Platz bei Nummer ${n}`" @pointerdown="gelegt[n] !== undefined && greif($event, gelegt[n])" @click="getippt(() => tippePlatz(n))">
            <span v-if="gelegt[n] !== undefined" :style="{ width: anteil(gelegt[n]) }"><PlaettchenFigur :p="R" :n="gelegt[n]" /></span>
          </button>
          <span v-else-if="figurBei(n)" class="ta__fest"><span :style="{ width: anteil(n) }"><PlaettchenFigur :p="R" :n="n" /></span></span>
        </template>
        <template #bogen="{ n }">
          <button v-if="jetzt.art === 'boegen' && !gemacht" type="button" class="wt__bogen ta__bogen" :class="{ 'wt__bogen--da': boegen.includes(n), 'ta__bogen--frei': spielt }" :disabled="!spielt" :data-wisch="n" :aria-pressed="boegen.includes(n)" :aria-label="`Sprung von Figur ${n} zu Figur ${n + 1}`" @pointerdown="wischStart($event, n)" @click="wischKlick(n)"><i /></button>
          <span v-else class="wt__bogen" :class="{ 'wt__bogen--da': zeigtBoegen.includes(n) }"><b>{{ bogenText }}</b><i /></span>
        </template>
        <template #zelle="{ n }">
          <input v-if="istFeld(n) && spielt" class="wt__zelle ta__eingabe" :class="{ 'ta__eingabe--rot': rot.includes(n) }" type="text" inputmode="numeric" autocomplete="off" placeholder="?" :aria-label="`Plättchen von Figur ${n}`" :value="text[n] ?? ''" @input="text[n] = nurZahl($event); anders()" @keydown.enter.prevent="pruefen" />
          <span v-else-if="istFeld(n)" class="wt__zelle" :class="gemacht ? 'ta__gut' : 'wt__zelle--leer'">{{ gemacht ? text[n] : '' }}</span>
          <button v-else-if="jetzt.art === 'finden' && spielt" type="button" class="wt__zelle ta__zahl" :class="{ 'wt__zelle--hell': wahl === n, 'st-wackel': wackeln && wahl === n }" :aria-pressed="wahl === n" :aria-label="`Figur ${n}: ${steht(n)}`" @click="wahl = n; anders()">{{ steht(n) }}</button>
          <button v-else-if="jetzt.art === 'zudecken'" type="button" class="wt__zelle ta__deckel" :class="{ 'ta__deckel--zu': zu.includes(n) }" :disabled="!spielt" :data-wisch="n" :aria-pressed="zu.includes(n)" :aria-label="zu.includes(n) ? `Figur ${n} ist zugedeckt` : `Figur ${n}: ${steht(n)}`" @pointerdown="wischStart($event, n)" @click="wischKlick(n)"><span>{{ steht(n) }}</span></button>
          <span v-else class="wt__zelle" :class="{ 'wt__zelle--leer': steht(n) === undefined, 'ta__falsch': jetzt.falsch?.figur === n && (jetzt.art === 'zahl' ? !gemacht : gemacht), 'ta__gut': jetzt.falsch?.figur === n && jetzt.art === 'zahl' && gemacht }"><b v-if="steht(n) !== undefined" :key="steht(n)">{{ steht(n) }}</b></span>
        </template>
      </WerteTabelle>
      <div v-if="jetzt.art === 'ziehen'" class="ta__lose" role="group" aria-label="Lose Figuren">
        <button v-for="x in lose" :key="x" type="button" class="ta__karte" :disabled="!spielt" :class="{ 'ta__karte--an': gewaehlt === x, 'ta__karte--fort': zug?.aktiv && zug.teil === x }" :style="{ width: karte(x) }" aria-label="Eine lose Figur" @pointerdown="greif($event, x)" @click="getippt(() => { gewaehlt = gewaehlt === x ? null : x; anders() })"><PlaettchenFigur :p="R" :n="x" /></button>
      </div>
      <Teleport to="body"><span v-if="zug?.aktiv" class="ta__karte ta__hand" :style="{ width: `${breite(zug.teil) * 0.95 + 24}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true"><PlaettchenFigur :p="R" :n="zug.teil" /></span></Teleport>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <template v-if="a.art === 'satz'">
          <template v-if="i === nr && ausgang[i] === 'offen'">
            <textarea v-model="satz" class="st-textfeld" rows="3" maxlength="300" :disabled="muster" placeholder="Schreibe hier einen Satz." aria-label="Dein Satz" />
            <div v-if="!muster" class="st-knoepfe"><button type="button" class="st-knopf" :disabled="satz.trim().length < 12" @click="muster = true">Fertig</button></div>
            <template v-else>
              <p class="st-meldung"><b>So könnte ein Satz lauten:</b> {{ a.muster }}</p>
              <p class="st-satz">Ist dein Satz ähnlich?</p>
              <div class="st-knoepfe">
                <button type="button" class="st-knopf" @click="f.richtig">Ähnlich</button>
                <button type="button" class="st-knopf st-knopf--zweit" @click="f.richtig">Anders</button>
              </div>
            </template>
          </template>
          <p v-else class="st-satz st-fest">{{ satz }}</p>
        </template>
        <p v-else-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'zahl'" class="st-satz">{{ a.vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Deine Zahl" :value="zahl" @input="zahl = nurZahl($event); anders()" @keydown.enter.prevent="pruefen" />{{ a.nach }}</p>
          <div v-if="a.art === 'wahl' || a.art === 'paare'" class="ta__wahl wahlgruppe" :class="{ 'ta__wahl--paare': a.art === 'paare' }" role="radiogroup">
            <button v-for="(t, k) in a.art === 'wahl' ? a.antworten : a.paare.map((_, x) => `Tabelle ${BUCHSTABEN[x]}`)" :key="k" type="button" class="wahlknopf ta__antwort" :class="[farbe(k), { 'wahlknopf--an': wahl === k }]" role="radio" :aria-checked="wahl === k" @click="wahl = k; anders()">{{ t }}</button>
          </div>
          <div class="st-knoepfe">
            <button type="button" class="st-knopf" :disabled="!kannPruefen" @click="pruefen">Prüfen</button>
            <button type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= a.hinweise.length" @click="f.hinweis">Hinweis</button>
          </div>
        </template>
        <p v-if="i === nr && hinweisNr > 0 && ausgang[i] === 'offen'" class="st-meldung st-meldung--hinweis">{{ hinweisText }}</p>
        <p v-if="i === nr && tipp" :key="tipp" class="st-meldung st-meldung--tipp">{{ tipp }}</p>
      </section>
      <p v-if="alleFertig" class="st-meldung st-meldung--lob">{{ daten.lob }}</p>
    </template>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.ta__bild { display: flex; flex-direction: column; justify-content: center; gap: 18px; min-height: calc(var(--st-bild-hoehe) - 20px); }
.ta__ablage { display: flex; align-items: flex-end; justify-content: center; box-sizing: border-box; width: 100%; height: 104px; margin: 0; padding: 6px 3px; border: 2px dashed var(--aufg-gold-rand); border-radius: 10px; background: var(--aufg-faerbe-leer); touch-action: none; user-select: none; -webkit-user-select: none; }
.ta__ablage--da { border-style: solid; background: var(--st-tafel); }
.ta__ablage--ueber { border-color: var(--aufg-gold-1); }
.ta__ablage > span, .ta__fest > span { display: block; pointer-events: none; }
.ta__fest { display: flex; align-items: flex-end; justify-content: center; height: 104px; box-sizing: border-box; padding: 6px 3px; }
.ta__lose { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: center; gap: 12px; min-height: 140px; padding-top: 16px; border-top: 1px solid var(--aufg-chip-rand); }
.ta__karte { box-sizing: border-box; padding: 10px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.ta__karte:disabled { cursor: default; }
.ta__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ta__karte--fort { opacity: 0.35; border-style: dashed; }
.ta__hand { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; border-color: var(--aufg-gold-1); box-shadow: var(--knopf-kopf-schatten); }
.ta__bogen { touch-action: none; }
.ta__bogen--frei { cursor: pointer; }
.ta__bogen--frei i { opacity: 0.55; border-style: dashed; }
.ta__bogen--frei.wt__bogen--da i { opacity: 1; border-style: solid; }
.ta__eingabe { display: block; background: var(--aufg-faerbe-leer); outline: none; }
.ta__eingabe::placeholder { width: 100%; text-align: center; color: var(--aufg-text-leise); opacity: 1; }
.ta__eingabe:focus { border-color: var(--aufg-antwort-e-1); }
.ta__eingabe--rot { border-color: var(--aufg-falsch); }
.ta__zahl { cursor: pointer; }
.ta__gut { border-color: var(--aufg-richtig); }
.ta__falsch { border-color: var(--aufg-falsch); }
/* Zudecken: Ein Deckel schiebt sich über die Zahl */
.ta__deckel { position: relative; overflow: hidden; cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none; }
.ta__deckel::after { content: ''; position: absolute; inset: 0; background: var(--aufg-antwort-a-2); transform: translateY(-101%); transition: transform 0.25s ease-out; }
.ta__deckel--zu::after { transform: none; }
.ta__paare { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.ta__paar { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 6px; padding: 10px; border: 2px solid var(--aufg-chip-rand); border-radius: 12px; }
.ta__paar--an { border-color: var(--aufg-gold-1); }
.ta__paar--gut { border-color: var(--aufg-richtig); }
.ta__pname { grid-column: 1 / -1; text-align: center; font-size: 18px; color: var(--aufg-gold-text); }
.ta__wahl { display: grid; gap: 12px; }
.ta__wahl--paare { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.ta__antwort { min-height: 52px; padding: 10px 16px; font: inherit; font-size: 19px; line-height: 1.3; text-align: left; }
.ta__wahl--paare .ta__antwort { text-align: center; }
@media (max-width: 760px) {
  .ta__ablage, .ta__fest { height: 76px; padding: 4px 1px; }
  .ta__lose { min-height: 112px; gap: 8px; }
  .ta__karte { padding: 6px; }
  .ta__bild { padding: 8px 6px; }
  /* Die Tabelle bleibt beim Rechnen sichtbar */
  .ta__bild--fest { position: sticky; top: 6px; z-index: 2; background: linear-gradient(var(--aufg-zweit-flaeche), var(--aufg-zweit-flaeche)), var(--st-tafel); }
  .ta__antwort { font-size: 17px; }
  .ta__paare { gap: 6px; }
  .ta__paar { padding: 8px 4px; }
  .ta__paar { gap: 4px; }
  .ta__paar .wt__nr { font-size: 14px; white-space: nowrap; }
}
@media (prefers-reduced-motion: reduce) { .ta__deckel::after { transition: none; } }
</style>

<script setup lang="ts">
/* Stationen der 2. Sek, Lektion «Folgen darstellen». Schritt 2: Punkt ziehen, Sprünge zählen, Rechnung aus Karten legen, Rechnungen prüfen.
   Schritt 3: Rechenschritte für Hin- und Rückweg legen, Zahlen in Felder sortieren, mit dem Regler die passende Figur suchen.
   Schritt 4: Punkte im Graphen setzen, den Term schreiben, Karten zu Graphen und Reihen legen.
   Auf schwer schreibt das Kind auch einen eigenen Satz (keine Note). */
import { computed, ref } from 'vue'
import { tabWert, type GraphBilder, type StrahlBild, type WegBild as WegDaten, type WegBilder } from '../../api/lernenSek2Basis'
import type { Springen } from '../../api/lernenSek2L1Sprung'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import SprungStrahl from './SprungStrahl.vue'
import { termGleich } from '../../api/termPruefen'
import GraphFeld from './GraphFeld.vue'
import ReihenKarte from './ReihenKarte.vue'
import WegBild from './WegBild.vue'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import { useZiehen } from './ziehen'

const props = defineProps<{ daten: Springen; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => leeren() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => jetzt.value.rede ?? props.daten.rede, rede)
const spielt = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const gemacht = computed(() => rede.value >= 2 && ausgang.value[Math.min(nr.value, aufgaben.length - 1)] !== 'offen')

const punkt = ref(f.z('punkt', 1))
const zahl = ref(f.z('zahl', ''))
const wahl = ref<number | null>(f.z<number | null>('wahl', null))
/** Rechnung: In Lücke i liegt die Karte mit dieser Nummer */
const gelegt = ref<(number | null)[]>(f.z('gelegt', [null, null, null]))
/** Felder: In welchem Feld liegt die Zahl i? 0 = gibt es, 1 = gibt es nicht */
const korb = ref<(number | null)[]>(f.z('korb', []))
/** Graph: Figur → Höhe, auf die das Kind den Punkt gesetzt hat */
const hoehen = ref<Record<number, number>>(f.z('hoehen', {}))
const satz = ref(f.z('satz', ''))
const muster = ref(f.z('muster', false))
const gewaehlt = ref<number | null>(null)
function leeren() { punkt.value = 1; zahl.value = ''; wahl.value = null; gelegt.value = [null, null, null]; korb.value = []; hoehen.value = {}; gewaehlt.value = null }
function anders() { tipp.value = '' }

/* ---------- Bild ---------- */
const bild = computed((): StrahlBild | WegBilder | GraphBilder => {
  const a = jetzt.value
  if (a.art === 'regler' && !gemacht.value) return { ...a.bild, figur: punkt.value } as WegBilder
  if (a.art === 'punkte' && gemacht.value && !a.geloest) return { ...a.bild, punkte: Object.fromEntries(a.setzen.map((n) => [n, tabWert(a.reihe, n)])) } as GraphBilder
  if (a.art === 'schritte') {
    /* Gelegte Karten stehen gleich im Bild. Der Rückweg beginnt rechts bei den Plättchen */
    const k = [0, 1].map((i) => (gelegt.value[i] === null ? undefined : a.karten[gelegt.value[i]!])) as [string | undefined, string | undefined]
    return { ...(a.bild as WegDaten), ...(a.richtung === 'hin' ? { hin: k } : { rueck: [k[1], k[0]] }) }
  }
  if (a.art !== 'springen') return gemacht.value && a.geloest ? a.geloest : a.bild
  /* Der Punkt hinterlässt Bögen, und jede besuchte Figur zeigt ihre Zahl */
  const da = Array.from({ length: punkt.value }, (_, i) => i + 1)
  const b = a.bild as StrahlBild
  return { ...b, punkt: punkt.value, boegen: da.slice(0, -1), plus: `+${a.reihe.k}`, werte: { ...b.werte, ...Object.fromEntries(da.map((n) => [n, tabWert(a.reihe, n)])) } }
})
/** Punkte, die das Kind gerade ziehen darf. Am Anfang liegen sie unten auf der Achse */
const setzbar = computed(() => { const a = jetzt.value; return a.art === 'punkte' && spielt.value ? Object.fromEntries(a.setzen.map((n) => [n, hoehen.value[n] ?? 0])) : undefined })
function setzePunkt(n: number, h: number) { if (setzbar.value) { hoehen.value = { ...hoehen.value, [n]: h }; anders() } }
const zaehler = computed(() => { const a = jetzt.value; return a.art === 'springen' ? [`Sprünge: ${punkt.value - 1}`, `Plättchen: ${[tabWert(a.reihe, 1), ...Array.from({ length: punkt.value - 1 }, () => a.reihe.k)].join(' + ')}`] : [] })
function springe(n: number) { if (spielt.value) { punkt.value = n; anders() } }

/* ---------- Karten in die Rechnung legen ---------- */
const lose = (k: number) => !gelegt.value.includes(k)
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => spielt.value && ['rechnung', 'schritte', 'koerbe', 'zuordnen', 'sorten'].includes(jetzt.value.art), fallen: (k, ziel) => (['koerbe', 'zuordnen', 'sorten'].includes(jetzt.value.art) ? sortiere : lege)(k, ziel === null ? null : Number(ziel)) })
/** So viele Lücken hat die Rechnung */
const luecken = computed(() => (jetzt.value.art === 'schritte' ? 2 : 3))
const plaetze = computed(() => gelegt.value.slice(0, luecken.value))
function lege(karte: number, platz: number | null) {
  const neu = [...gelegt.value], vorher = neu.indexOf(karte)
  if (vorher >= 0) neu[vorher] = platz === null ? null : neu[platz]
  if (platz !== null) neu[platz] = karte
  gelegt.value = neu; gewaehlt.value = null; anders()
}
/** Antippen: Die Karte geht in die erste freie Lücke, ist keine frei, bleibt sie gewählt */
function tippeKarte(k: number) { const frei = plaetze.value.indexOf(null); if (frei >= 0) lege(k, frei); else gewaehlt.value = gewaehlt.value === k ? null : k }
function tippeLuecke(i: number) { if (gewaehlt.value !== null) lege(gewaehlt.value, i); else if (gelegt.value[i] !== null) lege(gelegt.value[i]!, null) }

/* ---------- Zahlen sortieren ---------- */
const FELDER = computed(() => (jetzt.value.art === 'sorten' ? ['Reihe A', 'Reihe B'] : ['Gibt es', 'Gibt es nicht']))
/** Alles, was in ein Feld gelegt wird: Zahlen, Terme oder Karten. soll = Nummer des richtigen Feldes */
const lose2 = computed((): { soll: number[] } | null => { const a = jetzt.value; return a.art === 'koerbe' ? { soll: a.richtig.map((x) => (x ? 0 : 1)) } : a.art === 'zuordnen' ? { soll: a.richtig } : a.art === 'sorten' ? { soll: a.karten.map((x) => x.r) } : null })
const imFeld = (k: number) => korb.value[k] ?? null
function sortiere(i: number, feld: number | null) {
  const l = lose2.value
  if (!spielt.value || !l) return
  /* Auf jedem Graphen liegt nur eine Karte: Die alte geht zurück */
  const einzeln = jetzt.value.art === 'zuordnen' && feld !== null
  korb.value = l.soll.map((_, k) => (k === i ? feld : einzeln && korb.value[k] === feld ? null : korb.value[k] ?? null)); gewaehlt.value = null; anders()
}
/** Antippen: zuerst die Zahl, dann das Feld. Eine Zahl im Feld geht zurück */
function tippeZahl(i: number) { if ((korb.value[i] ?? null) !== null) sortiere(i, null); else gewaehlt.value = gewaehlt.value === i ? null : i }
/** Bei den vier Graphen liegt das Ziel im Bild */
function tippeBild(e: MouseEvent) { const z = (e.target as HTMLElement).closest<HTMLElement>('[data-ziel]')?.dataset.ziel; if (jetzt.value.art === 'zuordnen' && z !== undefined) tippeFeld(Number(z)) }
function tippeFeld(feld: number) { if (gewaehlt.value !== null) sortiere(gewaehlt.value, feld) }

/* ---------- Prüfen ---------- */
const nurZahl = (e: Event) => { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 3); return el.value }
const nurTerm = (e: Event) => { const el = e.target as HTMLInputElement; el.value = el.value.replace(/[^0-9nN+\-−⋅*\s]/g, '').slice(0, 10); return el.value }
const kannPruefen = computed(() => {
  const a = jetzt.value
  if (!spielt.value) return false
  if (a.art === 'springen') return punkt.value > 1
  if (a.art === 'rechnung' || a.art === 'schritte') return plaetze.value.every((x) => x !== null)
  if (lose2.value) return lose2.value.soll.every((_, i) => imFeld(i) !== null)
  if (a.art === 'punkte') return a.setzen.every((n) => (hoehen.value[n] ?? 0) > 0)
  if (a.art === 'regler') return true
  return a.art === 'zahl' || a.art === 'term' ? zahl.value !== '' : wahl.value !== null
})
function loesen() {
  const a = jetzt.value
  if (a.art === 'springen' || a.art === 'regler') punkt.value = a.ziel
  else if (lose2.value) korb.value = [...lose2.value.soll]
  else if (a.art === 'punkte') hoehen.value = Object.fromEntries(a.setzen.map((n) => [n, tabWert(a.reihe, n)]))
  else if (a.art === 'term') zahl.value = a.richtig
  else if (a.art === 'schritte') gelegt.value = [...a.richtig.map((x) => a.karten.indexOf(x)), null]
  else if (a.art === 'zahl') zahl.value = String(a.richtig)
  else if (a.art === 'wahl') wahl.value = a.richtig
  else if (a.art === 'rechnung') {
    const frei = a.karten.map((_, i) => i)
    gelegt.value = a.richtig.map((w) => frei.splice(frei.findIndex((i) => a.karten[i] === w), 1)[0])
  }
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'springen') { if (punkt.value === a.ziel) f.richtig(); else f.falsch(`Der Punkt steht bei Figur ${punkt.value}. Er soll bis Figur ${a.ziel}.`, loesen) }
  else if (a.art === 'regler') { if (punkt.value === a.ziel) f.richtig(); else f.falsch(punkt.value < a.ziel ? a.zuKlein : a.zuGross, loesen) }
  else if (a.art === 'schritte') {
    const da = plaetze.value.map((k) => a.karten[k!])
    if (da.every((x, i) => x === a.richtig[i])) f.richtig(); else f.falsch(da.every((x) => a.richtig.includes(x)) ? a.verkehrt : a.tipp, loesen)
  }
  else if (lose2.value) {
    const falsch = lose2.value.soll.filter((x, i) => korb.value[i] !== x).length, zahlen = a.art === 'koerbe', wort = zahlen ? ['Eine Zahl liegt', 'Zahlen liegen'] : ['Eine Karte liegt', 'Karten liegen']
    if (!falsch) f.richtig(); else f.falsch(`${falsch === 1 ? wort[0] : `${falsch} ${wort[1]}`} ${zahlen ? 'im falschen Feld' : 'am falschen Ort'}. ${a.tipp}`, loesen)
  }
  else if (a.art === 'punkte') {
    const falsch = a.setzen.find((n) => hoehen.value[n] !== tabWert(a.reihe, n))
    if (falsch === undefined) f.richtig(); else f.falsch(`Der Punkt von Figur ${falsch} liegt ${hoehen.value[falsch] > tabWert(a.reihe, falsch) ? 'zu hoch' : 'zu tief'}. ${a.tipp}`, loesen)
  }
  else if (a.art === 'term') { if (termGleich(zahl.value, a.richtig)) f.richtig(); else f.falsch(a.fallen.find(([t]) => termGleich(zahl.value, t))?.[1] ?? a.tipp, loesen) }
  else if (a.art === 'zahl') { const w = Number(zahl.value); if (w === a.richtig) f.richtig(); else f.falsch(a.fallen[w] ?? a.tipp, loesen) }
  else if (a.art === 'wahl') { if (wahl.value === a.richtig) f.richtig(); else f.falsch(a.tipps[wahl.value!] || a.tipp, loesen) }
  else if (a.art === 'rechnung') {
    const [s, x, y] = gelegt.value.map((k) => a.karten[k!]), [rs, rx, ry] = a.richtig
    /* Anzahl Sprünge und Zuwachs dürfen vertauscht sein */
    if (s === rs && ((x === rx && y === ry) || (x === ry && y === rx))) return f.richtig()
    const falle = s === rs ? [x, y].map((w) => a.fallen[w]).find(Boolean) : undefined
    f.falsch(falle ?? a.tipp, loesen)
  }
}
standMelden(() => ({ ...f.stand(), punkt: punkt.value, zahl: zahl.value, wahl: wahl.value, gelegt: gelegt.value, korb: korb.value, hoehen: hoehen.value, satz: satz.value, muster: muster.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) rede.value = 2
  if (!spielt.value) return
  if (jetzt.value.art === 'satz') { satz.value = jetzt.value.muster; muster.value = true } else loesen()
}
defineExpose({ richtigEinsetzen })
const farbe = (k: number) => `wahlknopf--${'abcd'[k]}`
</script>

<template>
  <div class="st sp">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="t" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild sp__bild" :class="{ 'sp__bild--ziel': jetzt.art === 'zuordnen' && spielt && gewaehlt !== null }" :aria-label="daten.bildText" @click="tippeBild">
      <GraphFeld v-if="'art' in bild && (bild.art === 'graph' || bild.art === 'graphen' || bild.art === 'reihen')" :bild="bild" :setzen="setzbar" @setze="setzePunkt">
        <template #karte="{ i }"><template v-if="jetzt.art === 'zuordnen'"><template v-for="(w, k) in jetzt.karten" :key="k"><button v-if="imFeld(k) === i" type="button" class="sp__karte sp__schild" :disabled="!spielt" :aria-label="`${w} zurücklegen`" @click.stop="tippeZahl(k)">{{ w }}</button></template><span v-if="!korb.includes(i)" class="sp__schild sp__schild--leer" /></template></template>
      </GraphFeld>
      <WegBild v-else-if="'art' in bild" :bild="bild" />
      <SprungStrahl v-else :bild="bild" :ziehbar="spielt && jetzt.art === 'springen'" @zu="springe" />
      <label v-if="jetzt.art === 'regler' && spielt" class="sp__reglerzeile">
        <span>Figur {{ punkt }}</span>
        <input class="sp__regler" type="range" min="1" :max="jetzt.bis" step="1" :value="punkt" :aria-label="`Regler, jetzt Figur ${punkt}`" @input="springe(Number(($event.target as HTMLInputElement).value))" />
      </label>
      <div v-if="zaehler.length" class="sp__zaehler" aria-live="polite"><p v-for="t in zaehler" :key="t.split(':')[0]">{{ t }}</p></div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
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
          <p v-if="a.art === 'term'" class="st-satz">{{ a.vor }}<input class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="z. B. 7n+9" aria-label="Dein Term" :value="zahl" @input="zahl = nurTerm($event); anders()" @keydown.enter.prevent="pruefen" /></p>
          <template v-if="a.art === 'zuordnen' || a.art === 'sorten'">
            <div class="sp__karten sp__karten--vorne" :class="{ 'sp__karten--gross': a.art === 'sorten' }" role="group" aria-label="Karten">
              <template v-for="(w, k) in a.karten" :key="k">
                <button v-if="a.art === 'zuordnen' || imFeld(k) === null" type="button" class="sp__karte" :class="[typeof w === 'string' ? 'sp__karte--text' : 'sp__karte--reihe', { 'sp__karte--fort': imFeld(k) !== null || (zug?.aktiv && zug.teil === k), 'sp__karte--an': gewaehlt === k }]" :disabled="imFeld(k) !== null" @pointerdown="greif($event, k)" @click="getippt(() => tippeZahl(k))"><template v-if="typeof w === 'string'">{{ w }}</template><ReihenKarte v-else-if="a.art === 'sorten'" :typ="w.typ" :r="w.r ? a.b : a.a" :max="a.max" /></button>
              </template>
            </div>
            <div v-if="a.art === 'sorten'" class="sp__felder" :class="{ 'st-wackel': wackeln }">
              <div v-for="(name, q) in FELDER" :key="name" class="sp__feld" :class="{ 'sp__feld--ueber': (zug?.aktiv && zug.ueber === String(q)) || gewaehlt !== null }" :data-ziel="q" @click="tippeFeld(q)">
                <button type="button" class="sp__feldname" :aria-label="`Zu ${name} legen`">{{ name }}</button>
                <div class="sp__liegt"><template v-for="(w, k) in a.karten" :key="k"><button v-if="korb[k] === q" type="button" class="sp__karte sp__karte--reihe" aria-label="Karte zurücklegen" @pointerdown="greif($event, k)" @click.stop="getippt(() => tippeZahl(k))"><ReihenKarte :typ="w.typ" :r="w.r ? a.b : a.a" :max="a.max" /></button></template></div>
              </div>
            </div>
            <Teleport to="body"><span v-if="zug?.aktiv" class="sp__karte sp__hand" :class="a.art === 'sorten' ? 'sp__karte--reihe' : 'sp__karte--text'" :style="{ transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true"><ReihenKarte v-if="a.art === 'sorten'" :typ="a.karten[zug.teil].typ" :r="a.karten[zug.teil].r ? a.b : a.a" :max="a.max" /><template v-else>{{ a.karten[zug.teil] }}</template></span></Teleport>
          </template>
          <template v-if="a.art === 'rechnung' || a.art === 'schritte'">
            <div class="sp__rechnung" :class="{ 'st-wackel': wackeln }">
              <template v-for="(k, p) in plaetze" :key="p">
                <b v-if="a.art === 'schritte'" class="sp__folge">{{ p ? 'dann' : 'zuerst' }}</b>
                <b v-else-if="p" class="sp__zeichen">{{ p === 1 ? '+' : '⋅' }}</b>
                <button type="button" class="sp__luecke" :class="{ 'sp__luecke--da': k !== null, 'sp__luecke--ueber': (zug?.aktiv && zug.ueber === String(p)) || gewaehlt !== null }" :data-ziel="p" :aria-label="k !== null ? `Karte ${a.karten[k]} zurücklegen` : `Leere Lücke ${p + 1}`" @pointerdown="k !== null && greif($event, k)" @click="getippt(() => tippeLuecke(p))">{{ k !== null ? a.karten[k] : '' }}</button>
              </template>
            </div>
            <div class="sp__karten" :class="{ 'sp__karten--vier': a.karten.length === 4 }" role="group" aria-label="Karten">
              <button v-for="(w, k) in a.karten" :key="k" type="button" class="sp__karte" :class="{ 'sp__karte--fort': !lose(k) || (zug?.aktiv && zug.teil === k), 'sp__karte--an': gewaehlt === k }" :disabled="!lose(k)" @pointerdown="greif($event, k)" @click="getippt(() => tippeKarte(k))">{{ w }}</button>
            </div>
            <Teleport to="body"><span v-if="zug?.aktiv" class="sp__karte sp__hand" :style="{ transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true">{{ a.karten[zug.teil] }}</span></Teleport>
          </template>
 <template v-if="a.art === 'koerbe'">
            <div class="sp__karten sp__karten--vorne" :class="{ 'sp__karten--vier': a.zahlen.length === 4 }" role="group" aria-label="Zahlen">
              <button v-for="(w, k) in a.zahlen" :key="k" type="button" class="sp__karte" :class="{ 'sp__karte--fort': (korb[k] ?? null) !== null || (zug?.aktiv && zug.teil === k), 'sp__karte--an': gewaehlt === k }" :disabled="(korb[k] ?? null) !== null" @pointerdown="greif($event, k)" @click="getippt(() => tippeZahl(k))">{{ w }}</button>
            </div>
            <div class="sp__felder" :class="{ 'st-wackel': wackeln }">
              <div v-for="(name, q) in FELDER" :key="name" class="sp__feld" :class="{ 'sp__feld--ueber': (zug?.aktiv && zug.ueber === String(q)) || gewaehlt !== null }" :data-ziel="q" @click="tippeFeld(q)">
                <button type="button" class="sp__feldname" :aria-label="`In das Feld «${name}» legen`">{{ name }}</button>
                <div class="sp__liegt"><template v-for="(w, k) in a.zahlen" :key="k"><button v-if="korb[k] === q" type="button" class="sp__karte" :aria-label="`${w} zurücklegen`" @pointerdown="greif($event, k)" @click.stop="getippt(() => tippeZahl(k))">{{ w }}</button></template></div>
              </div>
            </div>
            <Teleport to="body"><span v-if="zug?.aktiv" class="sp__karte sp__hand" :style="{ transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true">{{ a.zahlen[zug.teil] }}</span></Teleport>
          </template>
          <div v-if="a.art === 'wahl'" class="sp__wahl wahlgruppe" role="radiogroup">
            <button v-for="(t, k) in a.antworten" :key="k" type="button" class="wahlknopf sp__antwort" :class="[farbe(k), { 'wahlknopf--an': wahl === k }]" role="radio" :aria-checked="wahl === k" @click="wahl = k; anders()">{{ t }}</button>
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
.sp__bild { display: flex; flex-direction: column; justify-content: center; gap: 14px; }
.sp__zaehler { display: grid; gap: 2px; }
.sp__zaehler p { margin: 0; min-height: 28px; text-align: center; font-size: 19px; font-weight: 700; color: var(--aufg-frage-text); font-variant-numeric: tabular-nums; }
.sp__rechnung { display: flex; align-items: center; justify-content: center; gap: 10px; }
.sp__zeichen { font-size: 28px; color: var(--aufg-frage-text); }
.sp__luecke, .sp__karte { box-sizing: border-box; width: 84px; height: 60px; padding: 0; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 24px; font-weight: 800; touch-action: none; user-select: none; -webkit-user-select: none; }
.sp__luecke { border-style: dashed; background: var(--aufg-faerbe-leer); cursor: pointer; }
.sp__luecke--da { border-style: solid; background: var(--st-tafel); }
.sp__luecke--ueber { border-color: var(--aufg-gold-1); }
.sp__karten { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; padding-top: 12px; border-top: 1px solid var(--aufg-chip-rand); }
.sp__karte { cursor: grab; }
.sp__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.sp__karte--fort { opacity: 0.25; cursor: default; border-style: dashed; }
.sp__hand { position: fixed; left: 0; top: 0; z-index: 60; display: grid; place-items: center; pointer-events: none; border-color: var(--aufg-gold-1); box-shadow: var(--knopf-kopf-schatten); }
.sp__folge { font-size: 19px; color: var(--aufg-text-leise); }
.sp__karten--vorne { padding-top: 0; border-top: 0; }
.sp__karte--text { width: 116px; height: 52px; font-size: 21px; }
.sp__karte.sp__karte--reihe.sp__karte--reihe { display: grid; place-items: center; width: 124px; height: 96px; padding: 4px 6px; font-size: 18px; }
.sp__schild { width: 104px; height: 40px; font-size: 19px; border-radius: 9px; cursor: pointer; }
.sp__schild--leer { box-sizing: border-box; border: 2px dashed var(--aufg-gold-rand); background: var(--aufg-faerbe-leer); }
.sp__bild--ziel :deep(.gf-vier__feld) { border-color: var(--aufg-gold-1); cursor: pointer; }
.sp__felder { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.sp__feld { min-height: 176px; padding: 10px; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; background: var(--aufg-faerbe-leer); }
.sp__feld--ueber { border-color: var(--aufg-gold-1); cursor: pointer; }
.sp__feldname { display: block; width: 100%; padding: 0 0 10px; border: 0; background: none; color: var(--aufg-gold-text); font: inherit; font-size: 19px; font-weight: 700; cursor: inherit; }
.sp__liegt { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.sp__liegt .sp__karte { width: 72px; height: 52px; font-size: 21px; }
.sp__reglerzeile { display: flex; align-items: center; gap: 14px; width: 100%; max-width: 560px; margin: 0 auto; font-size: 20px; font-weight: 700; color: var(--aufg-frage-text); }
.sp__reglerzeile span { width: 84px; white-space: nowrap; }
.sp__regler { flex: 1 1 0; width: 0; min-width: 0; height: 40px; accent-color: var(--aufg-gold-1); cursor: pointer; touch-action: pan-y; }
.sp__wahl { display: grid; gap: 12px; }
.sp__antwort { min-height: 52px; padding: 10px 16px; font: inherit; font-size: 19px; line-height: 1.3; text-align: left; }
@media (max-width: 760px) {
  .sp__bild { position: sticky; top: 6px; z-index: 2; padding: 8px 6px; background: linear-gradient(var(--aufg-zweit-flaeche), var(--aufg-zweit-flaeche)), var(--st-tafel); }
  .sp__zaehler p { font-size: 16px; min-height: 24px; }
  .sp__rechnung { gap: 6px; }
  .sp__luecke, .sp__karte { width: 60px; height: 54px; font-size: 20px; }
  .sp__karten--vier { width: 134px; margin: 0 auto; }
  .sp__karte--text { width: 100px; height: 48px; font-size: 18px; }
  .sp__karte.sp__karte--reihe.sp__karte--reihe { width: 104px; height: 82px; padding: 3px; }
  .sp__schild { width: 78px; height: 32px; font-size: 15px; }
  .sp__folge { font-size: 16px; }
  .sp__feld { min-height: 150px; padding: 8px 4px; }
  .sp__feldname { font-size: 17px; }
  .sp__liegt { gap: 6px; }
  .sp__liegt .sp__karte { width: 56px; height: 46px; font-size: 18px; }
  .sp__reglerzeile { font-size: 17px; gap: 8px; }
  .sp__reglerzeile span { width: 70px; }
  .sp__antwort { font-size: 17px; }
}
</style>

<script setup lang="ts">
/* Bilder zu «Terme mit mehreren Buchstaben» (2. Sek): Murmeln und Säcke, eine geschriebene Rechnung, eine Rechnung zum Klammern setzen, Plätze für Rechenschritte.
   Gemeinsam für Theorie, Plakat und Stationen. */
import { computed } from 'vue'
import { VORRAT, type TermBilder } from '../../api/lernenSek2L3'
import KorbAnsicht from './KorbAnsicht.vue'
import MauerAnsicht from './MauerAnsicht.vue'
import GeldSchilder from './GeldSchilder.vue'
import MurmelSack from './MurmelSack.vue'
import PackungAnsicht from './PackungAnsicht.vue'
import StabReihe from './StabReihe.vue'

const props = defineProps<{
  bild: TermBilder
  /** Plakat: ohne Bewegung */
  still?: boolean
  aktiv?: boolean
  /** Säcke füllen: So viele Murmeln liegen schon in jedem Sack */
  drin?: number
  /** Über diesem Ziel ist der Finger gerade */
  ueber?: string | null
  /** Rechnung: Zeilen zum Antippen, gewählte Zeile */
  tippbar?: boolean
  gewaehlt?: number | null
  /** Klammern setzen: gewählte Zeichen */
  klammern?: number[]
  /** Plätze: was dort liegt */
  gelegt?: (string | undefined)[]
  /** Korb: Nummern der Waren, die das Kind schon hineingelegt hat (ohne: nur ansehen) */
  raus?: number[]
  /** Korb: eingestellte Preise und Betrag dazu */
  preise?: [number, number]
  betrag?: string
  /** Stäbe schieben: Reihenfolge, angetippter Stab */
  reihe?: number[]
  /** Felder: Karten in jedem Feld als [Nummer, Text] */
  inFeld?: [number, string][][]
  /** Mauer: was das Kind schreibt, falsche Steine */
  steine?: Record<string, string>
  falscheSteine?: string[]
  /** Packungen: Nummern der offenen */
  offen?: number[]
  /** Zeichen einstellen: was das Kind gewählt hat */
  dreh?: Record<number, string>
}>()
const emit = defineEmits<{ greif: [e: PointerEvent, i: number]; tippe: [i: number]; weg: [sorte: number]; preis: [sorte: number, d: number]; stein: [platz: string, text: string]; enter: [] }>()
const saecke = computed(() => (props.bild.art === 'murmeln' ? props.bild.teile.reduce((n, t) => n + (t.art === 'sack' ? t.anzahl : 0), 0) : 0))
const an = computed(() => props.klammern ?? (props.bild.art === 'klammern' ? props.bild.klammern : undefined) ?? [])
const auf = (i: number) => an.value.includes(i + 1) && !an.value.includes(i - 1)
const zu = (i: number) => an.value.includes(i - 1) && !an.value.includes(i + 1)
const innen = (t: { innen?: [number, number] }): [number, number] | undefined => (props.drin === undefined ? t.innen : [props.drin, 0])
</script>

<template>
  <div class="tb" role="group">
    <KorbAnsicht v-if="bild.art === 'korb'" :bild="bild" :still="still" :raus="raus" :ueber="ueber" :preise="preise" :betrag="betrag" @greif="(e, i) => emit('greif', e, i)" @tippe="(i) => emit('tippe', i)" @weg="(i) => emit('weg', i)" @preis="(i, d) => emit('preis', i, d)" />
    <KorbAnsicht v-else-if="bild.art === 'saetze'" :bild="{ art: 'korb', waren: bild.waren, korb: [0, 0] }" nur-schilder still />
    <p v-else-if="bild.art === 'mauer' || bild.art === 'packungen' ? bild.term : bild.art === 'paare' ? false : bild.art !== 'klammern' || bild.wert" class="tb__kopf"><b v-if="bild.art !== 'klammern' && bild.art !== 'paare'" class="tb__term">{{ bild.term ?? '?' }}</b><span v-if="bild.wert" class="tb__wert">{{ bild.wert }}</span></p>

    <StabReihe v-if="bild.art === 'staebe'" :bild="bild" :still="still" :reihe="reihe" :gewaehlt="gewaehlt" :ueber="ueber" @greif="(e, i) => emit('greif', e, i)" @tippe="(i) => emit('tippe', i)" />
    <PackungAnsicht v-else-if="bild.art === 'packungen'" :bild="bild" :still="still" :offen="offen" @tippe="(i) => emit('tippe', i)" />
    <template v-else-if="bild.art === 'dreher'">
      <GeldSchilder v-if="bild.geld" :schilder="bild.geld" />
      <p class="tb__dreher">
        <span v-for="(t, i) in bild.teile" :key="i"><template v-if="i"><button v-if="dreh" type="button" class="tb__op" :class="{ 'tb__op--leer': !dreh[i - 1] }" :disabled="!aktiv" :aria-label="`Zeichen vor ${t}: ${dreh[i - 1] ?? 'noch leer'}`" @click="emit('tippe', i - 1)">{{ dreh[i - 1] ?? '?' }}</button><b v-else class="tb__vz">{{ bild.zeichen?.[i - 1] ?? '?' }}</b></template>{{ t }}</span>
      </p>
    </template>
    <MauerAnsicht v-else-if="bild.art === 'mauer'" :bild="bild" :steine="steine" :falsch="falscheSteine" @stein="(p, t) => emit('stein', p, t)" @enter="emit('enter')" />
    <div v-else-if="bild.art === 'felder'" class="tb__felder" :style="{ '--felder': bild.felder.length }">
      <div v-for="(n, q) in bild.felder" :key="n" class="tb__feld" :class="{ 'tb__feld--ueber': ueber === String(q) }" :data-ziel="q" @click="emit('tippe', q)">
        <p>{{ n }}</p>
        <div>
          <template v-if="inFeld"><button v-for="[k, t] in inFeld[q]" :key="k" type="button" class="tb__teil" :aria-label="`${t} zurücklegen`" @pointerdown="emit('greif', $event, k)" @click.stop="emit('weg', k)">{{ t }}</button></template>
          <template v-else><span v-for="(t, k) in bild.gelegt?.[q]" :key="k" class="tb__teil">{{ t }}</span></template>
        </div>
      </div>
    </div>

    <template v-else-if="bild.art === 'murmeln'">
      <div class="tb__breit"><div class="tb__murmeln" :style="{ '--saecke': saecke }" :data-ziel="drin === undefined ? undefined : 'sack'">
        <template v-for="(t, k) in bild.teile" :key="k">
          <span v-if="k" class="tb__zeichen">{{ t.art === 'lose' && t.weg ? '−' : '+' }}</span>
          <span v-if="t.art === 'lose'" class="tb__gruppe">
            <span class="tb__lose" :class="{ 'tb__lose--weg': t.weg }"><i v-for="i in t.zahl" :key="i" /></span>
            <b>{{ t.zahl }}</b>
          </span>
          <template v-else>
            <span v-for="i in t.anzahl" :key="i" class="tb__gruppe tb__sack" :class="{ 'tb__sack--ueber': ueber === 'sack' }">
              <button v-if="drin !== undefined" type="button" class="tb__knopf" :aria-label="`Murmeln im Sack: ${drin}. Antippen nimmt eine heraus.`" :disabled="!drin" @click="emit('weg', 0)"><MurmelSack :innen="innen(t)" /></button>
              <MurmelSack v-else :innen="innen(t)" :still="still" />
              <b>{{ t.text }}</b>
            </span>
          </template>
        </template>
      </div></div>
      <div v-if="drin !== undefined" class="tb__vorrat" role="group" aria-label="Vorrat an Murmeln">
        <button v-for="i in VORRAT" :key="i" type="button" class="tb__murmel" :class="{ 'tb__murmel--fort': i > VORRAT - drin }" :disabled="i > VORRAT - drin" :data-ziel="`m${i}`" aria-label="Eine Murmel in den Sack legen" @pointerdown="emit('greif', $event, i)" @click="emit('tippe', i)"><i /></button>
      </div>
    </template>

    <div v-else-if="bild.art === 'zeilen'" class="tb__zeilen" :class="{ 'tb__zeilen--kurz': !bild.zeilen.length || bild.zeilen.length === 2 }">
      <template v-for="(z, i) in bild.zeilen" :key="`${i}${z}`">
        <button v-if="tippbar" type="button" class="tb__zeile tb__zeile--tippbar" :class="{ 'tb__zeile--an': gewaehlt === i }" :aria-pressed="gewaehlt === i" @click="emit('tippe', i)">{{ z }}</button>
        <p v-else class="tb__zeile" :class="{ 'tb__zeile--falsch': bild.falsch === i }">{{ z }}<span v-if="bild.falsch === i" aria-label="falsch"> ✗</span></p>
      </template>
    </div>

    <template v-else-if="bild.art === 'klammern'">
      <div class="tb__rechnung">
        <template v-for="(s, i) in bild.stuecke" :key="i">
          <button v-if="i % 2" type="button" class="tb__op" :class="{ 'tb__op--an': an.includes(i) }" :disabled="!aktiv" :data-ziel="i" :aria-pressed="an.includes(i)" :aria-label="`Klammer um das Zeichen ${s}`" @pointerdown="emit('greif', $event, i)" @click="emit('tippe', i)">{{ s }}</button>
          <span v-else class="tb__zahl" :data-ziel="i" @pointerdown="emit('greif', $event, i)"><i :class="{ da: auf(i) }">(</i><b>{{ s }}</b><i :class="{ da: zu(i) }">)</i></span>
        </template>
      </div>
      <p class="tb__ziel">= {{ bild.ziel }}</p>
    </template>

    <ol v-else-if="bild.art === 'ablauf' || bild.art === 'saetze' || bild.art === 'paare'" class="tb__plaetze" :class="{ 'tb__plaetze--saetze': bild.art === 'saetze', 'tb__plaetze--paare': bild.art === 'paare' }">
      <li v-for="(s, i) in bild.schritte" :key="i" :data-ziel="i" @click="emit('tippe', i)">
        <span v-if="bild.art !== 'ablauf'" class="tb__satz">{{ s }}</span>
        <span v-else class="tb__nr">{{ i + 1 }}</span>
        <button v-if="gelegt" type="button" class="tb__platz" :class="{ 'tb__platz--leer': !gelegt[i], 'tb__platz--ueber': ueber === String(i) }" :aria-label="gelegt[i] ? `${gelegt[i]} zurücklegen` : `Platz ${i + 1}`" @pointerdown="emit('greif', $event, i)">{{ gelegt[i] ?? '' }}</button>
        <span v-else-if="bild.art !== 'ablauf'" class="tb__platz" :class="{ 'tb__platz--leer': !bild.terme }">{{ bild.terme?.[i] }}</span>
        <span v-else class="tb__platz" :class="{ 'tb__platz--leer': !s }">{{ s }}</span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.tb { display: grid; gap: 16px; width: 100%; color: var(--aufg-frage-text); font-variant-numeric: tabular-nums; }
.tb p { margin: 0; }
.tb__kopf { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px 18px; }
.tb__term { font-size: 30px; line-height: 40px; font-weight: 800; }
.tb__wert { padding: 0 14px; border: 2px solid var(--aufg-gold-rand); border-radius: 18px; font-size: 20px; line-height: 32px; font-weight: 800; color: var(--aufg-gold-text); }
/* Murmeln: einzelne und im Sack gleich gross */
.tb__breit { container-type: inline-size; }
.tb__murmeln { --sack: min(var(--sack-max, 116px), calc((100cqw - var(--rand, 140px)) / var(--saecke) - 8px)); display: flex; justify-content: center; align-items: flex-end; gap: 8px; }
.tb__gruppe { display: grid; justify-items: center; gap: 6px; }
.tb__gruppe > b { font-size: var(--sack-schrift, 21px); line-height: 28px; font-weight: 800; color: var(--aufg-gold-text); white-space: nowrap; }
.tb__sack { width: var(--sack); border-radius: 12px; }
.tb__sack--ueber { outline: 2px dashed var(--aufg-gold-1); outline-offset: 2px; }
.tb__knopf { display: block; width: 100%; padding: 0; border: 0; background: none; cursor: pointer; }
.tb__knopf:disabled { cursor: default; }
.tb__zeichen { align-self: flex-end; width: 24px; font-size: 26px; line-height: 28px; font-weight: 800; text-align: center; }
.tb__lose { --m: calc(var(--sack) * 0.17); display: flex; flex-wrap: wrap-reverse; justify-content: center; gap: calc(var(--m) * 0.14); width: calc(var(--m) * 3.3); }
.tb__lose i { width: var(--m); height: var(--m); box-sizing: border-box; border: 1.5px solid var(--aufg-gold-rand); border-radius: 50%; background: var(--aufg-antwort-e-1); }
.tb__lose--weg i { box-sizing: border-box; border: 2px dashed var(--aufg-falsch); background: none; }
.tb__vorrat { display: grid; grid-template-columns: repeat(12, minmax(0, 34px)); justify-content: center; }
.tb__murmel { display: grid; place-items: center; height: 44px; padding: 0; border: 0; background: none; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.tb__murmel i { width: 78%; aspect-ratio: 1; border-radius: 50%; background: var(--aufg-antwort-a-1); }
.tb__murmel--fort { cursor: default; }
.tb__murmel--fort i { opacity: 0.15; }
/* Geschriebene Rechnung */
.tb__zeilen { display: grid; align-content: start; justify-content: center; gap: 6px; min-height: 204px; }
.tb__zeilen--kurz { min-height: 96px; }
.tb__zeile { box-sizing: border-box; min-height: 44px; padding: 0 16px; border: 2px solid transparent; border-radius: 10px; font: inherit; font-size: 25px; line-height: 40px; font-weight: 700; text-align: left; white-space: nowrap; color: inherit; background: none; }
.tb__zeile--tippbar { border-color: var(--aufg-gold-rand); background: var(--st-tafel); cursor: pointer; }
.tb__zeile--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.tb__zeile--falsch { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); }
/* Klammern setzen: Der Platz für jede Klammer ist immer da, nichts springt */
.tb__rechnung { display: flex; justify-content: center; align-items: center; touch-action: none; user-select: none; -webkit-user-select: none; }
.tb__zahl { display: flex; align-items: center; font-size: 34px; font-weight: 800; line-height: 56px; cursor: grab; }
.tb__zahl i { width: 17px; font-style: normal; text-align: center; color: var(--aufg-gold-1); opacity: 0; }
.tb__zahl i.da { opacity: 1; }
.tb__op { width: 46px; height: 46px; margin: 0 4px; padding: 0; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); color: inherit; font: inherit; font-size: 28px; line-height: 1; font-weight: 800; cursor: pointer; }
.tb__op:disabled { border-color: transparent; background: none; cursor: default; }
.tb__op--an:not(:disabled) { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.tb__ziel { text-align: center; font-size: 32px; font-weight: 800; color: var(--aufg-gold-text); }
/* Felder für die Teile eines Terms */
.tb__felder { display: grid; grid-template-columns: repeat(var(--felder), minmax(0, 1fr)); gap: 12px; }
.tb__feld { box-sizing: border-box; min-height: 132px; padding: 8px; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; background: var(--aufg-faerbe-leer); }
.tb__feld--ueber { border-color: var(--aufg-gold-1); }
.tb__feld > p { margin-bottom: 8px; font-size: 18px; font-weight: 800; text-align: center; color: var(--aufg-gold-text); }
.tb__feld > div { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.tb__teil { box-sizing: border-box; min-width: 62px; height: 44px; padding: 0 10px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: inherit; font: inherit; font-size: 21px; line-height: 40px; font-weight: 800; text-align: center; touch-action: none; user-select: none; -webkit-user-select: none; }
button.tb__teil { cursor: grab; }
.tb__dreher { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px 0; font-size: 30px; font-weight: 800; }
.tb__dreher > span { display: flex; align-items: center; }
.tb__dreher .tb__op { margin: 0 5px; }
.tb__vz { width: 54px; text-align: center; color: var(--aufg-gold-text); }
.tb__op--leer { border-style: dashed; background: var(--aufg-faerbe-leer); color: var(--aufg-gold-text); }
/* Plätze für die Schritte */
.tb__plaetze { display: grid; gap: 8px; width: min(100%, 360px); margin: 0 auto; padding: 0; list-style: none; }
.tb__plaetze li { display: grid; grid-template-columns: 36px 1fr; align-items: center; gap: 10px; }
.tb__nr { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: var(--aufg-gold-hinter); color: var(--aufg-gold-text); font-size: 19px; font-weight: 800; }
.tb__platz { box-sizing: border-box; display: grid; place-items: center; width: 100%; height: 48px; padding: 0 10px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: inherit; font: inherit; font-size: 20px; font-weight: 800; touch-action: none; user-select: none; -webkit-user-select: none; }
button.tb__platz { cursor: grab; }
.tb__plaetze--saetze { width: min(100%, 640px); }
.tb__plaetze--saetze li { grid-template-columns: 1fr 150px; gap: 14px; }
.tb__satz { font-size: 18px; line-height: 23px; font-weight: 700; }
.tb__plaetze--paare { width: min(100%, 440px); }
.tb__plaetze--paare li { grid-template-columns: 1fr 160px; }
.tb__plaetze--paare .tb__satz { font-size: 22px; font-weight: 800; }
.tb__platz--leer { border-style: dashed; background: var(--aufg-faerbe-leer); cursor: pointer; }
.tb__platz--ueber { border-color: var(--aufg-gold-1); }
@media (max-width: 760px) {
  .tb { gap: 10px; }
  .tb__term { font-size: 25px; line-height: 32px; }
  .tb__wert { font-size: 18px; line-height: 28px; }
  .tb__murmeln { --sack: min(74px, calc((100cqw - 86px) / var(--saecke) - 5px)); gap: 5px; }
  .tb__gruppe > b { font-size: 17px; line-height: 22px; }
  .tb__zeichen { width: 16px; font-size: 21px; line-height: 22px; }
  .tb__zeilen { gap: 4px; min-height: 164px; }
  .tb__zeilen--kurz { min-height: 80px; }
  .tb__zeile { min-height: 38px; padding: 0 12px; font-size: 21px; line-height: 34px; }
  .tb__zahl { font-size: 27px; line-height: 46px; }
  .tb__zahl i { width: 10px; }
  .tb__op { width: 40px; height: 44px; margin: 0; font-size: 24px; }
  .tb__ziel { font-size: 26px; }
  .tb__felder { gap: 6px; }
  .tb__feld { min-height: 112px; padding: 6px 4px; }
  .tb__feld > p { margin-bottom: 4px; font-size: 15px; }
  .tb__feld > div { gap: 5px; }
  .tb__teil { min-width: 48px; height: 40px; padding: 0 6px; font-size: 17px; line-height: 36px; }
  .tb__plaetze { gap: 6px; }
  .tb__platz { height: 42px; font-size: 18px; }
  .tb__dreher { font-size: 25px; }
  .tb__vz { width: 36px; }
  .tb__plaetze--paare li { grid-template-columns: 1fr 104px; gap: 8px; }
  .tb__plaetze--paare .tb__satz { font-size: 17px; }
  .tb__plaetze--saetze li { grid-template-columns: 1fr 112px; gap: 8px; }
  .tb__plaetze--saetze .tb__platz { padding: 0 4px; font-size: 16px; }
  .tb__satz { font-size: 15px; line-height: 19px; }
}
</style>

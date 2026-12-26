<script setup lang="ts">
/* Spiel-Aufgaben der Sprachfächer: Karten in Körbe legen, eine Form eintippen, Wörter im Satz anmalen.
   Der Baustein zeichnet und meldet jede Änderung mit «aendern». Geprüft wird auf der Aufgabenseite (Regeln in spracheSpiel.ts). */
import { computed, ref } from 'vue'
import { FALLFRAGE, FALLNAMEN, WORTFARBEN, umstellungen, wortBuchstabe, type SpielMarke, type SpracheSpiel } from '../../api'
import Bauplan from './Bauplan.vue'
import { handStil, useZiehen } from './ziehen'

const props = defineProps<{ spiel: SpracheSpiel; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean; /** Nur ansehen (Bild in der Erklärung): ohne Farbwahl */ bild?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()
const s = computed(() => props.spiel)
const marke = (i: number) => (props.marken[i] ? `sp-${props.marken[i]}` : '')
const setze = (i: number, wert: string) => { if (!props.gesperrt) emit('aendern', props.ein.map((x, k) => (k === i ? wert : x))) }
const karten = computed(() => (s.value.art === 'sKoerbe' || s.value.art === 'sPlan' ? s.value.karten : []))

/* ---------- Karten: ziehen oder antippen ---------- */
const gewaehlt = ref<number | null>(null)
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => !props.gesperrt, fallen: (k, ziel) => (ziel === null ? weg(k) : lege(k, ziel)) })
const liegt = (k: number) => props.ein[k] !== ''
function lege(k: number, ziel: string) {
  gewaehlt.value = null
  /* Bauplan: Auf jedem Feld liegt nur eine Karte. Die alte kommt auf das frühere Feld der neuen oder zurück */
  if (s.value.art === 'sPlan') { if (!props.gesperrt) emit('aendern', props.ein.map((x, i) => (i === k ? ziel : x === ziel ? props.ein[k] : x))) } else setze(k, ziel)
}
function weg(k: number) { gewaehlt.value = null; if (liegt(k)) setze(k, '') }
function tippKarte(k: number) {
  if (props.gesperrt) return
  /* Ist eine andere Karte gewählt, kommt sie in diesen Korb (sonst nähme ein Tipp in den vollen Korb eine Karte heraus) */
  if (liegt(k) && gewaehlt.value !== null) lege(gewaehlt.value, props.ein[k])
  else if (liegt(k)) weg(k)
  else gewaehlt.value = gewaehlt.value === k ? null : k
}
function tippKorb(j: number) { if (!props.gesperrt && gewaehlt.value !== null) lege(gewaehlt.value, String(j)) }
/** Bauplan: die Karte auf diesem Feld. Das erste Wort im Satz ist gross */
/** Die Treppe zeigt die oberste Stufe zuerst */
const absteigend = (n: number) => Array.from({ length: n }, (_, k) => n - 1 - k)
const planKarte = (f: number) => props.ein.indexOf(String(f))
const gross = (t: string, f: number) => (f ? t : `${t[0].toUpperCase()}${t.slice(1)}`)
const farbe = (j: number) => (s.value.art === 'sKoerbe' && s.value.farbig ? `sp-art--${j}` : s.value.art === 'sKoerbe' && s.value.farbeAb ? `sp-art--${s.value.farbeAb + j}` : '')

/** Striche und Kommas: Jeder Satz steht auf einer eigenen Zeile */
/** Mia hat Kommas gesetzt, und es fehlt keines: Das Kind nimmt nur eines weg */
const nurWeg = computed(() => { const x = s.value; return x.art === 'sStriche' && !!x.komma?.vorgabe && x.richtig.every((k) => x.komma!.vorgabe!.includes(k)) })
const strichZeilen = computed(() => { const x = s.value; if (x.art !== 'sStriche') return []; const ab = [0, ...(x.neu ?? [])]; return ab.map((von, k) => x.woerter.map((w, i) => ({ w, i })).slice(von, ab[k + 1])) })

/* ---------- Eintippen ---------- */
const zeilen = computed(() => (s.value.art === 'sForm' ? s.value.reihe.map((t) => t.split('□')) : []))
/** Lange Wörter dürfen auf schmalen Karten getrennt werden */
const trennbar = (t: string) => (t.length > 10 ? t.replace(/(RISCH|SCHAFT|HAFT)$/, '\u00AD$1') : t)
/** Das gemeinte Nomen in der ersten Zeile unterstreichen */
const unterteilt = (t: string, i: number) => { const u = s.value.art === 'sForm' && i === 0 ? s.value.unter : undefined; return u && t.includes(u) ? [t.slice(0, t.indexOf(u)), u, t.slice(t.indexOf(u) + u.length)] : [t] }
const sFormAnfang = (x: SpracheSpiel) => (x.art === 'sForm' ? x.anfang ?? '' : '')
/** Der erste Buchstabe steht fest vor dem Feld, gespeichert wird das ganze Wort */
const anfang = computed(() => (sFormAnfang(s.value)))
const tippe = (t: string) => setze(0, t.trim() ? anfang.value + t : '')
/** Wortfamilie: die wievielte Lücke ist dieses Feld? */
const lueckeNr = (i: number) => (s.value.art === 'sFamilie' ? s.value.felder.slice(0, i).filter((f) => f.richtig).length : 0)
/** Fälle: der alte Satz mit dem unterstrichenen Satzteil */
const alterSatz = computed(() => { const x = s.value; if (x.art !== 'sFall' || !x.oben || !x.unter) return null; const i = x.oben.indexOf(x.unter); return [x.oben.slice(0, i), x.unter, x.oben.slice(i + x.unter.length)] })
/** Endungen: der Satz in Wörtern, «ein□» bekommt ein kleines Feld direkt am Wort. nr: die wievielte Lücke, sonst -1 */
const endungWorte = computed(() => {
  if (s.value.art !== 'sFall' || !s.value.endung) return []
  let n = 0
  return s.value.satz.split(' ').map((w) => { const [vor, nach] = w.split('□'); return { vor, nach: nach ?? '', nr: nach === undefined ? -1 : n++ } })
})
const lang = (z: string[]) => z.join('').length > (s.value.art === 'sForm' && s.value.unter ? 12 : 18)

/* ---------- Satz: Wörter antippen oder darüberwischen ---------- */
const satz = computed(() => (s.value.art === 'sSatz' ? s.value : null))
/** Lange Namen («Präpositionalobjekt») trennt das Handy vor «objekt» */
const farbName = (a: number) => WORTFARBEN[a].replace(/(?<=.)objekt$/, '\u00adobjekt')
const gewaehlteFarbe = ref(0)
const farbe1 = computed(() => (satz.value?.farben.includes(gewaehlteFarbe.value) ? gewaehlteFarbe.value : satz.value?.farben[0] ?? 0))
const pinsel = computed(() => String(farbe1.value))
/** Darf man dieses Wort anmalen? Bei Mia nur die angemalten, schon fertige Wörter nie */
const malbar = (i: number) => !!satz.value && !props.gesperrt && !satz.value.fest?.[i] && !(satz.value.gross && i === 0) && (!satz.value.nur || satz.value.nur.includes(i)) && (!satz.value.mia || satz.value.mia[i] !== '') && !(satz.value.bausteine && satz.value.richtig[i] === '')
const wortFarbe = (i: number) => { const x = satz.value!; return x.einzeln ? (props.gesperrt && props.ein[i] && props.marken[i] ? x.richtig[i] : x.mia![i]) : props.ein[i] }
const ersterTeil = computed(() => satz.value?.bogen?.[0] ?? satz.value?.richtig.indexOf('1') ?? -1), letzterTeil = computed(() => satz.value?.bogen?.[1] ?? satz.value?.richtig.lastIndexOf('1') ?? -1)
const mitKlammer = computed(() => !!satz.value && !!(satz.value.klammer || satz.value.bogen))
/** Gross oder klein: Das gewählte Wort zeigt den grossen Anfangsbuchstaben */
const wortText = (w: string, i: number) => (satz.value!.gross && props.ein[i] && !satz.value!.fest?.[i] ? gross(w, 0) : w)
/* Beim Wischen gilt für alle Wörter, was beim ersten geschah: anmalen oder wegnehmen */
let strich: { zeiger: number; wert: string; schon: Set<number> } | null = null
function neuerWert(i: number) { const x = satz.value!; return x.einzeln ? (props.ein[i] ? '' : x.richtig[i]) : !x.mia && props.ein[i] === pinsel.value ? '' : pinsel.value }
function male(i: number, wert: string) {
  if (!malbar(i) || props.ein[i] === wert) return
  /* Mias Fehler: Es ist immer nur ein Wort gewählt */
  if (satz.value!.einzeln) emit('aendern', props.ein.map((_, k) => (k === i ? wert : '')))
  else setze(i, wert)
}
function strichAn(e: PointerEvent, i: number) {
  if (strich || !malbar(i) || (e.pointerType === 'mouse' && e.button !== 0)) return
  strich = { zeiger: e.pointerId, wert: neuerWert(i), schon: new Set([i]) }
  male(i, strich.wert)
}
function strichWeiter(e: PointerEvent) {
  if (!strich || e.pointerId !== strich.zeiger || satz.value?.einzeln) return
  const t = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-wort]')?.dataset.wort, i = Number(t)
  if (t === undefined || strich.schon.has(i)) return
  strich.schon.add(i); male(i, strich.wert)
}
function strichEnde(e: PointerEvent) { if (strich?.zeiger === e.pointerId) strich = null }
/** Tastatur: Ein Klick ohne Maus oder Finger hat detail 0 */
function tasteWort(e: MouseEvent, i: number) { if (e.detail === 0 && malbar(i)) male(i, neuerWert(i)) }
</script>

<template>
  <div class="sp" :class="{ 'sp--bild': bild }" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <template v-if="s.art === 'sKoerbe'">
      <p v-if="s.satz" class="sp-lauf"><template v-for="(w, i) in s.satz" :key="i"><b v-if="w.an" class="sp-markiert" :class="{ 'sp-markiert--pa': s.farbe === 5 }"><sup v-if="w.nr">{{ w.nr }}</sup>{{ w.t.replace(/[.,!?]+$/, '') }}</b><span v-if="w.an">{{ /[.,!?]*$/.exec(w.t)![0] }}</span><span v-if="!w.an">{{ w.t }}</span>{{ ' ' }}</template></p>
      <p v-if="!gesperrt" class="sp-klein">Ziehe jede Karte in einen Korb. Oder tippe zuerst die Karte an und dann den Korb.</p>
      <div class="sp-karten" :class="{ 'sp-karten--lang': karten.some((k) => k.length > 10) }">
        <button v-for="(k, i) in karten" :key="i" type="button" class="sp-karte" :class="{ 'sp-weg': liegt(i), 'sp-karte--an': gewaehlt === i }" :disabled="gesperrt || liegt(i)" :aria-pressed="gewaehlt === i" @pointerdown="greif($event, i)" @click="getippt(() => tippKarte(i))">{{ trennbar(k) }}</button>
      </div>
      <div class="sp-koerbe" :class="[`sp-koerbe--${s.koerbe.length}`, { 'sp-koerbe--lang': s.koerbe.length === 3 && s.karten.some((k) => /[^\s]{12}/.test(k)) }]">
        <div v-for="(name, j) in s.koerbe" :key="j" class="sp-korb" :class="[farbe(j), { 'sp-korb--bereit': gewaehlt !== null || zug?.aktiv, 'sp-korb--ueber': zug?.aktiv && zug.ueber === String(j) }]" :data-ziel="j" @click="tippKorb(j)">
          <button type="button" class="sp-korbname" :disabled="gesperrt || gewaehlt === null" @click.stop="tippKorb(j)">{{ name.replace(/(?<=.)(pronomen|objekt)$/, '\u00AD$1') }}<small v-if="s.hilfe">{{ s.hilfe[j] }}</small></button>
          <template v-for="(k, i) in karten" :key="i">
            <button v-if="ein[i] === String(j)" type="button" class="sp-karte sp-karte--drin" :class="marke(i)" :disabled="gesperrt" @pointerdown="greif($event, i)" @click.stop="getippt(() => tippKarte(i))">{{ trennbar(k) }}</button>
          </template>
        </div>
      </div>
    </template>

    <template v-else-if="s.art === 'sPlan'">
      <p v-if="!gesperrt" class="sp-klein">{{ s.treppe ? 'Ziehe die Karten auf die Treppe. Oder tippe zuerst die Karte an und dann die Stufe. Stufe 1 ist unten.' : s.tabelle ? 'Ziehe die Karten in die Zeilen. Oder tippe zuerst die Karte an und dann die Zeile.' : s.satz ? 'Ziehe die Karten in die Lücken. Oder tippe zuerst die Karte an und dann die Lücke.' : `Ziehe die Karten auf die ${s.da ? 'freien ' : ''}Felder. Oder tippe zuerst die Karte an und dann das Feld.` }}</p>
      <div class="sp-karten sp-karten--plan" :class="{ 'sp-karten--vier': s.da || s.satz || s.tabelle || s.bau || s.treppe }">
        <button v-for="(k, i) in karten" :key="i" type="button" class="sp-karte" :class="{ 'sp-weg': liegt(i), 'sp-karte--an': gewaehlt === i }" :disabled="gesperrt || liegt(i)" :aria-pressed="gewaehlt === i" @pointerdown="greif($event, i)" @click="getippt(() => tippKarte(i))">{{ k }}</button>
      </div>
      <p v-if="s.satz" class="sp-form sp-form--lang">
        <template v-for="(t, i) in s.satz.split('□')" :key="i">
          <span v-if="i" class="sp-luecketeil"><span class="sp-einsatz" :class="{ 'sp-korb--bereit': gewaehlt !== null || zug?.aktiv, 'sp-korb--ueber': zug?.aktiv && zug.ueber === String(i - 1) }" :data-ziel="i - 1" @click="tippKorb(i - 1)">
            <button v-if="planKarte(i - 1) >= 0" type="button" class="sp-karte sp-karte--drin" :class="marke(planKarte(i - 1))" :disabled="gesperrt" @pointerdown="greif($event, planKarte(i - 1))" @click.stop="getippt(() => tippKarte(planKarte(i - 1)))">{{ gross(karten[planKarte(i - 1)], s.satz.startsWith('□') ? i - 1 : 1) }}</button>
            <button v-else type="button" class="sp-leer" :disabled="gesperrt || gewaehlt === null" :aria-label="`Lücke ${i}`" @click.stop="tippKorb(i - 1)" />
          </span>{{ /^[.,?!]*/.exec(t)![0] }}</span><span>{{ i ? t.replace(/^[.,?!]+/, '') : t }}</span>
        </template>
      </p>
      <div v-else-if="s.tabelle" class="sp-tabelle">
        <div v-for="(a, f) in s.plan" :key="f" class="sp-tabzeile" :class="`sp-art--${a}`" :data-ziel="f" @click="tippKorb(f)">
          <span class="sp-tabname">{{ FALLNAMEN[f] }}<small>{{ FALLFRAGE[f] }}?</small></span>
          <span class="sp-einsatz" :class="{ 'sp-korb--bereit': gewaehlt !== null || zug?.aktiv, 'sp-korb--ueber': zug?.aktiv && zug.ueber === String(f) }">
            <button v-if="planKarte(f) >= 0" type="button" class="sp-karte sp-karte--drin" :class="marke(planKarte(f))" :disabled="gesperrt" @pointerdown="greif($event, planKarte(f))" @click.stop="getippt(() => tippKarte(planKarte(f)))">{{ karten[planKarte(f)] }}</button>
            <button v-else type="button" class="sp-leer" :disabled="gesperrt || gewaehlt === null" :aria-label="`Zeile ${FALLNAMEN[f]}`" @click.stop="tippKorb(f)" />
          </span>
        </div>
      </div>
      <div v-else-if="s.art === 'sPlan' && s.treppe" class="sp-treppe">
        <div v-for="f in absteigend(s.plan.length)" :key="f" class="sp-korb sp-stufe" :class="{ 'sp-korb--bereit': gewaehlt !== null || zug?.aktiv, 'sp-korb--ueber': zug?.aktiv && zug.ueber === String(f) }" :style="{ '--stufe': f }" :data-ziel="f" @click="tippKorb(f)">
          <button type="button" class="sp-stufennr" :aria-label="`Stufe ${f + 1}`" :disabled="gesperrt || gewaehlt === null" @click.stop="tippKorb(f)">{{ f + 1 }}</button>
          <button v-if="planKarte(f) >= 0" type="button" class="sp-karte sp-karte--drin" :class="marke(planKarte(f))" :disabled="gesperrt" @pointerdown="greif($event, planKarte(f))" @click.stop="getippt(() => tippKarte(planKarte(f)))">{{ karten[planKarte(f)] }}</button>
        </div>
      </div>
      <div v-else class="sp-plan" :class="[`sp-plan--${s.plan.length}`, { 'sp-plan--bau': s.bau || (s.plan.length === 4 && s.plan[0] >= 20) }]">
        <div v-if="s.da" class="sp-korb sp-planfeld sp-planfeld--da" :class="`sp-art--${s.da.art}`" :style="{ order: s.da.art }"><span class="sp-korbname">{{ WORTFARBEN[s.da.art] }}</span><b class="sp-karte sp-karte--drin">{{ s.da.wort }}</b></div>
        <div v-for="(a, f) in s.plan" :key="f" class="sp-korb sp-planfeld" :class="[`sp-art--${a}`, { 'sp-korb--bereit': gewaehlt !== null || zug?.aktiv, 'sp-korb--ueber': zug?.aktiv && zug.ueber === String(f) }]" :data-ziel="f" :style="s.da ? { order: a } : undefined" @click="tippKorb(f)">
          <button type="button" class="sp-korbname" :disabled="gesperrt || gewaehlt === null" @click.stop="tippKorb(f)"><small v-if="!s.da && !s.bau">{{ f + 1 }}</small>{{ farbName(a) }}</button>
          <button v-if="planKarte(f) >= 0" type="button" class="sp-karte sp-karte--drin" :class="marke(planKarte(f))" :disabled="gesperrt" @pointerdown="greif($event, planKarte(f))" @click.stop="getippt(() => tippKarte(planKarte(f)))">{{ s.da || s.bau ? karten[planKarte(f)] : gross(karten[planKarte(f)], f) }}</button>
        </div>
      </div>
    </template>

    <div v-else-if="s.art === 'sFamilie'" class="sp-familie">
      <label v-for="(f, i) in s.felder" :key="i" class="sp-korb sp-planfeld" :class="[`sp-art--${f.art}`, { 'sp-planfeld--da': f.wort }]">
        <span class="sp-korbname">{{ WORTFARBEN[f.art] }}</span>
        <b v-if="f.wort" class="sp-karte sp-karte--drin">{{ f.wort }}</b>
        <input v-else class="sp-feld" :class="marke(lueckeNr(i))" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="24" :value="ein[lueckeNr(i)]" :disabled="gesperrt" @input="setze(lueckeNr(i), ($event.target as HTMLInputElement).value)" @keydown.enter="emit('pruefen')" />
      </label>
    </div>

    <div v-else-if="s.art === 'sStelle'" class="sp-reihe sp-stelle">
      <p class="sp-zeile">
        <template v-for="(t, i) in s.teile" :key="i">
          <b v-if="i === s.wort" class="sp-gesucht">{{ t }}</b>
          <button v-else type="button" class="sp-wort" :class="ein[0] === String(i) ? ['sp-wort--an', 'sp-wort--gewaehlt', marke(0)] : ''" :aria-pressed="ein[0] === String(i)" :disabled="gesperrt" @click="setze(0, String(i))">{{ t }}</button>
        </template>
      </p>
      <p class="sp-klein">«{{ s.teile[s.wort].replace('.', '') }}» bedeutet:</p>
      <div class="sp-bedeutung wahlgruppe" role="group" aria-label="Bedeutung wählen">
        <button v-for="(w, i) in s.wahl" :key="w" type="button" class="wahlknopf" :class="[`wahlknopf--${'abcd'[i]}`, ein[1] === String(i) ? ['wahlknopf--an', marke(1)] : '']" :aria-pressed="ein[1] === String(i)" :disabled="gesperrt" @click="setze(1, String(i))">{{ w }}</button>
      </div>
    </div>

    <div v-else-if="s.art === 'sStriche'" class="sp-reihe">
      <p v-if="!gesperrt" class="sp-klein">{{ nurWeg ? 'Tippe ein Komma an. So nimmst du es weg oder setzt es wieder.' : s.komma ? 'Tippe zwischen zwei Wörter. So setzt du ein Komma oder nimmst es wieder weg.' : 'Tippe zwischen zwei Wörter. So setzt du einen Strich oder nimmst ihn wieder weg.' }}</p>
      <p v-for="(z, k) in strichZeilen" :key="k" class="sp-striche"><span v-for="{ w, i } in z" :key="i" class="sp-strichwort">{{ w }}<button v-if="i < s.woerter.length - 1 && !s.neu?.includes(i + 1)" type="button" class="sp-strich" :class="[{ 'sp-strich--an': ein[i], 'sp-strich--komma': s.komma }, marke(i)]" :aria-pressed="!!ein[i]" :aria-label="`${s.komma ? 'Komma' : 'Strich'} nach «${w}»`" :disabled="gesperrt" @click="setze(i, ein[i] ? '' : '1')" /></span></p>
    </div>

    <div v-else-if="satz" class="sp-satzfeld" :class="{ 'sp-satzfeld--saetze': satz.plan }" @pointermove="strichWeiter" @pointerup="strichEnde" @pointercancel="strichEnde">
      <div v-if="satz.farben.length > 1 && !bild" class="sp-farben" :class="{ 'sp-farben--zu': gesperrt, 'sp-farben--viele': satz.farben.length > 3, 'sp-farben--sechs': satz.farben.length === 6 }" role="group" aria-label="Farbe wählen">
        <button v-for="f in satz.farben" :key="f" type="button" class="sp-farbe" :class="[`sp-art--${f}`, { 'sp-farbe--an': farbe1 === f, 'sp-farbe--lang': f === 25 }]" :aria-pressed="farbe1 === f" :disabled="gesperrt" @click="gewaehlteFarbe = f"><template v-if="satz.worte">{{ satz.worte[f] }}<small class="sp-farbname">{{ WORTFARBEN[f] }}</small></template><template v-else>{{ farbName(f) }}</template></button>
      </div>
      <Bauplan v-if="satz.plan" :plan="satz.plan" />
      <p v-if="!gesperrt && !satz.plan" class="sp-klein">{{ satz.worte ? 'Wähle ein Wort. Tippe dann die Lücken an oder wische darüber.' : satz.einzeln ? 'Tippe ein Wort an.' : satz.bausteine ? (satz.farben.length > 1 ? `Wähle eine Farbe. Tippe dann ${satz.bausteine === 'buchstaben' ? 'Buchstaben' : 'Bausteine'} an oder wische darüber.` : 'Tippe an oder wische darüber.') : satz.farben.length > 1 ? 'Wähle eine Farbe. Tippe dann Wörter an oder wische darüber.' : 'Tippe an oder wische darüber.' }}</p>
      <div v-if="satz.saetze" class="sp-zeilen">
        <p v-for="(z, i) in satz.saetze" :key="i" class="sp-zeile">
          <span v-if="z[0]">{{ z[0] }}</span>
          <button type="button" class="sp-wort" :data-wort="i" :disabled="gesperrt || !malbar(i)" :aria-pressed="ein[i] !== ''" :class="[wortFarbe(i) ? `sp-art--${wortFarbe(i)} sp-wort--an` : '', marke(i)]" @pointerdown="strichAn($event, i)" @click="tasteWort($event, i)">
            <span>{{ satz.woerter[i] }}</span>
            <small aria-hidden="true">{{ wortFarbe(i) ? wortBuchstabe(Number(wortFarbe(i))) : '' }}</small>
            <span v-if="wortFarbe(i)" class="sp-lesen">{{ WORTFARBEN[Number(wortFarbe(i))] }}</span>
          </button>
          <span v-if="z[1]" :class="{ 'sp-nah': /^[.,?!]/.test(z[1]) }">{{ z[1] }}</span>
        </p>
      </div>
      <p v-else-if="satz.nur" class="sp-zeile sp-zeile--nur">
        <template v-for="(w, i) in satz.woerter" :key="i">
          <i v-if="satz.umbruch?.includes(i)" class="sp-umbruch" aria-hidden="true" />
          <span v-if="satz.nur.includes(i)" class="sp-stueck">
            <button type="button" class="sp-wort" :data-wort="i" :disabled="gesperrt || !malbar(i)" :aria-pressed="ein[i] !== ''" :class="[wortFarbe(i) ? `sp-art--${wortFarbe(i)} sp-wort--an` : '', marke(i), { 'sp-wort--luecke': satz.worte }]" @pointerdown="strichAn($event, i)" @click="tasteWort($event, i)">
              <span v-if="satz.worte">{{ ein[i] ? satz.worte[Number(ein[i])] : '' }}</span>
              <span v-else>{{ w.replace(/[.,?!]+$/, '') }}</span>
              <span v-if="satz.worte && !ein[i]" class="sp-lesen">Lücke</span>
              <template v-if="!satz.worte"><small aria-hidden="true">{{ wortFarbe(i) ? wortBuchstabe(Number(wortFarbe(i))) : '' }}</small><span v-if="wortFarbe(i)" class="sp-lesen">{{ WORTFARBEN[Number(wortFarbe(i))] }}</span></template>
            </button>{{ /[.,?!]*$/.exec(w)![0] }}
          </span>
          <span v-else>{{ w }}</span>
        </template>
      </p>
      <div v-else class="sp-satz" :class="{ 'sp-satz--klammer': mitKlammer, 'sp-satz--bogen': satz.bogen, 'sp-satz--gross': satz.gross, 'sp-satz--teile': satz.bausteine, 'sp-satz--reihen': satz.reihen, 'sp-satz--buchstaben': satz.bausteine === 'buchstaben' }">
        <template v-for="(w, i) in satz.woerter" :key="i">
          <i v-if="i && satz.reihen?.includes(i)" class="sp-umbruch" aria-hidden="true" />
          <button
            type="button" class="sp-wort" :data-wort="i" :disabled="gesperrt || !malbar(i)" :aria-pressed="ein[i] !== ''"
            :class="[wortFarbe(i) ? `sp-art--${wortFarbe(i)} sp-wort--an` : '', marke(i), { 'sp-wort--gewaehlt': satz.einzeln && ein[i], 'sp-wort--innen': mitKlammer && i >= ersterTeil && i <= letzterTeil, 'sp-wort--erst': i === ersterTeil, 'sp-wort--letzt': i === letzterTeil, 'sp-wort--zu': mitKlammer && gesperrt }]"
            :style="{ '--nr': i - ersterTeil }" @pointerdown="strichAn($event, i)" @click="tasteWort($event, i)"
          >
            <span>{{ wortText(w, i) }}</span>
            <small aria-hidden="true"><i v-if="satz.vor?.[i]" class="sp-vor" :class="{ 'sp-vor--da': gesperrt }">{{ satz.vor[i] }}</i>{{ wortFarbe(i) ? wortBuchstabe(Number(wortFarbe(i))) : '' }}</small>
            <span v-if="wortFarbe(i)" class="sp-lesen">{{ WORTFARBEN[Number(wortFarbe(i))] || 'gewählt' }}</span>
          </button>
        </template>
      </div>
    </div>

    <div v-else-if="s.art === 'sLuecken'" class="sp-luecken">
      <label v-for="(z, i) in s.zeilen" :key="i" class="sp-lueckenzeile" :class="{ 'sp-lueckenzeile--wort': z.richtig[0].includes(' ') }">
        <span v-if="z.text.split('□')[0]">{{ z.text.split('□')[0] }}</span>
        <input class="sp-feld" :class="marke(i)" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="34" :aria-label="z.richtig[0].includes(' ') ? 'Artikel und Nomen' : `Artikel zu ${z.text.replace('□', '').trim()}`" :value="ein[i]" :disabled="gesperrt" @input="setze(i, ($event.target as HTMLInputElement).value)" @keydown.enter.prevent.stop="emit('pruefen')" />
        <span v-if="z.text.split('□')[1]" class="sp-lueckenwort">{{ z.text.split('□')[1] }}</span>
      </label>
    </div>

    <div v-else-if="s.art === 'sFall' && s.tabelle" class="sp-tabelle">
      <label v-for="(t, f) in s.satz.split(', ')" :key="f" class="sp-tabzeile" :class="`sp-art--${s.zeilen?.[f].farbe ?? 6 + f}`">
        <span class="sp-tabname">{{ s.zeilen?.[f].name ?? FALLNAMEN[f] }}<small>{{ s.zeilen?.[f].probe ?? `${FALLFRAGE[f]}?` }}</small></span>
<span v-if="t.endsWith('□')" class="sp-tabfeld"><span v-if="t.length > 1">{{ t.slice(0, -1) }}</span><input class="sp-feld" :class="marke(s.tabelle.indexOf(f))" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="34" :value="ein[s.tabelle.indexOf(f)]" :disabled="gesperrt" @input="setze(s.tabelle.indexOf(f), ($event.target as HTMLInputElement).value)" @keydown.enter.prevent.stop="emit('pruefen')" /></span>
        <b v-else class="sp-tabwort">{{ t }}</b>
      </label>
    </div>

    <div v-else-if="s.art === 'sFall' && s.endung" class="sp-reihe">
      <p class="sp-form sp-form--lang sp-form--endung"><template v-for="(w, i) in endungWorte" :key="i"><span v-if="w.nr < 0">{{ w.vor }}</span><span v-else class="sp-endwort">{{ w.vor }}<input class="sp-feld sp-feld--endung" :class="marke(w.nr)" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="12" :aria-label="w.vor ? `Endung von «${w.vor}»` : `Vorsilbe vor «${w.nach}»`" :value="ein[w.nr]" :disabled="gesperrt" @input="setze(w.nr, ($event.target as HTMLInputElement).value)" @keydown.enter.prevent.stop="emit('pruefen')" />{{ w.nach }}</span></template></p>
    </div>

    <div v-else-if="s.art === 'sFall' && s.umstellen" class="sp-reihe">
      <label v-for="(u, i) in umstellungen(s)" :key="i" class="sp-reihe sp-umstellen">
        <b v-if="u.vorn">{{ u.vorn }} …</b>
        <textarea class="sp-feld" :class="marke(i)" rows="2" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="90" :aria-label="u.ganz || u.abschrift ? 'Der neue Satz' : u.vorn ? 'So geht der Satz weiter' : 'Die Frage'" :value="ein[i]" :disabled="gesperrt" @input="setze(i, ($event.target as HTMLTextAreaElement).value)" @keydown.enter.prevent.stop="emit('pruefen')" />
        <b v-if="u.hinten && u.aufzaehlung">… {{ u.hinten }}.</b>
        <b v-else-if="u.hinten">…, {{ u.hinten }}{{ u.weiter ? ',' : '.' }}</b>
      </label>
    </div>

    <div v-else-if="s.art === 'sFall'" class="sp-reihe">
      <p v-if="alterSatz" class="sp-form sp-form--ganz sp-form--lang"><span>{{ alterSatz[0] }}<u class="sp-ersetzt">{{ alterSatz[1] }}</u>{{ alterSatz[2] }}</span></p>
      <p v-else-if="!s.ohneGrund" class="sp-grund"><b v-for="g in new Set(s.grund)" :key="g">{{ g }}</b></p>
      <p class="sp-form sp-form--lang"><template v-for="(t, i) in s.satz.split('□')" :key="i"><span v-if="i" class="sp-luecketeil"><input class="sp-feld sp-feld--form" :class="[marke(i - 1), { 'sp-feld--einzeln': s.einzeln, 'sp-feld--zahl': s.zahl }]" :style="s.einzeln && (ein[i - 1] ?? '').length > 10 ? { width: `${ein[i - 1].length * 0.64 + 1}em` } : undefined" :inputmode="s.zahl ? 'numeric' : undefined" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="34" :aria-label="s.grund.length > 1 ? `Lücke ${i}` : 'Lücke'" :value="ein[i - 1]" :disabled="gesperrt" @input="setze(i - 1, ($event.target as HTMLInputElement).value)" @keydown.enter.prevent.stop="emit('pruefen')" />{{ /^[.,?!]*/.exec(t)![0] }}</span><span><template v-for="(x, k) in (i ? t.replace(/^[.,?!]+/, '') : t).split('■')" :key="k"><span v-if="k" class="sp-nah"><b class="sp-gleich" :class="{ 'sp-gleich--leer': !ein[0] }">{{ ein[0] || '?' }}</b>{{ /^[.,?!]*/.exec(x)?.[0] }}</span>{{ k ? x.replace(/^[.,?!]+/, '') : x }}</template></span></template></p>
      <div v-if="s.fall !== undefined" class="sp-faelle wahlgruppe" role="group" aria-label="Fall wählen">
        <button v-for="(f, i) in FALLNAMEN" :key="f" type="button" class="wahlknopf" :class="[`wahlknopf--${'abcd'[i]}`, ein[s.richtig.length] === String(i) ? ['wahlknopf--an', marke(s.richtig.length)] : '']" :aria-pressed="ein[s.richtig.length] === String(i)" :disabled="gesperrt" @click="setze(s.richtig.length, String(i))">{{ f }}</button>
      </div>
    </div>

    <div v-else class="sp-reihe">
      <p v-for="(z, i) in zeilen" :key="i" class="sp-form" :class="{ 'sp-form--lang': lang(z), 'sp-form--ganz': z.length === 1 }">
        <span><template v-for="(t, k) in unterteilt(z[0], i)" :key="k"><u v-if="k === 1">{{ t }}</u><template v-else>{{ t }}</template></template></span>
        <template v-if="z.length > 1"><span class="sp-feldrahmen"><b v-if="anfang" class="sp-anfang">{{ anfang }}</b><input class="sp-feld" :class="marke(0)" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="24" aria-label="Die fehlende Form" :value="ein[0].slice(anfang.length)" :disabled="gesperrt" @input="tippe(($event.target as HTMLInputElement).value)" @keydown.enter.prevent.stop="emit('pruefen')" /></span><span>{{ z[1] }}</span></template>
      </p>
    </div>

    <Teleport to="body"><div v-if="zug?.aktiv" data-thema="schueler" class="sp-geist" :style="{ width: `${zug.breite}px`, minHeight: `${zug.hoehe}px`, ...handStil(zug, 0) }" aria-hidden="true">{{ karten[zug.teil] }}</div></Teleport>
  </div>
</template>

<style scoped>
.sp { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; color: var(--aufg-frage-text); font-size: var(--spiel-geschichte); }
.sp p { margin: 0; }
.sp--bild { margin: auto 0; }
.sp-klein { font-size: var(--text-normal); text-align: center; }
.sp-karten { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--abstand-2); width: var(--spiel-tafel); }
.sp-karte { box-sizing: border-box; min-width: 0; min-height: 48px; padding: var(--abstand-2) var(--abstand-1); font: inherit; font-size: clamp(13px, 3.7vw, 20px); font-weight: var(--gewicht-fett); line-height: 1.3; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); touch-action: none; user-select: none; -webkit-user-select: none; }
.sp-karte:disabled { opacity: 1; }
/* Lange Wörter (ENTSCHULDIGEN) brauchen mehr Platz: zwei statt drei Karten pro Reihe. */
.sp-karten--lang { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.sp-karten--vier { grid-template-columns: repeat(4, minmax(0, 1fr)); width: min(100%, calc(var(--spiel-tafel) * 1.35)); }
@media (max-width: 700px) { .sp-karten--vier { grid-template-columns: repeat(2, minmax(0, 1fr)); width: var(--spiel-tafel); } }
.sp-weg { visibility: hidden; }
.sp-karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); outline: var(--linie-mittel) solid var(--aufg-gold-1); }
.sp-koerbe { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--abstand-2); width: var(--spiel-text); }
.sp-koerbe--4 { grid-template-columns: repeat(4, minmax(0, 1fr)); width: 100%; }
.sp-koerbe--4 .sp-korb { min-height: 170px; }
@media (max-width: 700px) { .sp-koerbe--4 { grid-template-columns: repeat(2, minmax(0, 1fr)); } .sp-koerbe--4 .sp-korb { min-height: 130px; } }
.sp-koerbe--2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.sp-korb { display: flex; flex-direction: column; gap: var(--abstand-1); min-width: 0; min-height: 210px; padding: var(--abstand-1); background: var(--aufg-karte); border: var(--linie-mittel) dashed var(--farbe-art, var(--aufg-chip-rand)); border-radius: var(--radius); }
.sp-korb--bereit { cursor: pointer; border-style: solid; }
.sp-korb--ueber { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); }
.sp-korbname { padding: var(--abstand-1) 0; background: none; border: 0; font: inherit; font-size: clamp(14px, 4vw, 19px); font-weight: var(--gewicht-fett); color: var(--farbe-art, var(--aufg-gold-text)); }
.sp-korbname:disabled { opacity: 1; cursor: default; }
/* Drei Körbe auf dem Handy: «Präpositional-» muss ganz hineinpassen */
@media (max-width: 700px) { .sp-koerbe--3 .sp-korbname { font-size: clamp(12px, 3.4vw, 19px); } }
.sp-karte--drin { width: 100%; min-height: 44px; font-size: clamp(11px, 3vw, 16px); border-color: var(--farbe-art, var(--aufg-gold-rand)); }
.sp-koerbe--2 .sp-karte--drin, .sp-koerbe--4 .sp-karte--drin { font-size: clamp(14px, 3.8vw, 17px); }
/* Lange Wörter haben auf dem Handy in drei schmalen Körben keinen Platz: Die Körbe liegen dann untereinander */
@media (max-width: 700px) {
  .sp-koerbe--lang { grid-template-columns: minmax(0, 1fr); }
  .sp-koerbe--lang .sp-korb { position: relative; justify-content: center; min-height: 58px; padding-left: 64px; }
  .sp-koerbe--lang .sp-korbname { position: absolute; left: 0; top: 0; bottom: 0; width: 64px; }
  .sp-koerbe--lang .sp-karte--drin { font-size: clamp(14px, 3.8vw, 17px); }
}
.sp-treppe { display: grid; gap: var(--abstand-1); width: min(100%, 460px); margin-inline: auto; }
.sp-stufe { flex-direction: row; align-items: center; min-height: 54px; margin-left: calc(var(--stufe) * 6%); }
.sp-stufennr { flex: none; width: 32px; background: none; border: 0; font: inherit; font-weight: var(--gewicht-fett); color: var(--aufg-gold-text); }
.sp-stufennr:disabled { opacity: 1; cursor: default; }
.sp .sp-stufe .sp-karte--drin { font-size: clamp(14px, 3.9vw, 18px); }
.sp-plan { display: flex; justify-content: center; gap: var(--abstand-2); width: 100%; }
.sp-planfeld { flex: 0 1 140px; min-height: 104px; border-width: 3px; }
.sp-planfeld .sp-korbname { font-size: clamp(13px, 3.6vw, 17px); }
.sp .sp-planfeld .sp-karte--drin { font-size: clamp(13px, 3.7vw, 17px); }
@media (max-width: 700px) { .sp-plan { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); } .sp-plan--bau { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.sp-planfeld--da { border-style: solid; }
.sp-planfeld--da .sp-karte { display: grid; place-items: center; }
.sp-planfeld .sp-korbname { text-align: center; }
.sp-familie { display: flex; justify-content: center; gap: var(--abstand-3); width: 100%; }
.sp-familie .sp-planfeld { flex: 0 1 230px; gap: var(--abstand-2); padding: var(--abstand-2); }
.sp-familie .sp-feld { width: 100%; font-size: clamp(17px, 4.6vw, 20px); }
.sp .sp-familie .sp-karte--drin { min-height: 54px; font-size: clamp(17px, 4.6vw, 20px); }
@media (max-width: 700px) { .sp-familie { flex-direction: column; } .sp-familie .sp-planfeld { flex: none; display: grid; grid-template-columns: 90px minmax(0, 1fr); align-items: center; min-height: 0; } }
/* Artikel eintippen: Die Felder stehen genau untereinander */
.sp-luecken { display: flex; flex-direction: column; align-items: stretch; gap: var(--abstand-3); }
.sp-lueckenzeile { display: grid; grid-template-columns: 96px auto; align-items: center; gap: var(--abstand-3); font-size: clamp(20px, 5.4vw, var(--spiel-schrift)); font-weight: var(--gewicht-halbfett); }
.sp-lueckenzeile .sp-feld { width: 100%; }
.sp-lueckenzeile--wort { display: flex; flex-direction: column; text-align: center; font-weight: var(--gewicht-normal); }
.sp-lueckenzeile--wort .sp-feld { width: min(100%, 360px); font-size: clamp(17px, 4.6vw, 24px); }
/* Mehrere Sätze untereinander, in jedem ist ein Wort umrandet */
.sp-zeilen { display: flex; flex-direction: column; gap: var(--abstand-3); width: 100%; }
.sp-zeile { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-1) var(--abstand-2); font-size: clamp(17px, 4.6vw, 24px); }
.sp-zeile .sp-wort { min-height: 58px; }
.sp-zeile .sp-nah { margin-left: calc(-1 * var(--abstand-1)); }
.sp-stueck { display: inline-flex; align-items: center; gap: 2px; }
.sp-umbruch { flex-basis: 100%; height: var(--abstand-2); }
.sp-zeile--nur { width: var(--spiel-text-breit); }
.sp-zeile .sp-wort--luecke { width: 78px; min-height: 46px; }
.sp-farbname { display: block; font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); }
.sp-satzfeld--saetze .sp-satz { flex-direction: column; align-items: stretch; width: var(--spiel-text); gap: var(--abstand-2); }
.sp-satzfeld--saetze .sp-wort { min-height: 52px; font-size: clamp(15px, 4.1vw, 20px); }
.sp-satzfeld--saetze .sp-wort small { display: none; }
.sp-art--0 { --farbe-art: var(--wort-nomen); }
.sp-art--1 { --farbe-art: var(--wort-verb); }
.sp-art--2 { --farbe-art: var(--wort-adjektiv); }
.sp-art--3 { --farbe-art: var(--wort-pronomen); }
.sp-art--5 { --farbe-art: var(--wort-partikel); }
.sp-art--6 { --farbe-art: var(--fall-nominativ); }
.sp-art--7 { --farbe-art: var(--fall-akkusativ); }
.sp-art--8 { --farbe-art: var(--fall-dativ); }
.sp-art--9 { --farbe-art: var(--fall-genitiv); }
.sp-art--10 { --farbe-art: var(--verb-personalform); }
.sp-art--11 { --farbe-art: var(--verb-infinitiv); }
.sp-art--12 { --farbe-art: var(--zeit-praesens); }
.sp-art--13 { --farbe-art: var(--zeit-praeteritum); }
.sp-art--14 { --farbe-art: var(--zeit-perfekt); }
.sp-art--15 { --farbe-art: var(--zeit-plusquamperfekt); }
.sp-art--16 { --farbe-art: var(--zeit-futur); }
.sp-art--17 { --farbe-art: var(--baustein-vorsilbe); }
.sp-art--18 { --farbe-art: var(--baustein-stamm); }
.sp-art--19 { --farbe-art: var(--baustein-nachsilbe); }
.sp-art--20 { --farbe-art: var(--glied-praedikat); }
.sp-art--21 { --farbe-art: var(--glied-subjekt); }
.sp-art--22 { --farbe-art: var(--glied-akkusativobjekt); }
.sp-art--23 { --farbe-art: var(--glied-dativobjekt); }
.sp-art--24 { --farbe-art: var(--glied-adverbiale); }
.sp-art--25 { --farbe-art: var(--glied-praepositionalobjekt); }
.sp-art--26 { --farbe-art: var(--glied-attribut); }
.sp-art--27 { --farbe-art: var(--satz-haupt); }
.sp-art--28 { --farbe-art: var(--satz-neben); }
.sp-art--4 { --farbe-art: var(--aufg-gold-1); }
.sp-lauf { width: var(--spiel-text); font-size: clamp(19px, 5vw, 26px); line-height: 1.6; text-align: center; }
.sp-markiert { -webkit-box-decoration-break: clone; box-decoration-break: clone; padding: 1px var(--abstand-1); color: var(--aufg-knopf-text); background: var(--wort-pronomen); border-radius: var(--radius-klein); }
.sp-markiert--pa { background: var(--wort-partikel); }
.sp-markiert sup { margin-right: 3px; font-size: 0.65em; line-height: 1; }
.sp-form u { text-decoration: underline; text-decoration-color: var(--wort-pronomen); text-decoration-thickness: 3px; text-underline-offset: 5px; }
.sp-korbname small { display: block; margin-top: 2px; font-size: var(--text-klein); font-weight: var(--gewicht-normal); line-height: 1.3; color: var(--aufg-frage-text); }
.sp-form .sp-ersetzt { text-decoration-color: var(--aufg-gold-1); }
.sp-grund { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); }
.sp-grund b { padding: var(--abstand-2) var(--abstand-3); font-size: clamp(17px, 4.6vw, 22px); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.sp-einsatz { display: inline-flex; vertical-align: middle; box-sizing: border-box; width: auto; min-width: 170px; max-width: 100%; min-height: 54px; margin: 0 var(--abstand-1); padding: 3px; background: var(--aufg-karte); border: var(--linie-mittel) dashed var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.sp-leer { width: 100%; background: none; border: 0; }
.sp .sp-einsatz .sp-karte--drin { font-size: clamp(15px, 4.2vw, 19px); }
/* Falltabelle: pro Fall eine Zeile, links Name und Frage, rechts die Form */
.sp-tabelle { display: flex; flex-direction: column; gap: var(--abstand-2); width: min(100%, 480px); }
.sp-tabzeile { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); align-items: center; gap: var(--abstand-2); }
.sp-tabname { display: flex; flex-direction: column; font-size: clamp(15px, 4.2vw, 19px); font-weight: var(--gewicht-fett); line-height: 1.25; color: var(--farbe-art); }
.sp-tabname small { font-size: var(--text-klein); font-weight: var(--gewicht-normal); color: var(--aufg-frage-text); }
.sp-tabzeile .sp-einsatz, .sp-tabzeile .sp-feld { width: 100%; min-width: 0; margin: 0; border-color: var(--farbe-art); font-size: clamp(16px, 4.4vw, 20px); }
.sp-tabfeld { display: flex; align-items: center; gap: var(--abstand-2); min-width: 0; font-size: clamp(16px, 4.4vw, 20px); font-weight: var(--gewicht-fett); }
.sp-tabwort { box-sizing: border-box; display: grid; place-items: center; min-height: 54px; font-size: clamp(16px, 4.4vw, 20px); background: var(--aufg-zweit-flaeche); border-radius: var(--radius-klein); }
.sp .sp-tabzeile .sp-feld.sp-richtig { border-color: var(--aufg-richtig); }
.sp .sp-tabzeile .sp-feld.sp-fast { border-color: var(--aufg-fast-ring); }
.sp-luecketeil { display: inline-block; max-width: 100%; margin: 3px 0; line-height: 1.5; white-space: nowrap; }
.sp-form .sp-feld--form { margin-right: 2px; width: min(calc(100% - 24px), 250px); font-size: clamp(17px, 4.6vw, 24px); }
/* Mehrere Felder mit Wörtern drin: schmal, damit ein Satz auf dem Handy in einer Zeile bleibt */
.sp-form .sp-feld--einzeln { width: 7em; padding-inline: var(--abstand-1); }
.sp-form .sp-feld--zahl { width: 3.4em; }
.sp-gesucht { color: var(--aufg-gold-text); text-decoration: underline; text-underline-offset: 5px; }
.sp-stelle { --farbe-art: var(--aufg-gold-1); }
.sp-stelle .sp-zeile { gap: var(--abstand-3) var(--abstand-2); }
.sp-stelle .sp-wort { min-width: 0; min-height: 48px; }
.sp-bedeutung { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--abstand-3); width: 100%; }
.sp-bedeutung button { min-height: 52px; padding: var(--abstand-1) var(--abstand-2); font: inherit; font-size: clamp(15px, 4.2vw, 19px); }
.sp-faelle { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--abstand-3); width: var(--spiel-text-breit); }
.sp-faelle button { min-height: 52px; padding: 0 var(--abstand-1); font: inherit; font-size: clamp(15px, 4.2vw, 19px); }
@media (max-width: 700px) { .sp-faelle { grid-template-columns: repeat(2, minmax(0, 1fr)); width: 100%; } }
.sp-striche { display: flex; flex-wrap: wrap; justify-content: center; row-gap: var(--abstand-3); width: var(--spiel-text-breit); font-size: clamp(19px, 5vw, 26px); }
.sp-strichwort { display: inline-flex; align-items: center; white-space: nowrap; }
.sp-strich { position: relative; box-sizing: border-box; width: clamp(30px, 8vw, 40px); height: 48px; padding: 0; background: none; border: 0; border-radius: var(--radius-klein); }
.sp-strich::after { content: ''; position: absolute; inset: 8px calc(50% - 1px); border-left: 2px dashed var(--aufg-chip-rand); }
.sp-strich--an::after { inset: 2px calc(50% - 3px); border: 0; background: var(--aufg-gold-1); border-radius: var(--radius-klein); }
/* Das Komma steht unten, gleich nach dem Wort */
.sp-strich--komma.sp-strich--an::after { content: ','; inset: auto auto 6px 1px; color: var(--aufg-gold-1); background: none; border-radius: 0; font-size: 1.8em; font-weight: var(--gewicht-fett); line-height: 1; }
.sp .sp-strich.sp-strich--komma::after { background: none; }
.sp-strich--komma.sp-fast::after { color: var(--aufg-fast-ring); }
.sp-strich--komma.sp-richtig::after, .sp-strich--komma.sp-loesung::after { color: var(--aufg-richtig); }
.sp .sp-strich.sp-fast { background: none; }
.sp-strich.sp-fast::after { background: var(--aufg-fast-ring); }
.sp-strich.sp-richtig::after, .sp-strich.sp-loesung::after { background: var(--aufg-richtig); }
.sp-umstellen { width: 100%; font-size: clamp(19px, 5vw, 26px); }
.sp-umstellen .sp-feld { width: var(--spiel-text); height: auto; padding: var(--abstand-2) var(--abstand-3); font-size: clamp(17px, 4.6vw, 22px); line-height: 1.4; resize: none; }
.sp-reihe { display: flex; flex-direction: column; gap: var(--abstand-3); align-items: center; }
.sp-form { display: flex; align-items: center; justify-content: center; gap: var(--abstand-2); min-height: 48px; font-size: var(--spiel-schrift); }
.sp-form > span:empty { display: none; }
.sp-form--lang { display: block; line-height: 2.6; text-align: center; font-size: clamp(19px, 4.8vw, 26px); }
.sp-form--ganz { line-height: 1.5; }
.sp-feldrahmen { position: relative; display: inline-flex; vertical-align: middle; }
/* Der erste Buchstabe steht im Feld, das Getippte schliesst direkt an */
.sp-anfang { position: absolute; z-index: 1; left: var(--abstand-2); top: 0; bottom: 0; display: grid; align-items: center; justify-items: end; width: 1.4em; font-weight: var(--gewicht-halbfett); pointer-events: none; color: var(--aufg-gold-text); }
/* Endungen: kleines Feld direkt am Wort */
.sp-form--endung > span { display: inline-block; margin: 0 0.14em; }
.sp-form--endung .sp-endwort { white-space: nowrap; }
.sp-form .sp-feld--endung { margin: 0 2px; padding: 0 var(--abstand-1); width: 2.9em; height: 46px; font-size: inherit; }
.sp-anfang + .sp-feld { text-align: left; }
.sp-form .sp-feldrahmen { margin: 0 var(--abstand-1); }
.sp-form .sp-feldrahmen .sp-feld { margin: 0; padding-left: calc(var(--abstand-2) + 1.4em); }
.sp-form .sp-feldrahmen .sp-feld:first-child { padding-left: var(--abstand-2); }
.sp-form--lang { white-space: pre-line; }
.sp-nah { white-space: nowrap; }
.sp-gleich { display: inline-block; min-width: 3.5em; line-height: 1.3; padding-inline: var(--abstand-1); color: var(--aufg-gold-text); border-bottom: var(--linie-mittel) solid var(--aufg-gold-rand); }
.sp-gleich--leer { opacity: 0.7; }
.sp-form--lang .sp-feld { margin: 0 var(--abstand-2); }
/* Satz auf Wortkarten. Der Buchstabe der Wortart hat unten immer Platz, damit beim Anmalen nichts springt */
.sp-satzfeld { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; }
.sp-farben { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: var(--abstand-3); width: var(--spiel-flaeche); }
/* Vier oder fünf Farben: am Handy in zwei Reihen */
.sp-farben--viele { grid-auto-columns: auto; width: 100%; }
@media (max-width: 700px) { .sp-farben--viele { grid-auto-flow: row; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: var(--abstand-2); } .sp-farben--viele .sp-farbe { grid-column: span 2; min-height: 44px; } .sp-farben--viele .sp-farbe:nth-child(n + 4) { grid-column: span 3; } }
@media (max-width: 700px) { .sp-farben--sechs .sp-farbe:nth-child(n) { grid-column: span 2; } }
.sp-farben--zu { visibility: hidden; }
.sp-farbe { min-height: 48px; padding: 0 var(--abstand-1); font: inherit; font-size: clamp(15px, 4.2vw, 20px); font-weight: var(--gewicht-fett); color: var(--aufg-knopf-text); background: linear-gradient(var(--stein-winkel), color-mix(in srgb, var(--farbe-art) 85%, var(--aufg-frage-text)) 0 57%, var(--farbe-art) 57.2%); border: 0; border-radius: var(--radius-klein); box-shadow: 0 4px 0 color-mix(in srgb, var(--farbe-art) 60%, var(--aufg-karte)); }
.sp-farbe.sp-farbe--lang { font-size: clamp(12px, 3.3vw, 18px); line-height: 1.15; }
.sp-farbe--an { outline: 4px solid var(--aufg-frage-text); outline-offset: 2px; }
.sp-satz { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3) var(--abstand-2); width: 100%; }
/* Bausteine eines Worts liegen dicht nebeneinander, Buchstaben passen auch auf dem Handy in eine Reihe */
.sp-satz--teile { flex-wrap: nowrap; gap: var(--abstand-1); }
.sp-satz--teile .sp-wort:disabled:not(.sp-wort--an) { border-style: dashed; color: var(--aufg-klein-text, inherit); }
.sp-satz--buchstaben { gap: 2px; }
.sp-satz--buchstaben .sp-wort { flex: 1 1 0; min-width: 0; max-width: 46px; min-height: 58px; padding: 0; border-radius: var(--radius-klein); }
.sp-satz--buchstaben .sp-wort small { display: none; }
.sp .sp-satz--buchstaben .sp-wort.sp-richtig, .sp .sp-satz--buchstaben .sp-wort.sp-fast, .sp .sp-satz--buchstaben .sp-wort.sp-loesung { outline-width: 2px; outline-offset: 0; }
.sp-satz--reihen { flex-wrap: wrap; }
.sp-satz--reihen .sp-umbruch { height: 0; }
.sp-satz--klammer { row-gap: var(--abstand-5); padding-bottom: var(--abstand-3); }
.sp-wort { position: relative; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 62px; min-height: 68px; padding: var(--abstand-1) var(--abstand-3); font: inherit; font-size: clamp(17px, 4.7vw, 24px); font-weight: var(--gewicht-fett); line-height: 1.25; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); touch-action: none; user-select: none; -webkit-user-select: none; transition: background 0.35s ease, color 0.35s ease; }
.sp-wort:disabled { opacity: 1; }
.sp-wort small { position: absolute; left: 0; right: 0; bottom: 2px; text-align: center; font-size: var(--text-klein); font-weight: var(--gewicht-fett); line-height: 1.3; white-space: nowrap; }
.sp .sp-wort--an { color: var(--aufg-knopf-text); background: var(--farbe-art); border-color: color-mix(in srgb, var(--farbe-art) 60%, var(--aufg-karte)); }
.sp .sp-wort--gewaehlt, .sp .sp-wort.sp-richtig, .sp .sp-wort.sp-fast, .sp .sp-wort.sp-loesung { outline: 4px solid var(--aufg-frage-text); outline-offset: 2px; }
.sp .sp-wort.sp-richtig, .sp .sp-wort.sp-loesung { outline-color: var(--aufg-richtig-ring); }
.sp .sp-wort.sp-loesung { outline-style: dashed; }
.sp .sp-wort.sp-fast { background: var(--farbe-art, var(--aufg-zweit-flaeche)); outline-color: var(--aufg-fast-ring); }
.sp-vor { display: inline-block; font-style: normal; max-width: 0; overflow: hidden; vertical-align: bottom; opacity: 0; transform: translateX(-24px); }
.sp-vor--da { max-width: 4em; margin-right: 0.5em; opacity: 1; transform: none; transition: transform 0.5s ease-out 0.1s, opacity 0.3s ease 0.1s; }
.sp-lesen { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
/* Die Klammer wächst vom ersten zum letzten Verbteil */
.sp-wort--innen::after { content: ''; position: absolute; z-index: 1; left: calc(-1 * var(--abstand-2) - 2 * var(--linie-mittel)); right: 0; bottom: -14px; height: 8px; border-bottom: 4px solid var(--wort-verb); transform: scaleX(0); transform-origin: left; }
.sp-wort--erst::after { left: 50%; border-left: 4px solid var(--wort-verb); }
.sp-wort--letzt::after { right: 50%; border-right: 4px solid var(--wort-verb); }
.sp-satz--bogen .sp-wort--innen::after { border-color: var(--aufg-gold-1); }
.sp-satz--gross .sp-wort small { display: none; }
.sp-wort--zu::after { transform: none; transition: transform 0.18s linear calc(var(--nr) * 0.18s + 0.2s); }
@media (prefers-reduced-motion: reduce) { .sp-wort, .sp-wort::after, .sp-vor { transition: none !important; } }
.sp-feld { box-sizing: border-box; width: clamp(150px, 46vw, 230px); height: 54px; padding: 0 var(--abstand-2); font: inherit; font-weight: var(--gewicht-halbfett); text-align: center; color: var(--aufg-frage-text); background: var(--aufg-karte); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.sp-feld:focus { outline: var(--linie-mittel) solid var(--aufg-gold-1); }
.sp-feld:disabled { opacity: 1; }
.sp-geist { position: fixed; left: 0; top: 0; z-index: var(--ebene-hand); box-sizing: border-box; padding: var(--abstand-2); color: var(--aufg-frage-text); pointer-events: none; text-align: center; display: grid; place-items: center; font-size: clamp(13px, 3.7vw, 20px); font-weight: var(--gewicht-fett); line-height: 1.3; box-shadow: var(--knopf-kopf-schatten); background: var(--aufg-karte); border: var(--linie-mittel) solid var(--aufg-gold-1); border-radius: var(--radius-klein); }
.sp .sp-richtig { border-color: var(--aufg-richtig); outline-color: var(--aufg-richtig); }
.sp .sp-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); outline-color: var(--aufg-fast-ring); }
.sp .sp-loesung { border-color: var(--aufg-richtig); border-style: dashed; outline-color: var(--aufg-richtig); }
</style>

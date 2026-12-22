<script setup lang="ts">
/* Station «Bretter legen» (Lektion «Terme umformen», Schritt 1): lange Bretter (n) und kurze Stücke (Zahl) zu einer Latte legen und die Länge als Term lesen.
   Türkis gehört zu n, Grau zur Zahl, wie bei «Terme im Alltag». */
import { computed, ref } from 'vue'
import { BREITE_CM, BREITE_N, kurzeVon, langeVon, latteBreite, latteTerm, type Brett, type Latte } from '../../api/lernenL4'
import { termGleich } from '../../api/termPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Latte; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)

interface Liegt { id: number; b: Brett }
let zaehler = 0
const neu = (b: Brett): Liegt => ({ id: (zaehler += 1), b })
const liegt = ref<Liegt[]>(f.z<Brett[]>('liegt', []).map(neu))
const term = ref(f.z('term', ''))
const eigen = ref(f.z('eigen', ''))
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const legt = computed(() => offen.value && jetzt.value.art !== 'term')
const tippt = computed(() => jetzt.value.art === 'term' || jetzt.value.art === 'eigene')
const bretter = computed(() => liegt.value.map((x) => x.b))
const vorrat = [0, ...props.daten.stuecke]
/** Den Namen n bekommt das lange Brett erst mit dem Satz, der ihn erklärt */
const cm = (b: Brett) => (b ? `${b} cm` : sichtbar(2) ? 'n cm' : '? cm')
function vorWeg(e: Element) { const el = e as HTMLElement; el.style.left = `${el.offsetLeft}px` }
const breite = (b: Brett) => `${b ? b * BREITE_CM : BREITE_N}%`

const ZU_LANG = 'So lang ist die Werkbank nicht. Nimm zuerst ein Brett weg.'
function lege(b: Brett) {
  if (!legt.value) return
  tipp.value = latteBreite([...bretter.value, b]) > 100 ? ZU_LANG : ''
  if (!tipp.value) liegt.value.push(neu(b))
}
function nimm(id: number) { if (legt.value) { liegt.value = liegt.value.filter((x) => x.id !== id); tipp.value = '' } }

/* ---------- Ziehen: aus dem Vorrat auf die Werkbank, in der Latte verschieben oder von der Werkbank weg. Antippen geht weiterhin. ---------- */
const bank = ref<HTMLElement>()
interface Zug { teil: Liegt; zeiger: number; x0: number; y0: number; x: number; y: number; breite: number; vorher: Liegt[]; aktiv: boolean }
const zug = ref<Zug | null>(null)
let geradeGezogen = false
/** Beim Ablesen darf das Kind die Stücke nur ordnen, nicht wegnehmen */
const ordnet = computed(() => offen.value && jetzt.value.art === 'term')
function greif(e: PointerEvent, b: Brett, teil?: Liegt) {
  geradeGezogen = false
  if (zug.value || !(legt.value || (ordnet.value && teil)) || (e.pointerType === 'mouse' && e.button !== 0)) return
  zug.value = { teil: teil ?? neu(b), zeiger: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, breite: ((bank.value?.clientWidth ?? 0) * latteBreite([b])) / 100, vorher: [...liegt.value], aktiv: false }
}
function schieb(e: PointerEvent) {
  const z = zug.value
  if (!z || e.pointerId !== z.zeiger) return
  z.x = e.clientX; z.y = e.clientY
  if (!z.aktiv) {
    if (Math.hypot(z.x - z.x0, z.y - z.y0) < 6) return
    z.aktiv = true; tipp.value = ''
    ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
  }
  const flaeche = bank.value?.getBoundingClientRect()
  if (!flaeche) return
  const andere = liegt.value.filter((x) => x.id !== z.teil.id)
  const drauf = ordnet.value || (z.y > flaeche.top - 36 && z.y < flaeche.bottom + 24 && z.x > flaeche.left - 24 && z.x < flaeche.right + 24)
  const passt = latteBreite([...andere.map((x) => x.b), z.teil.b]) <= 100
  tipp.value = drauf && !passt ? ZU_LANG : ''
  if (!drauf || !passt) { if (andere.length !== liegt.value.length) liegt.value = andere; return }
  /* Platz suchen: vor dem ersten Stück, dessen Mitte rechts vom Zeiger liegt */
  const stelle = ((z.x - flaeche.left) / flaeche.width) * 100
  let bis = 0, platz = 0
  for (const x of andere) { const w = latteBreite([x.b]); if (stelle < bis + w / 2) break; bis += w; platz += 1 }
  if (liegt.value[platz]?.id !== z.teil.id) liegt.value = [...andere.slice(0, platz), z.teil, ...andere.slice(platz)]
}
function lassLos(e: PointerEvent) {
  const z = zug.value
  if (!z || e.pointerId !== z.zeiger) return
  geradeGezogen = z.aktiv
  if (e.type === 'pointercancel' && z.aktiv) liegt.value = z.vorher
  zug.value = null
}
/** Nach dem Ziehen kommt je nach Browser noch ein Klick: der zählt nicht */
function getippt(tun: () => void) { if (geradeGezogen) geradeGezogen = false; else tun() }
function naechste() { zug.value = null; liegt.value = jetzt.value.start.map(neu); term.value = '' }
if (props.start && !alleFertig.value && offen.value && !liegt.value.length && jetzt.value.start.length) naechste()

const kannPruefen = computed(() => offen.value && !zug.value?.aktiv && liegt.value.length > 0 && (!tippt.value || term.value.trim() !== ''))
function sollLatte(): Brett[] {
  /* Die kurzen Stücke so wählen, dass sie genau aufgehen */
  const a = jetzt.value, [x, y = 0] = props.daten.stuecke
  for (let j = 0; j * y <= (a.kurz ?? 0) && j < 9; j++) { const rest = (a.kurz ?? 0) - j * y; if (rest % x === 0) return [...Array.from({ length: a.lang ?? 0 }, () => 0), ...Array.from({ length: rest / x }, () => x), ...Array.from({ length: j }, () => y)] }
  return []
}
function loesen() {
  const a = jetzt.value
  if (a.art === 'term') term.value = latteTerm(a.lang!, a.kurz!)
  else if (a.art === 'eigene') {
    if (!genug.value) liegt.value = [...Array.from({ length: props.daten.mindestens.lang }, () => 0), ...Array.from({ length: props.daten.mindestens.kurz }, (_, i) => props.daten.stuecke[i % props.daten.stuecke.length])].map(neu)
    term.value = latteTerm(langeVon(bretter.value), kurzeVon(bretter.value))
    eigen.value = term.value
  } else liegt.value = sollLatte().map(neu)
}
const genug = computed(() => langeVon(bretter.value) >= props.daten.mindestens.lang && bretter.value.filter((b) => b > 0).length >= props.daten.mindestens.kurz)
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value, l = langeVon(bretter.value), k = kurzeVon(bretter.value)
  if (!tippt.value) {
    if (l === a.lang && k === a.kurz) f.richtig()
    else f.falsch(l !== a.lang ? `In der Latte ${l === 1 ? 'liegt 1 langes Brett' : `liegen ${l || 'keine'} lange${l ? '' : 'n'} Bretter`}. Was sagt der Term dazu?` : `Die langen Bretter stimmen. Die kurzen Stücke sind zusammen ${k}\u00a0cm lang. Das passt noch nicht.`, loesen)
    return
  }
  if (a.art === 'eigene' && !genug.value) { tipp.value = 'Deine Latte braucht noch mehr Stücke. Lies den Auftrag nochmals.'; return }
  if (termGleich(term.value, latteTerm(l, k))) { if (a.art === 'eigene') eigen.value = latteTerm(l, k); f.richtig() }
  else f.falsch(k > 0 && termGleich(term.value, `${l + k}n`) ? 'Lange Bretter und Zentimeter kannst du nicht zusammenzählen. Du weisst ja nicht, wie lang n ist.' : a.tipp, loesen)
}
const ANLEITUNG = { bauen: 'Ziehe die Bretter auf die Werkbank.', term: 'Du darfst die Stücke verschieben und ordnen.', verbessern: 'Ziehe weg, was zu viel ist. Hole, was fehlt.', eigene: 'Ziehe die Bretter auf die Werkbank.' }
/** Unter der Latte steht ihre Länge erst, wenn das Kind sie gefunden hat */
const masszahl = computed(() => (rede.value >= 2 && ausgang.value[Math.min(nr.value, aufgaben.length - 1)] !== 'offen' && liegt.value.length ? `${latteTerm(langeVon(bretter.value), kurzeVon(bretter.value))} cm` : '? cm'))
standMelden(() => ({ ...f.stand(), liegt: bretter.value, term: term.value, eigen: eigen.value }), (s) => emit('stand', s))
/** Für die Lehrperson: legt die Latte oder trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st la">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild la__bild" :class="{ 'la__bild--zieht': zug?.aktiv }" :aria-label="daten.bildText" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
      <div class="la__vorrat" role="group" aria-label="Vorrat">
        <button v-for="b in vorrat" :key="b" type="button" class="la__sorte" :class="{ 'la__sorte--an': legt }" :disabled="!legt" :aria-label="b ? `Kurzes Stück mit ${b} cm legen` : 'Langes Brett mit n cm legen'" @pointerdown="greif($event, b)" @click="getippt(() => lege(b))">
          <span class="la__brett" :class="b ? 'la__brett--kurz' : 'la__brett--lang'" :style="{ '--laenge': b ? b * BREITE_CM : BREITE_N }"><i /></span>
          <span>{{ b ? 'kurzes Stück' : 'langes Brett' }} <b>{{ cm(b) }}</b></span>
        </button>
      </div>
      <div ref="bank" class="la__bank" :class="{ 'st-wackel': wackeln }">
        <p v-if="!liegt.length" class="la__leer">{{ legt ? 'Ziehe Bretter hierher' : 'Hier entsteht die Latte' }}</p>
        <TransitionGroup v-else name="la-legen" tag="div" class="la__latte" @before-leave="vorWeg">
          <button v-for="x in liegt" :key="x.id" type="button" class="la__brett" :class="[x.b ? 'la__brett--kurz' : 'la__brett--lang', { 'la__brett--platz': zug?.aktiv && zug.teil.id === x.id }]" :style="{ width: breite(x.b) }" :disabled="!legt && !ordnet" :aria-label="`${x.b ? `Kurzes Stück, ${x.b} cm` : 'Langes Brett, n cm'}${legt ? ', wegnehmen' : ''}`" @pointerdown="greif($event, x.b, x)" @click="getippt(() => nimm(x.id))"><i /><b>{{ x.b || 'n' }}</b></button>
        </TransitionGroup>
        <div class="la__mass" :class="{ 'la__mass--da': liegt.length }"><span :style="{ width: `${latteBreite(bretter)}%` }"><b>{{ masszahl }}</b></span></div>
      </div>
    </section>
    <Teleport to="body">
      <span v-if="zug?.aktiv" class="la__brett la__hand" :class="zug.teil.b ? 'la__brett--kurz' : 'la__brett--lang'" :style="{ width: `${zug.breite}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true"><i /><b>{{ zug.teil.b || 'n' }}</b></span>
    </Teleport>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.art === 'eigene' ? `Deine Latte ist ${eigen} cm lang.` : a.danach }}</p>
        <template v-else-if="i === nr">
          <p class="st-satz">{{ ANLEITUNG[a.art] }}</p>
          <p v-if="tippt" class="st-satz">Länge in cm: <input v-model="term" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="12" aria-label="Term für die Länge" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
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
.la__bild { display: flex; flex-direction: column; gap: 22px; container-type: inline-size; }
.la__vorrat { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.la__sorte { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 8px; min-width: 140px; padding: 14px 14px 10px; border: 2px solid var(--aufg-chip-rand); border-radius: var(--radius); background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 16px; font-weight: 600; }
.la__sorte b { font-size: 18px; font-weight: 800; white-space: nowrap; color: var(--aufg-gold-text); }
.la__sorte--an { border-color: var(--aufg-gold-1); }
.la__sorte .la__brett { width: calc(var(--laenge) * 1cqw); height: 26px; }
/* Ein Brett: ruhige Fläche mit feiner Maserung */
.la__brett { position: relative; flex: none; display: grid; place-items: center; height: 56px; padding: 0; box-sizing: border-box; overflow: hidden; border: 1.5px solid var(--aufg-gold-rand); border-radius: 5px; color: var(--farbe-kopf); font: inherit; font-size: 24px; line-height: 1; }
.la__brett b { position: relative; }
.la__brett i { position: absolute; inset: 0; opacity: 0.22; background: linear-gradient(180deg, transparent 12%, currentColor 12% 15%, transparent 15% 86%, currentColor 86% 89%, transparent 89%); }
.la__brett--lang { background: var(--st-jedes); }
.la__brett--kurz { background: var(--st-einmal); color: var(--aufg-frage-text); font-size: 20px; }
.la__sorte--an, .la__latte .la__brett:not(:disabled) { cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
/* Beim Ziehen: Das Brett folgt der Hand, in der Latte zeigt eine Lücke, wohin es kommt */
.la__hand { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; box-shadow: var(--knopf-kopf-schatten); }
.la__latte .la__brett--platz { opacity: 0.4; border-style: dashed; }
.la__bild--zieht, .la__bild--zieht * { cursor: grabbing !important; }
.la__bild--zieht .la__bank { border-radius: 8px; outline: 2px dashed var(--aufg-gold-rand); outline-offset: 6px; }
.la__bild--zieht .la__leer { border-color: transparent; }
.la__bild--zieht .la-legen-enter-active, .la__bild--zieht .la-legen-leave-active { transition: none; }
.la__bild--zieht .la-legen-leave-active { display: none; }
.la__bank { display: flex; flex-direction: column; justify-content: flex-end; min-height: 116px; }
.la__leer { display: grid; place-items: center; box-sizing: border-box; height: 56px; margin: 0; border: 2px dashed var(--aufg-gold-rand); border-radius: 8px; font-size: 17px; font-weight: 600; color: var(--aufg-text-leise); }
.la__latte { position: relative; display: flex; height: 56px; }
.la__mass { display: flex; height: 46px; margin-top: 10px; border-top: 6px solid var(--st-einmal); }
.la__mass:not(.la__mass--da) span { visibility: hidden; }
.la__mass span { position: relative; box-sizing: border-box; min-width: 64px; height: 14px; margin-top: 6px; border: solid var(--aufg-gold-text); border-width: 0 2px 2px; text-align: center; transition: width 0.3s ease-out; }
.la__mass b { position: absolute; left: 50%; top: 3px; padding: 0 8px; transform: translateX(-50%); background: color-mix(in srgb, var(--aufg-frage-text) 6%, var(--st-tafel)); font-size: 19px; white-space: nowrap; color: var(--aufg-gold-text); }
.la-legen-enter-active { transition: transform 0.35s cubic-bezier(0.3, 0, 0.6, 1), opacity 0.2s; }
.la-legen-enter-from { transform: translateY(-60px); opacity: 0; }
.la-legen-leave-active { position: absolute; transition: transform 0.3s ease-in, opacity 0.3s; }
.la-legen-leave-to { transform: translateY(-60px); opacity: 0; }
.la-legen-move { transition: transform 0.3s ease-out; }
@media (max-width: 760px) {
  .la__bild { gap: 16px; }
  .la__vorrat { gap: 8px; flex-wrap: nowrap; }
  .la__sorte { flex: 1 1 0; min-width: 0; padding: 10px 4px 8px; font-size: 14px; }
  .la__sorte span:last-child { display: flex; flex-direction: column; }
  .la__brett { font-size: 20px; }
  .la__brett--kurz { font-size: 16px; }
}
@media (prefers-reduced-motion: reduce) { .la-legen-enter-active, .la-legen-leave-active, .la-legen-move, .la__mass span { transition: none; } }
</style>

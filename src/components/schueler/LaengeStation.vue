<script setup lang="ts">
/* Station «Die Länge ändern» (Lektion «Terme umformen», Schritt 1): Am Griff ziehen ändert n. Alle langen Bretter wachsen gleich mit, das kurze Stück bleibt. */
import { computed, ref } from 'vue'
import { latteTerm, type Laenge } from '../../api/lernenL4'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Laenge; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { zahl.value = '' } })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const d = props.daten
const n = ref(f.z('n', 3))
const zahl = ref(f.z('zahl', ''))
const teil = (cm: number) => `${(cm / d.bis) * 100}%`
const summe = computed(() => d.lang * n.value + d.kurz)
const striche = Array.from({ length: d.bis + 1 }, (_, i) => i)
const darfZiehen = computed(() => sichtbar(2) && (rede.value < 2 || offen.value))

/* ---------- Ziehen am Ende des ersten langen Bretts ---------- */
const strecke = ref<HTMLElement>()
const zieht = ref(false)
function setze(x: number) { const neu = Math.max(1, Math.min(d.nMax, x)); if (neu !== n.value) { n.value = neu; tipp.value = '' } }
function greif(e: PointerEvent) { if (!darfZiehen.value) return; zieht.value = true; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId) }
function schieb(e: PointerEvent) {
  const r = strecke.value?.getBoundingClientRect()
  if (zieht.value && r) setze(Math.round(((e.clientX - r.left) / r.width) * d.bis))
}
function taste(e: KeyboardEvent) {
  const schritt = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0
  if (schritt && darfZiehen.value) { e.preventDefault(); setze(n.value + schritt) }
}

function eintippen(e: Event) { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); zahl.value = el.value; tipp.value = '' }
const kannPruefen = computed(() => offen.value && (jetzt.value.art === 'suche' || zahl.value !== ''))
function loesen() {
  const a = jetzt.value
  if (a.art === 'suche') n.value = a.richtig
  else { if (a.art === 'wert') n.value = a.n!; zahl.value = String(a.richtig) }
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'suche') {
    if (n.value === a.richtig) f.richtig()
    else f.falsch(`Die Latte ist noch zu ${summe.value > a.ziel! ? 'lang' : 'kurz'}. Vergleiche ihr Ende mit der gelben Marke.`, loesen)
    return
  }
  if (Number(zahl.value) === a.richtig) { if (a.art === 'wert') n.value = a.n!; f.richtig(); return }
  /* 2n bei n = 6 als «26» gelesen, oder das kurze Stück vergessen */
  const v = Number(zahl.value)
  f.falsch(a.n && v === Number(`${d.lang}${a.n}`) + d.kurz ? `${d.lang}n heisst nicht ${d.lang}${a.n}. Es bedeutet ${d.lang} ⋅ n.`
    : a.n && v === d.lang * a.n ? 'Das sind nur die langen Bretter. Was gehört noch zur Latte?'
      : a.art === 'wert' && n.value !== a.n ? `Stelle mit dem Griff zuerst n = ${a.n} ein.` : a.tipp, loesen)
}
const masszahl = computed(() => (rede.value >= 2 && nr.value < aufgaben.length && ausgang.value[nr.value] !== 'offen' && jetzt.value.art !== 'mehr' && jetzt.value.art !== 'kopf' ? `${summe.value} cm` : `${latteTerm(d.lang, d.kurz)} cm`))
standMelden(() => ({ ...f.stand(), n: n.value, zahl: zahl.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st lg-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild lg" :aria-label="daten.bildText">
      <p class="lg__n">n = <b>{{ n }}</b></p>
      <div ref="strecke" class="lg__strecke" :class="{ 'lg__strecke--zieht': zieht }">
        <div class="lg__latte">
          <span v-for="k in d.lang" :key="k" class="st-brett st-brett--lang" :style="{ width: teil(n) }"><i /><b>n</b></span>
          <span class="st-brett st-brett--kurz" :style="{ width: teil(d.kurz) }"><i /><b>{{ d.kurz }}</b></span>
        </div>
        <button
          type="button" class="lg__griff" :style="{ left: teil(n) }" :disabled="!darfZiehen" role="slider" aria-label="Länge n in Zentimetern" :aria-valuemin="1" :aria-valuemax="d.nMax" :aria-valuenow="n"
          @pointerdown="greif" @pointermove="schieb" @pointerup="zieht = false" @pointercancel="zieht = false" @keydown="taste"
        ><i /></button>
        <div class="lg__stab" aria-hidden="true">
          <i v-for="x in striche" :key="x" :class="{ 'lg__fuenf': x % 5 === 0 }" :style="{ left: teil(x) }"><span v-if="x % 5 === 0">{{ x }}</span></i>
          <em v-if="rede >= 2 && !alleFertig && jetzt.ziel" :style="{ left: teil(jetzt.ziel) }" />
        </div>
      </div>
      <p class="lg__summe">Ganze Latte: <b>{{ masszahl }}</b></p>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'suche'" class="st-satz">Ziehe am gelben Griff.</p>
          <p v-else class="st-satz">{{ a.vor }} <input :value="zahl" class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" maxlength="4" aria-label="Länge in Zentimetern" @input="eintippen" @keydown.enter.prevent="pruefen" /> {{ a.nach }}</p>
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
.lg { display: flex; flex-direction: column; gap: 12px; }
.lg__n { align-self: center; margin: 0; padding: 6px 20px; border: 2px solid var(--aufg-gold-rand); border-radius: var(--radius); background: var(--st-tafel); font-size: 22px; font-weight: 700; color: var(--aufg-frage-text); }
.lg__n b { display: inline-block; min-width: 1ch; font-weight: 800; color: var(--aufg-gold-text); }
.lg__strecke { position: relative; margin: 30px 10px 0; }
.lg__latte { display: flex; }
.lg__latte .st-brett { min-width: 0; transition: width 0.16s ease-out; }
/* Griff: gelber Strich am Ende des ersten langen Bretts, mit grosser Fläche für den Finger */
.lg__griff { position: absolute; top: -34px; width: 48px; height: 96px; margin-left: -24px; padding: 0; border: 0; background: none; cursor: grab; touch-action: none; transition: left 0.16s ease-out; }
.lg__griff i { position: absolute; left: 22px; top: 30px; bottom: 0; width: 4px; border-radius: 2px; background: var(--aufg-gold-1); }
.lg__griff::before { content: '↔'; position: absolute; left: 7px; top: 0; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: var(--aufg-gold-1); color: var(--farbe-kopf); font-size: 20px; font-weight: 800; line-height: 1; }
.lg__griff:disabled { opacity: 0.45; cursor: default; }
.lg__strecke--zieht .lg__griff { cursor: grabbing; }
.lg__stab { position: relative; height: 40px; margin-top: 8px; border-top: 3px solid var(--aufg-text-leise); }
.lg__stab i { position: absolute; top: 0; width: 1px; height: 6px; background: var(--aufg-text-leise); }
.lg__stab .lg__fuenf { width: 2px; height: 11px; }
.lg__stab span { position: absolute; top: 13px; left: 50%; transform: translateX(-50%); font-size: 15px; font-style: normal; font-weight: 700; color: var(--aufg-text-leise); }
.lg__stab em { position: absolute; top: -76px; width: 0; height: 84px; border-left: 3px dashed var(--aufg-gold-1); }
.lg__summe { margin: 0; text-align: center; font-size: 18px; font-weight: 600; color: var(--aufg-text-leise); }
.lg__summe b { font-size: 21px; color: var(--aufg-gold-text); }
@media (prefers-reduced-motion: reduce) { .lg__latte .st-brett, .lg__griff { transition: none; } }
</style>

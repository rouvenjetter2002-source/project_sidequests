<script setup lang="ts">
/* Station «Absägen» (Lektion «Terme umformen», Schritt 3): An jedem Ende der Latte sitzt eine Säge. Das Kind zieht sie zur Mitte und schreibt den Rest als Term. */
import { computed, ref } from 'vue'
import { kurzTerm, pruefeKurz, type Saege } from '../../api/lernenL4'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Saege; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
/** Schon abgesägt: links lange Bretter, rechts Zentimeter */
const ab = ref<{ lang: number; kurz: number }>(f.z('ab', { lang: 0, kurz: 0 }))
const term = ref(f.z('term', ''))
function naechste() { ab.value = { lang: 0, kurz: 0 }; term.value = '' }
const mitLatte = computed(() => jetzt.value.art !== 'kopf')

/* ---------- Sägen ziehen: Ein langes Brett ist so breit gezeichnet wie 3 cm ---------- */
const N_BREIT = 3
const ganz = computed(() => jetzt.value.ganz)
const einheiten = computed(() => ganz.value.lang * N_BREIT + ganz.value.kurz)
const links = computed(() => `${((ab.value.lang * N_BREIT) / einheiten.value) * 100}%`)
const rechts = computed(() => `${((einheiten.value - ab.value.kurz) / einheiten.value) * 100}%`)
const latte = ref<HTMLElement>()
const zieht = ref<'lang' | 'kurz' | ''>('')
const darf = computed(() => (rede.value < 2 ? sichtbar(2) : offen.value && mitLatte.value))
function setze(w: 'lang' | 'kurz', x: number) { ab.value[w] = Math.max(0, Math.min(ganz.value[w], x)); tipp.value = '' }
function greif(e: PointerEvent, w: 'lang' | 'kurz') { if (!darf.value) return; zieht.value = w; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId) }
function schieb(e: PointerEvent) {
  const r = latte.value?.getBoundingClientRect()
  if (!zieht.value || !r) return
  const x = ((e.clientX - r.left) / r.width) * einheiten.value
  setze(zieht.value, Math.round(zieht.value === 'lang' ? x / N_BREIT : einheiten.value - x))
}
function taste(e: KeyboardEvent, w: 'lang' | 'kurz') {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (d && darf.value) { e.preventDefault(); setze(w, ab.value[w] + (w === 'lang' ? d : -d)) }
}
const SAEGEN = [{ w: 'lang' as const, name: 'Säge links: lange Bretter absägen' }, { w: 'kurz' as const, name: 'Säge rechts: Zentimeter absägen' }]

const kannPruefen = computed(() => offen.value && term.value.trim() !== '')
function loesen() { ab.value = { ...jetzt.value.ab }; term.value = kurzTerm(jetzt.value.antwort) }
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (mitLatte.value && (ab.value.lang !== a.ab.lang || ab.value.kurz !== a.ab.kurz)) {
    const w = ab.value.lang !== a.ab.lang ? 'lang' : 'kurz'
    f.falsch(`An der ${w === 'lang' ? 'linken' : 'rechten'} Säge ist es noch zu ${ab.value[w] > a.ab[w] ? 'viel' : 'wenig'}. Lies die Aufgabe nochmals.`, loesen)
    return
  }
  const p = pruefeKurz(term.value, a.antwort)
  if (p.ok) f.richtig()
  else if (p.fast) tipp.value = p.tipp
  else f.falsch(p.tipp, loesen)
}
standMelden(() => ({ ...f.stand(), ab: ab.value, term: term.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st sa-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild sa" :aria-label="daten.bildText">
      <div v-if="mitLatte" class="sa__bank">
        <div ref="latte" class="sa__latte">
          <span v-for="k in ganz.lang" :key="`${nr}n${k}`" class="st-brett st-brett--lang" :class="{ 'sa__weg': k <= ab.lang }" :style="{ flexGrow: N_BREIT }"><i /><b>n</b></span>
          <span v-for="k in ganz.kurz" :key="`${nr}z${k}`" class="st-brett st-brett--kurz" :class="{ 'sa__weg': k > ganz.kurz - ab.kurz, 'sa__fuenf': k === 5 && ganz.kurz > 5 }"><i /></span>
          <button
            v-for="s in SAEGEN" :key="s.w" type="button" class="sa__saege" :class="{ 'sa__saege--zieht': zieht === s.w }" :style="{ left: s.w === 'lang' ? links : rechts }" :disabled="!darf" role="slider" :aria-label="s.name" :aria-valuemin="0" :aria-valuemax="ganz[s.w]" :aria-valuenow="ab[s.w]"
            @pointerdown="greif($event, s.w)" @pointermove="schieb" @pointerup="zieht = ''" @pointercancel="zieht = ''" @keydown="taste($event, s.w)"
          >
            <svg viewBox="0 0 44 132" aria-hidden="true"><path class="sa__blatt" d="M18 34H24V128L20 128 14 122 18 116 14 110 18 104 14 98 18 92 14 86 18 80 14 74 18 68 14 62 18 56 14 50 18 44Z" /><circle cx="22" cy="20" r="17" /><path class="sa__pfeil" d="M12 20H32M16 15 11 20 16 25M28 15 33 20 28 25" /></svg>
          </button>
        </div>
      </div>
      <p v-else class="sa__rechnung">{{ jetzt.rechnung }}</p>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p class="st-satz">{{ a.art === 'weg' ? 'Abgesägt in cm:' : `${a.rechnung} =` }} <input v-model="term" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14" aria-label="Dein Term" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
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
.sa { display: grid; align-items: center; min-height: 190px; }
.sa__bank { padding: 58px 22px 34px; }
.sa__latte { position: relative; display: flex; }
.sa__latte .st-brett { flex: 1 1 0; min-width: 0; transition: transform 0.35s ease-in, opacity 0.35s; }
.sa__latte .sa__fuenf { border-right-width: 4px; }
/* Abgesägtes fällt ein Stück hinunter und wird blass, bleibt aber zählbar */
.sa__latte .sa__weg { transform: translateY(20px) rotate(-1.5deg); opacity: 0.35; }
.sa__saege { position: absolute; top: -48px; width: 44px; height: 132px; margin: 0; padding: 0; border: 0; background: none; transform: translateX(-50%); transition: left 0.12s ease-out; cursor: ew-resize; touch-action: none; }
.sa__saege svg { display: block; width: 100%; height: 100%; }
.sa__saege circle { fill: var(--aufg-gold-1); }
.sa__blatt { fill: var(--aufg-gold-1); stroke: var(--farbe-kopf); stroke-width: 1; }
.sa__pfeil { fill: none; stroke: var(--farbe-kopf); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.sa__saege:disabled { opacity: 0.5; cursor: default; }
.sa__saege--zieht { z-index: 1; }
.sa__rechnung { margin: 0; text-align: center; font-size: 28px; font-weight: 800; color: var(--aufg-frage-text); }
@media (max-width: 760px) { .sa__bank { padding-inline: 14px; } .sa__latte .st-brett { font-size: 18px; } .sa__rechnung { font-size: 24px; } }
@media (prefers-reduced-motion: reduce) { .sa__latte .st-brett, .sa__saege { transition: none; } }
</style>

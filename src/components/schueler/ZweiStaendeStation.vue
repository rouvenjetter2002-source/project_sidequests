<script setup lang="ts">
/* Station «Zwei Stände» (Lektion «Terme im Alltag», Schritt 4): Das Kind rechnet für jede Person beide Preise aus
   und schickt sie zum günstigeren Stand (oder sagt, dass beide gleich viel kosten). */
import { computed, ref } from 'vue'
import type { ZweiStaende, Tarif } from '../../api/lernenL1'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import WareBild from './WareBild.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: ZweiStaende; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten
const aufgaben = d.kunden
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { preise.value = ['', '']; wahl.value = null } })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
function ziffern(e: Event): string { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); tipp.value = ''; return el.value }
const tarifTerm = (t: Tarif) => `${t.preis}n${t.grund ? `+${t.grund}` : ''}`
const kostet = (t: Tarif, n: number) => t.preis * n + t.grund
const preise = ref<string[]>(f.z('preise', ['', '']))
/** 0 und 1 = Stand, 2 = beide gleich teuer */
const wahl = ref<number | null>(f.z<number | null>('wahl', null))
const richtigeWahl = (n: number) => { const [a, b] = d.staende.map((t) => kostet(t, n)); return a === b ? 2 : a < b ? 0 : 1 }
const jetzt = computed(() => d.kunden[Math.min(nr.value, d.kunden.length - 1)])
/** Wer schon bedient ist, steht bei diesem Stand */
const beiStand = (k: number) => d.kunden.filter((x, i) => ausgang.value[i] !== 'offen' && richtigeWahl(x.n) === k)
const kannPruefen = computed(() => offen.value && preise.value.every((x) => x !== '') && wahl.value !== null)
function loesen() { preise.value = d.staende.map((t) => String(kostet(t, jetzt.value.n))); wahl.value = richtigeWahl(jetzt.value.n) }
function pruefen() {
  if (!kannPruefen.value) return
  const n = jetzt.value.n
  const falsch = d.staende.findIndex((t, i) => preise.value[i] !== String(kostet(t, n)))
  if (falsch >= 0) f.falsch(`Der Preis bei ${d.staende[falsch].name} stimmt nicht. ${jetzt.value.tipp}`, loesen)
  else if (wahl.value !== richtigeWahl(n)) f.falsch('Beide Preise stimmen. Vergleiche sie nochmals.', loesen)
  else f.richtig()
}
standMelden(() => ({ ...f.stand(), preise: preise.value, wahl: wahl.value }), (s) => emit('stand', s))
/** Für die Lehrperson: setzt die richtige Antwort ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st zs">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild zs__bild" :aria-label="daten.bildText">
      <div v-for="(t, k) in daten.staende" :key="k" class="zs__stand">
        <span class="zs__dach" aria-hidden="true"><i v-for="i in 7" :key="i" /></span>
        <div class="zs__theke">
          <b class="zs__name">{{ t.name }}</b>
          <span class="zs__ware"><WareBild :bild="daten.ware.bild" /></span>
          <span class="zs__schild">{{ tarifTerm(t) }}<small>Franken</small></span>
        </div>
        <span class="zs__leute"><small>Hier bestellen:</small>{{ beiStand(k).map((x) => x.name).join(', ') || '–' }}</span>
      </div>
      <p class="zs__beide">Egal, wo: {{ beiStand(2).map((x) => x.name).join(', ') || '–' }}</p>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ i === 0 ? daten.auftrag : a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="i === 0" class="st-satz">{{ a.text }}</p>
          <div class="zs__felder">
            <label v-for="(t, k) in daten.staende" :key="k">{{ t.name }}: <input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Preis in Franken" :value="preise[k]" @input="preise[k] = ziffern($event)" @keydown.enter.prevent="pruefen" /> Fr.</label>
          </div>
          <div class="zs__wahl" role="radiogroup" aria-label="Wo ist es günstiger?">
            <button v-for="(t, k) in [daten.staende[0].name, daten.staende[1].name, 'gleich teuer']" :key="t" type="button" class="zs__knopf" :class="{ 'zs__knopf--an': wahl === k }" role="radio" :aria-checked="wahl === k" @click="wahl = k; tipp = ''">{{ k < 2 ? `Zu ${t}` : 'Beide gleich' }}</button>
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
.zs__bild { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 24px; max-width: none; }
.zs__stand { display: flex; flex-direction: column; align-items: center; gap: 0; min-width: 0; }
.zs__dach { position: relative; z-index: 1; display: flex; width: 100%; max-width: 260px; }
.zs__dach i { flex: 1; height: 26px; border-radius: 0 0 9px 9px; background: var(--st-markise); }
.zs__dach i:nth-child(even) { background: var(--aufg-gold-text); }
.zs__stand:nth-child(2) .zs__dach i:nth-child(odd) { background: var(--aufg-antwort-c-2); }
.zs__theke { display: flex; flex-direction: column; align-items: center; gap: 6px; width: calc(100% - 20px); max-width: 236px; margin-top: -10px; padding: 18px 8px 12px; box-sizing: border-box; border: 1px solid var(--aufg-chip-rand); border-radius: 0 0 var(--radius) var(--radius); background: var(--st-tafel); }
.zs__name { font-size: 19px; }
.zs__ware { width: 64px; height: 64px; }
.zs__schild { display: flex; flex-direction: column; align-items: center; min-width: 110px; padding: 6px 10px; box-sizing: border-box; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-frage-text); font-size: 24px; font-weight: 800; line-height: 1.15; }
.zs__schild small { font-size: 14px; font-weight: 600; }
.zs__leute { display: flex; flex-direction: column; min-height: 44px; text-align: center; margin-top: 6px; font-size: 16px; font-weight: 700; color: var(--aufg-gold-text); }
.zs__leute small { font-size: 15px; font-weight: 600; color: var(--aufg-text-leise); }
.zs__beide { grid-column: 1 / -1; min-height: 22px; margin: 0; text-align: center; font-size: 16px; font-weight: 700; color: var(--aufg-gold-text); }
.zs__felder { display: flex; flex-wrap: wrap; gap: 8px 28px; font-size: 18px; font-weight: 600; }
.zs__wahl { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
.zs__knopf { flex: 1 1 0; min-height: 48px; padding: 0 18px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.zs__knopf--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
@media (max-width: 760px) { .zs__bild { gap: 8px 12px; } .zs__wahl { flex-direction: column; gap: 8px; } .zs__knopf { flex: none; } .zs__schild { min-width: 92px; font-size: 21px; } }
</style>

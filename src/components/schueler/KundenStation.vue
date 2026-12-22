<script setup lang="ts">
/* Station «Was kostet das?» (Lektion «Terme im Alltag», Schritt 3): Kundinnen und Kunden stehen Schlange. Das Kind findet im Satz die Anzahl,
   setzt sie für n ein (antippen oder eintippen) und rechnet den Preis aus. */
import { computed, ref } from 'vue'
import type { Kunden } from '../../api/lernenL1'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import WareBild from './WareBild.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Kunden; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten
const aufgaben = d.kunden
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { anzahl.value = ''; preis.value = '' } })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
function ziffern(e: Event): string { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); tipp.value = ''; return el.value }
const anzahl = ref(f.z('anzahl', ''))
const preis = ref(f.z('preis', ''))
const p = d.ware.preis
const jetzt = computed(() => d.kunden[Math.min(nr.value, d.kunden.length - 1)])
const kannPruefen = computed(() => offen.value && anzahl.value !== '' && preis.value !== '')
const soll = (k: Kunden['kunden'][number]) => p * k.n + d.grund
function nimm(z: number) { if (offen.value && jetzt.value.antippen) { anzahl.value = String(z); tipp.value = '' } }
function loesen() { anzahl.value = String(jetzt.value.n); preis.value = String(soll(jetzt.value)) }
function pruefen() {
  if (!kannPruefen.value) return
  const k = jetzt.value, n = Number(anzahl.value), x = Number(preis.value)
  if (n === k.n && x === soll(k)) f.richtig()
  else f.falsch(n !== k.n ? k.tipp : x === p * n ? 'Die Lieferung fehlt noch.' : x === (p + d.grund) * n ? 'Die Lieferung bezahlt man nur einmal, nicht für jedes Stück.' : 'Die Anzahl stimmt. Rechne nochmals: zuerst ⋅, dann +.', loesen)
}
standMelden(() => ({ ...f.stand(), anzahl: anzahl.value, preis: preis.value }), (s) => emit('stand', s))
/** Für die Lehrperson: setzt die richtige Antwort ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st ku">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild ku__bild" :aria-label="daten.bildText">
      <div class="ku__schild"><span class="ku__ware"><WareBild :bild="daten.ware.bild" /></span><span>n {{ daten.ware.viele }} mit Lieferung:</span><b>{{ p }}n+{{ daten.grund }} Franken</b></div>
      <div class="ku__reihe">
        <div v-for="(k, i) in daten.kunden" :key="k.name" class="ku__person" :class="{ 'ku__person--jetzt': i === nr, 'ku__person--weg': i < nr }">
          <span class="ku__kopf" /><span class="ku__koerper" /><small>{{ i < nr ? '✓' : k.name }}</small>
        </div>
      </div>
      <p class="ku__blase">«<template v-for="(t, i) in jetzt.sagt" :key="i"><button v-if="typeof t === 'number' && jetzt.antippen" type="button" class="ku__zahl" :class="{ 'ku__zahl--an': anzahl === String(t) }" :disabled="!offen" @click="nimm(t)">{{ t }}</button><template v-else>{{ t }}</template></template>»</p>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ i === 0 ? daten.auftrag : `Was bezahlt ${a.name}?` }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p class="st-satz">{{ a.text }}</p>
          <p class="st-satz ku__rechnung">{{ p }} ⋅ <b v-if="a.antippen" class="ku__platz" :class="{ 'ku__platz--leer': anzahl === '' }">{{ anzahl || 'n' }}</b><input v-else class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Anzahl für n" placeholder="n" :value="anzahl" @input="anzahl = ziffern($event)" /> + {{ daten.grund }} = <input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Preis in Franken" :value="preis" @input="preis = ziffern($event)" @keydown.enter.prevent="pruefen" /> Franken</p>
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
.ku__bild { display: flex; flex-direction: column; align-items: center; gap: 14px; }
.ku__schild { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 4px 12px; padding: 8px 16px; border: 4px solid var(--aufg-gold-2); border-radius: 10px; background: var(--farbe-text); color: var(--farbe-kopf); font-size: 18px; text-align: center; }
.ku__schild b { font-size: 24px; }
.ku__ware { width: 36px; height: 36px; }
.ku__reihe { display: flex; justify-content: center; gap: 22px; }
.ku__person { display: flex; flex-direction: column; align-items: center; width: 56px; opacity: 0.45; transition: opacity 0.3s, transform 0.3s; }
.ku__person--jetzt { opacity: 1; transform: scale(1.12); }
.ku__person--weg { opacity: 0.25; }
.ku__kopf { width: 24px; height: 24px; border-radius: 50%; background: var(--aufg-gold-1); }
.ku__koerper { width: 42px; height: 28px; margin-top: 3px; border-radius: 20px 20px 4px 4px; background: var(--aufg-antwort-a-2); }
.ku__person small { margin-top: 3px; font-size: 15px; font-weight: 700; }
.ku__blase { margin: 0; min-height: 84px; width: 100%; max-width: 560px; padding: 12px 16px; box-sizing: border-box; border-radius: 16px; background: var(--farbe-text); color: var(--farbe-kopf); font-size: 19px; font-weight: 600; line-height: 1.7; text-align: center; }
.ku__zahl { margin: 0 2px; padding: 2px 12px; border: 3px solid var(--aufg-gold-2); border-radius: 10px; background: transparent; color: inherit; font: inherit; font-weight: 800; line-height: 1.4; cursor: pointer; }
.ku__zahl--an { background: var(--aufg-gold-1); }
.ku__rechnung { line-height: 3; }
.ku__platz { display: inline-grid; place-items: center; min-width: 48px; height: 44px; padding: 0 8px; border-radius: 10px; background: var(--aufg-gold-1); color: var(--farbe-kopf); }
.ku__platz--leer { background: transparent; border: 3px dashed var(--aufg-gold-rand); color: var(--aufg-gold-text); }
@media (max-width: 760px) { .ku__schild { font-size: 16px; } .ku__schild b { font-size: 21px; } .ku__reihe { gap: 6px; } .ku__person { width: 50px; } .ku__blase { min-height: 132px; padding: 10px; font-size: 17px; } }
@media (prefers-reduced-motion: reduce) { .ku__person { transition: none; } }
</style>

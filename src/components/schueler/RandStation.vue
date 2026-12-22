<script setup lang="ts">
/* Station «Rand oder Fläche?» (Lektion «Rechtecke und Zahlentricks», Schritt 1): im Bild antippen, worauf es ankommt, dann den Term schreiben. */
import { computed, ref } from 'vue'
import { flaecheTerm, flaecheTipp, type RandFlaeche } from '../../api/lernenL5'
import { termGleich } from '../../api/termPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import BeetFigur from './BeetFigur.vue'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: RandFlaeche; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten, aufgaben = d.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { antwort.value = ''; wahl.value = '' } })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const antwort = ref(f.z('antwort', ''))
const wahl = ref<'' | 'rand' | 'flaeche'>(f.z('wahl', ''))
const kannPruefen = computed(() => offen.value && (jetzt.value.art === 'zeigen' ? wahl.value !== '' : antwort.value.trim() !== ''))
/** Bei der Einführung leuchtet, wovon der Satz spricht. Danach leuchtet, was das Kind gewählt hat oder worum es geht */
const hell = computed<'rand' | 'flaeche' | undefined>(() => {
  if (rede.value < 2) return sichtbar(4) ? 'flaeche' : sichtbar(1) ? 'rand' : undefined
  if (alleFertig.value) return undefined
  return jetzt.value.art === 'zeigen' ? wahl.value || undefined : jetzt.value.art === 'term' ? jetzt.value.wo : undefined
})
function zeige(wo: 'rand' | 'flaeche') { if (offen.value && jetzt.value.art === 'zeigen') { wahl.value = wo; tipp.value = '' } }
function loesen() {
  const a = jetzt.value
  if (a.art === 'zeigen') wahl.value = a.wo
  else if (a.art === 'satz') antwort.value = a.danach.replace('Zum Vergleichen: ', '')
  else antwort.value = a.richtig
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value, b = d.beet
  if (a.art === 'zeigen') { if (wahl.value === a.wo) f.richtig(); else f.falsch(a.tipp, loesen); return }
  if (a.art === 'satz') { if (antwort.value.trim().length < 10) { tipp.value = 'Schreibe einen ganzen Satz.'; return } f.richtig(); return }
  if (a.art === 'zahl' ? antwort.value.trim() === a.richtig : termGleich(antwort.value, a.richtig)) { f.richtig(); return }
  f.falsch(a.art === 'zahl' ? a.tipp
    : a.wo === 'flaeche' ? flaecheTipp(antwort.value, b, a.tipp)
      : termGleich(antwort.value, flaecheTerm(b)) ? 'Das ist die Fläche innen. Hier zählst du, was rundherum liegt.'
        : termGleich(antwort.value, `n+${b.kurz + b.breit}`) ? 'Das ist erst der halbe Weg rundherum. Jede Seite gibt es zweimal.' : a.tipp, loesen)
}
const etikett = computed(() => (jetzt.value.wo === 'rand' ? 'Meter:' : 'Quadratmeter:'))
standMelden(() => ({ ...f.stand(), antwort: antwort.value, wahl: wahl.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st rf-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild" :aria-label="d.bildText">
      <BeetFigur :beet="d.beet" :reihen="d.beet.breit" :tippbar="offen && jetzt.art === 'zeigen'" :hell="hell" @tipp="zeige" />
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'zeigen'" class="st-satz">{{ wahl === '' ? 'Tippe auf den Rand oder in das Beet.' : wahl === 'rand' ? 'Gewählt: der Rand' : 'Gewählt: die Fläche' }}</p>
          <textarea v-else-if="a.art === 'satz'" v-model="antwort" class="st-textfeld" rows="3" maxlength="300" placeholder="Schreibe hier einen Satz." aria-label="Dein Satz" @input="tipp = ''" />
          <p v-else class="st-satz">{{ etikett }} <input v-model="antwort" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" :inputmode="a.art === 'zahl' ? 'numeric' : 'text'" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14" :aria-label="etikett" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
          <div class="st-knoepfe">
            <button type="button" class="st-knopf" :disabled="!kannPruefen" @click="pruefen">{{ a.art === 'satz' ? 'Vergleichen' : 'Prüfen' }}</button>
            <button v-if="a.hinweise.length" type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= a.hinweise.length" @click="f.hinweis">Hinweis</button>
          </div>
        </template>
        <p v-if="i === nr && hinweisNr > 0 && ausgang[i] === 'offen'" class="st-meldung st-meldung--hinweis">{{ hinweisText }}</p>
        <p v-if="i === nr && tipp" :key="tipp" class="st-meldung st-meldung--tipp">{{ tipp }}</p>
      </section>
      <p v-if="alleFertig" class="st-meldung st-meldung--lob">{{ d.lob }}</p>
    </template>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

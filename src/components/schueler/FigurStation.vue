<script setup lang="ts">
/* Stationen der 2. Sek, Lektion «Flächen und Volumen». Schritt 1 (Umfang): den Rand abfahren, fehlende Seiten finden, Ecken wegnehmen, einen Garten passend zum Zaun ziehen.
   Auf schwer schreibt das Kind auch einen eigenen Satz (keine Note). */
import { computed, ref } from 'vue'
import { figurTipp, gangTerm, zaunBei, type FigurBilder, type FigurStation } from '../../api/lernenSek2L4'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import { bereinigeTermFeld } from '../../api/termEingabe'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import FigurFeld from './FigurFeld.vue'
import StationFortschritt from './StationFortschritt.vue'

const props = defineProps<{ daten: FigurStation; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => leeren() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
/** Die Sätze gelten so lange, bis eine Aufgabe neue bringt */
const redeText = computed(() => aufgaben.slice(0, nr.value + 1).reduce((t, a) => a.rede ?? t, props.daten.rede))
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => redeText.value, rede)
const spielt = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const gemacht = computed(() => rede.value >= 2 && ausgang.value[Math.min(nr.value, aufgaben.length - 1)] !== 'offen')

const START = 6
const eingabe = ref(f.z('eingabe', ''))
const wahl = ref<number | null>(f.z<number | null>('wahl', null))
const satz = ref(f.z('satz', ''))
const muster = ref(f.z('muster', false))
/** Abgefahrene Seiten in dieser Reihenfolge */
const gang = ref<number[]>(f.z('gang', []))
/** Das Stück liegt daneben, und das Kind hat es schon einmal weggenommen */
const weg = ref(f.z('weg', false))
const probiert = ref(f.z('probiert', false))
const laenge = ref(f.z('laenge', START))
function leeren() { eingabe.value = ''; wahl.value = null; gang.value = []; weg.value = false; probiert.value = false; laenge.value = START }
function anders() { tipp.value = '' }
const bild = computed((): FigurBilder => {
  const a = jetzt.value
  if (gemacht.value) return a.geloest ?? a.bild
  if (a.bild.art !== 'figur') return a.bild
  if (a.art === 'gehen') return { ...a.bild, term: gang.value.length ? gangTerm(a.bild, gang.value) : 'Noch keine Seite' }
  if (a.art === 'ziehen') return { ...a.bild, term: `Zaun: ${zaunBei(a.bild, laenge.value)} Meter` }
  return a.bild
})
function seite(i: number, an: boolean) {
  if (!spielt.value) return
  gang.value = an ? [...gang.value.filter((x) => x !== i), i] : gang.value.filter((x) => x !== i); anders()
}
function klappe() { if (!spielt.value) return; weg.value = !weg.value; probiert.value = true; anders() }

/* ---------- Prüfen ---------- */
const nurZahl = (e: Event) => { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); return el.value }
const termFeld = (e: Event) => { const el = e.target as HTMLInputElement; el.value = bereinigeTermFeld(el.value); return el.value }
const kannPruefen = computed(() => {
  const a = jetzt.value
  if (!spielt.value) return false
  if (a.art === 'gehen') return gang.value.length > 0
  if (a.art === 'ziehen') return true
  if (a.art === 'klappen') return wahl.value !== null && probiert.value
  return eingabe.value.trim() !== ''
})
function loesen() {
  const a = jetzt.value
  tipp.value = ''
  if (a.art === 'gehen' && a.bild.art === 'figur') gang.value = a.bild.ecken.map((_, i) => i)
  else if (a.art === 'term') eingabe.value = a.richtig
  else if (a.art === 'zahl') eingabe.value = String(a.richtig)
  else if (a.art === 'ziehen') laenge.value = a.richtig
  else if (a.art === 'klappen') { wahl.value = a.richtig; weg.value = true; probiert.value = true }
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'gehen' && a.bild.art === 'figur') {
    const rand = a.bild.ecken.length
    if (gang.value.some((i) => i >= rand)) f.falsch('Du hast auch die Linie im Innern gewählt. Gehört sie zum Rand?', loesen)
    else if (gang.value.length < rand) f.falsch(a.tipp, loesen)
    else f.richtig()
  }
  else if (a.art === 'term') {
    const t = figurTipp(eingabe.value, a.richtig, a.fallen, a.tipp)
    if (!t) f.richtig(); else if (t.kurz) tipp.value = t.text; else f.falsch(t.text, loesen)
  }
  else if (a.art === 'zahl') { const w = Number(eingabe.value); if (w === a.richtig) f.richtig(); else f.falsch(a.fallen[w] ?? a.tipp, loesen) }
  else if (a.art === 'ziehen' && a.bild.art === 'figur') {
    const z = zaunBei(a.bild, laenge.value)
    if (laenge.value === a.richtig) f.richtig(); else f.falsch(z > a.zaun ? `So lang braucht es ${z} Meter Zaun. So viel ist nicht da.` : `Es braucht erst ${z} Meter Zaun. Es bleibt noch Zaun übrig.`, loesen)
  }
  else if (a.art === 'klappen') { if (wahl.value === a.richtig) { weg.value = true; f.richtig() } else f.falsch(a.tipps[wahl.value!] || a.tipp, loesen) }
}
standMelden(() => ({ ...f.stand(), eingabe: eingabe.value, wahl: wahl.value, satz: satz.value, muster: muster.value, gang: gang.value, weg: weg.value, probiert: probiert.value, laenge: laenge.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) rede.value = 2
  if (!spielt.value) return
  const a = jetzt.value
  if (a.art === 'satz') { satz.value = a.muster; muster.value = true } else loesen()
}
defineExpose({ richtigEinsetzen })
const farbe = (k: number) => `wahlknopf--${'abcd'[k]}`
</script>

<template>
  <div class="st fs">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="t" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild fs__bild" :aria-label="daten.bildText">
      <FigurFeld
        :class="{ 'st-wackel': wackeln && (jetzt.art === 'gehen' || jetzt.art === 'ziehen') }" :bild="bild" :aktiv="spielt"
        :gang="jetzt.art === 'gehen' && !gemacht ? gang : undefined" :weg="jetzt.art === 'klappen' ? weg : undefined" :laenge="jetzt.art === 'ziehen' && !gemacht ? laenge : undefined"
        @seite="seite" @klappe="klappe" @laenge="(n) => { if (spielt) { laenge = n; anders() } }"
      />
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
          <p v-if="a.art === 'zahl'" class="st-satz">{{ a.vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Deine Zahl" :value="eingabe" @input="eingabe = nurZahl($event); anders()" @keydown.enter.prevent="pruefen" />{{ a.nach }}</p>
          <p v-if="a.art === 'term'" class="st-satz">Term: <input class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Dein Term" :value="eingabe" @input="eingabe = termFeld($event); anders()" @keydown.enter.prevent="pruefen" /></p>
          <div v-if="a.art === 'klappen'" class="fs__wahl wahlgruppe" role="radiogroup">
            <button v-for="(t, k) in a.antworten" :key="k" type="button" class="wahlknopf fs__antwort" :class="[farbe(k), { 'wahlknopf--an': wahl === k }]" role="radio" :aria-checked="wahl === k" :disabled="!probiert" @click="wahl = k; anders()">{{ t }}</button>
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
.fs__bild { display: flex; flex-direction: column; justify-content: center; min-height: 330px; box-sizing: border-box; }
.fs__wahl { display: grid; gap: 12px; }
.fs__antwort { min-height: 52px; padding: 10px 16px; font: inherit; font-size: 19px; line-height: 1.3; text-align: left; }
@media (max-width: 760px) {
  .fs__bild { position: sticky; top: 6px; z-index: 2; min-height: 0; padding: 8px 6px; background: linear-gradient(var(--aufg-zweit-flaeche), var(--aufg-zweit-flaeche)), var(--st-tafel); }
  .fs__antwort { font-size: 17px; }
}
</style>

<script setup lang="ts">
/* Stationen der 2. Sek, Lektion «Klammern und binomische Formeln». Schritt 1 (Faktoren herausziehen): die gemeinsame Breite einstellen, Terme mit Klammer schreiben,
   Karten in drei Felder ordnen, eigene Terme erfinden. Auf schwer schreibt das Kind auch einen eigenen Satz (keine Note). */
import { computed, ref } from 'vue'
import { bildBeiBreite, breiteTipp, eigenLoesung, eigenTipp, FAECHER, faktorFertig, faktorTipp, laengeTipp, ordentlich, paarAus, produkt, type FaktorBild, type KlammerBilder, type KlammerStation } from '../../api/lernenSek2L5'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import { bereinigeTermFeld, lesePoly } from '../../api/termEingabe'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import FaktorFeld from './FaktorFeld.vue'
import { handStil, useZiehen } from './ziehen'
import StationFortschritt from './StationFortschritt.vue'

const props = defineProps<{ daten: KlammerStation; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => leeren() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const dran = computed(() => Math.min(nr.value, aufgaben.length - 1))
const jetzt = computed(() => aufgaben[dran.value])
/** Die Sätze gelten so lange, bis eine Aufgabe neue bringt */
const redeText = computed(() => aufgaben.slice(0, nr.value + 1).reduce((t, a) => a.rede ?? t, props.daten.rede))
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => redeText.value, rede)
const spielt = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const gemacht = computed(() => rede.value >= 2 && ausgang.value[dran.value] !== 'offen')

const eingabe = ref(f.z('eingabe', ''))
const satz = ref(f.z('satz', ''))
const muster = ref(f.z('muster', false))
const breite = ref(f.z('breite', 1))
/** Karte → Feld */
const faecher = ref<Record<number, number>>(f.z('faecher', {}))
const gewaehlt = ref<number | null>(null)
/** Aufgabe → erfundener Term */
const erfunden = ref<Record<number, string>>(f.z('erfunden', {}))
function leeren() { eingabe.value = ''; breite.value = 1; faecher.value = {}; gewaehlt.value = null }
function anders() { tipp.value = '' }
const bild = computed((): KlammerBilder => {
  const a = jetzt.value
  if (a.art === 'eigen') {
    if (gemacht.value) return faktorFertig(paarAus(erfunden.value[dran.value]), a.L)
    const e = lesePoly(eingabe.value), passt = e && e.a > 0 && e.b && (!e.buchstabe || e.buchstabe === a.L) && e.b < 0 === !!a.minus
    /* Beim Tippen erscheinen die Flächen schon im Bild */
    return passt ? { ...(a.bild as FaktorBild), leer: false, A: e.a, B: e.b } : a.bild
  }
  if (gemacht.value) return a.geloest ?? a.bild
  return a.art === 'breite' && a.bild.art === 'faktor' ? bildBeiBreite(a.bild, breite.value) : a.bild
})

/* ---------- Karten in die Felder ziehen oder antippen ---------- */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => spielt.value, fallen: (k, ziel) => lege(k, ziel === null ? null : Number(ziel)) })
function lege(k: number, ziel: number | null) {
  const p = { ...faecher.value }
  if (ziel === null) delete p[k]; else p[k] = ziel
  faecher.value = p; gewaehlt.value = null; anders()
}
const inHand = (k: number) => !!zug.value?.aktiv && zug.value.teil === k
const imFach = (i: number) => { const a = jetzt.value; return a.art === 'ordnen' ? a.karten.map((x, k) => ({ ...x, k })).filter((x) => (gemacht.value ? x.fach : faecher.value[x.k]) === i) : [] }
function tippeFach(i: number) { if (spielt.value && gewaehlt.value !== null) lege(gewaehlt.value, i) }
function tippeKarte(k: number) { if (!spielt.value) return; if (gewaehlt.value !== null && gewaehlt.value !== k) lege(gewaehlt.value, faecher.value[k]); else lege(k, null) }

/* ---------- Prüfen ---------- */
const nurZahl = (e: Event) => { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); return el.value }
const termFeld = (e: Event) => { const el = e.target as HTMLInputElement; el.value = bereinigeTermFeld(el.value); return el.value }
const kannPruefen = computed(() => {
  const a = jetzt.value
  if (!spielt.value) return false
  if (a.art === 'breite') return true
  if (a.art === 'ordnen') return Object.keys(faecher.value).length === a.karten.length
  return eingabe.value.trim() !== ''
})
/** Terme aus den Aufgaben davor */
const vorher = () => Object.entries(erfunden.value).filter(([i]) => Number(i) < nr.value).map(([, t]) => t)
function merke(L: string) { erfunden.value = { ...erfunden.value, [nr.value]: ordentlich(eingabe.value, L) } }
function loesen() {
  const a = jetzt.value
  tipp.value = ''
  if (a.art === 'breite') breite.value = a.g
  else if (a.art === 'faktor') eingabe.value = produkt(a.paar, a.L)
  else if (a.art === 'term') eingabe.value = a.richtig
  else if (a.art === 'zahl') eingabe.value = String(a.richtig)
  else if (a.art === 'ordnen') faecher.value = Object.fromEntries(a.karten.map((x, k) => [k, x.fach]))
  else if (a.art === 'eigen') eingabe.value = eigenLoesung(a.g, a.L, a.minus, vorher())
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'breite') { const t = breiteTipp(breite.value, a.bild as FaktorBild, a.g); if (t) f.falsch(t, loesen); else f.richtig() }
  else if (a.art === 'zahl') { const w = Number(eingabe.value); if (w === a.richtig) f.richtig(); else f.falsch(a.fallen[w] ?? a.tipp, loesen) }
  else if (a.art === 'ordnen') { const k = a.karten.findIndex((x, i) => faecher.value[i] !== x.fach); if (k < 0) f.richtig(); else f.falsch(`${a.karten[k].text} liegt noch falsch. ${a.karten[k].tipp}`, loesen) }
  else if (a.art === 'eigen') {
    const t = eigenTipp(eingabe.value, a.g, a.L, a.minus, vorher())
    if (!t) { merke(a.L); f.richtig() } else if (t.kurz) tipp.value = t.text; else f.falsch(t.text, () => { loesen(); merke(a.L) })
  }
  else if (a.art !== 'satz') {
    const t = a.art === 'faktor' ? faktorTipp(eingabe.value, a.paar, a.L) : laengeTipp(eingabe.value, a.richtig, a.fallen, a.tipp)
    if (!t) f.richtig(); else if (t.kurz) tipp.value = t.text; else f.falsch(t.text, loesen)
  }
}
standMelden(() => ({ ...f.stand(), eingabe: eingabe.value, satz: satz.value, muster: muster.value, breite: breite.value, faecher: faecher.value, erfunden: erfunden.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) rede.value = 2
  if (!spielt.value) return
  const a = jetzt.value
  if (a.art === 'satz') { satz.value = a.muster; muster.value = true } else loesen()
}
defineExpose({ richtigEinsetzen })
const eigenSatz = (t: string, L: string) => `${t} = ${produkt(paarAus(t), L)}`
</script>

<template>
  <div class="st ks" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="t" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild ks__bild" :aria-label="daten.bildText">
      <div v-if="bild.art === 'faecher'" class="ks__sortier" :class="{ 'st-wackel': wackeln }">
        <b v-for="z in bild.zeilen" :key="z" class="ks__term">{{ z }}</b>
        <div class="ks__faecher">
          <div v-for="(name, i) in FAECHER" :key="name" class="ks__fach" :class="{ 'ks__fach--ueber': zug?.aktiv && zug.ueber === String(i), 'ks__fach--bereit': spielt && gewaehlt !== null }" :data-ziel="i" role="button" :tabindex="spielt ? 0 : -1" :aria-label="`Feld ${name}`" @click="getippt(() => tippeFach(i))" @keydown.enter.self="tippeFach(i)">
            <span class="ks__name">{{ name }}</span>
            <button v-for="x in imFach(i)" :key="x.k" type="button" class="ks__karte" :class="{ 'ks__karte--fort': inHand(x.k) }" :disabled="!spielt" @pointerdown="greif($event, x.k)" @click.stop="getippt(() => tippeKarte(x.k))">{{ x.text }}</button>
          </div>
        </div>
      </div>
      <FaktorFeld v-else :class="{ 'st-wackel': wackeln && jetzt.art === 'breite' }" :bild="bild" :aktiv="spielt" :stellen="jetzt.art === 'breite' && !gemacht ? breite : undefined" @breite="(n) => { if (spielt) { breite = n; anders() } }" />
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
        <p v-else-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.art === 'eigen' ? eigenSatz(erfunden[i], a.L) : a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'zahl'" class="st-satz">{{ a.vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Deine Zahl" :value="eingabe" @input="eingabe = nurZahl($event); anders()" @keydown.enter.prevent="pruefen" />{{ a.nach }}</p>
          <p v-if="a.art === 'faktor' || a.art === 'term' || a.art === 'eigen'" class="st-satz">Term: <input class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Dein Term" :value="eingabe" @input="eingabe = termFeld($event); anders()" @keydown.enter.prevent="pruefen" /></p>
          <div v-if="a.art === 'ordnen'" class="ks__karten" role="group" aria-label="Karten">
            <button v-for="(x, k) in a.karten" :key="k" type="button" class="ks__karte" :class="{ 'ks__karte--fort': faecher[k] !== undefined || inHand(k), 'ks__karte--an': gewaehlt === k }" :disabled="faecher[k] !== undefined" @pointerdown="greif($event, k)" @click="getippt(() => { gewaehlt = gewaehlt === k ? null : k })">{{ x.text }}</button>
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
    <Teleport to="body"><span v-if="zug?.aktiv && jetzt.art === 'ordnen'" class="ks__karte ks__hand" :style="handStil(zug)" aria-hidden="true">{{ jetzt.karten[zug.teil].text }}</span></Teleport>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.ks__bild { display: flex; flex-direction: column; justify-content: center; min-height: 330px; box-sizing: border-box; }
.ks__sortier { display: grid; justify-items: center; gap: 12px; width: 100%; }
.ks__term { font-size: 28px; line-height: 1.2; color: var(--aufg-frage-text); }
.ks__faecher { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; width: 100%; }
.ks__fach { box-sizing: border-box; display: flex; flex-direction: column; gap: 8px; min-width: 0; min-height: 222px; padding: 10px 8px; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; outline-offset: 2px; }
.ks__fach--bereit { cursor: pointer; border-color: var(--aufg-gold-1); }
.ks__fach--ueber { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ks__name { font-size: 16px; line-height: 1.2; font-weight: 800; text-align: center; color: var(--aufg-gold-text); }
.ks__karten { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.ks__karte { box-sizing: border-box; display: grid; place-items: center; min-height: 48px; padding: 4px 6px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 800; white-space: nowrap; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.ks__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ks__karte--fort { opacity: 0.25; cursor: default; border-style: dashed; }
.ks__hand { position: fixed; left: 0; top: 0; z-index: 60; min-width: 110px; pointer-events: none; border-color: var(--aufg-gold-1); }
@media (max-width: 760px) {
  .ks__bild { position: sticky; top: 6px; z-index: 2; min-height: 0; padding: 8px 6px; background: linear-gradient(var(--aufg-zweit-flaeche), var(--aufg-zweit-flaeche)), var(--st-tafel); }
  .ks__sortier { gap: 6px; }
  .ks__term { font-size: 22px; }
  /* Schmal: Die Felder liegen untereinander, die Karten stehen neben dem Namen */
  .ks__faecher { grid-template-columns: 1fr; gap: 6px; }
  .ks__fach { flex-flow: row wrap; align-items: center; position: relative; min-height: 54px; padding: 4px 4px 4px 66px; gap: 4px; }
  .ks__name { position: absolute; left: 8px; width: 56px; font-size: 14px; text-align: left; }
  .ks__fach .ks__karte { flex: 0 1 auto; min-height: 40px; padding: 2px 4px; font-size: 15px; }
  .ks__karte { min-height: 44px; padding: 2px; font-size: 16px; }
}
</style>

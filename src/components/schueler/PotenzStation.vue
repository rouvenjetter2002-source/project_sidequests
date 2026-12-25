<script setup lang="ts">
/* Stationen der 3. Sek, Lektion «Potenzen in Termen». Schritt 1 (Hochzahlen verstehen): Runden einstellen, Ketten legen, Karten auf zwei Felder verteilen,
   Potenzen ausrechnen und der Grösse nach antippen. Auf schwer schreibt das Kind auch einen eigenen Satz (keine Note). */
import { computed, ref } from 'vue'
import { bauenTipp, HOCHZAHL_TIPPEN, kettenLoesung, nachricht, potenzTipp, potText, reiheTipp, type PotenzBilder, type PotenzStation, type Zeichen } from '../../api/lernenSek3L1'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import { bereinigeTermFeld } from '../../api/termEingabe'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import PotenzBild from './PotenzBild.vue'
import { handStil, useZiehen } from './ziehen'
import StationFortschritt from './StationFortschritt.vue'

const props = defineProps<{ daten: PotenzStation; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben, LAENGE = 8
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
const runde = ref(f.z('runde', 1))
/** Gelegte Karten der Kette und ihr Zeichen */
const kette = ref<string[]>(f.z('kette', []))
const zeichen = ref<Zeichen | null>(f.z('zeichen', null))
/** Karte → Feld */
const faecher = ref<Record<number, number>>(f.z('faecher', {}))
const gewaehlt = ref<number | null>(null)
const werte = ref<string[]>(f.z('werte', []))
/** Angetippte Karten, die kleinste zuerst */
const folge = ref<number[]>(f.z('folge', []))
function leeren() { eingabe.value = ''; runde.value = 1; kette.value = []; zeichen.value = null; faecher.value = {}; gewaehlt.value = null; werte.value = []; folge.value = [] }
function anders() { tipp.value = '' }
const bild = computed((): PotenzBilder => {
  const a = jetzt.value
  if (gemacht.value) return a.geloest ?? a.bild
  return a.art === 'runde' && a.bild.art === 'nachricht' ? nachricht(a.bild.wer, a.bild.b, runde.value, { platz: a.bild.platz, hell: runde.value }) : a.bild
})

/* ---------- Karten ziehen oder antippen. Aus dem Vorrat: «v0», «v1» …, aus der Kette: «k0», «k1» …, Feldkarten: «f0», «f1» … ---------- */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<string>({ darf: () => spielt.value, fallen: (t, ziel) => {
  const i = Number(t.slice(1)), a = jetzt.value
  if (t[0] === 'f') lege(i, ziel === null ? null : Number(ziel))
  else if (t[0] === 'k') { if (ziel !== 'kette') weg(i) }
  else if (ziel === 'kette' && a.art === 'bauen') dazu(a.vorrat[i])
} })
function dazu(t: string) { if (spielt.value && kette.value.length < LAENGE) { kette.value = [...kette.value, t]; anders() } }
function weg(i: number) { if (spielt.value) { kette.value = kette.value.filter((_, k) => k !== i); anders() } }
function lege(k: number, ziel: number | null) {
  const p = { ...faecher.value }
  if (ziel === null) delete p[k]; else p[k] = ziel
  faecher.value = p; gewaehlt.value = null; anders()
}
const inHand = (t: string) => !!zug.value?.aktiv && zug.value.teil === t
const imFach = (i: number) => { const a = jetzt.value; return a.art === 'felder' ? a.karten.map((x, k) => ({ ...x, k })).filter((x) => (gemacht.value ? x.fach : faecher.value[x.k]) === i) : [] }
function tippeFach(i: number) { if (spielt.value && gewaehlt.value !== null) lege(gewaehlt.value, i) }
function tippeKarte(k: number) { if (!spielt.value) return; if (gewaehlt.value !== null && gewaehlt.value !== k) lege(gewaehlt.value, faecher.value[k]); else lege(k, null) }
const handText = computed(() => { const t = zug.value?.teil, a = jetzt.value; if (!t) return ''; const i = Number(t.slice(1)); return t[0] === 'k' ? kette.value[i] : a.art === 'bauen' ? a.vorrat[i] : a.art === 'felder' ? a.karten[i].text : '' })
function tippeReihe(k: number) { if (spielt.value) { folge.value = folge.value.includes(k) ? folge.value.slice(0, folge.value.indexOf(k)) : [...folge.value, k]; anders() } }

/* ---------- Prüfen ---------- */
const nurZahl = (e: Event) => { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); return el.value }
const termFeld = (e: Event) => { const el = e.target as HTMLInputElement; el.value = bereinigeTermFeld(el.value); return el.value }
function wertEingeben(k: number, e: Event) { const l = [...werte.value]; l[k] = nurZahl(e); werte.value = l; anders() }
const kannPruefen = computed(() => {
  const a = jetzt.value
  if (!spielt.value) return false
  if (a.art === 'runde') return true
  if (a.art === 'bauen') return kette.value.length > 1 && zeichen.value !== null
  if (a.art === 'felder') return Object.keys(faecher.value).length === a.karten.length
  if (a.art === 'werte') return a.karten.every((_, k) => !!werte.value[k])
  if (a.art === 'reihe') return folge.value.length === a.karten.length
  return eingabe.value.trim() !== ''
})
function loesen() {
  const a = jetzt.value
  tipp.value = ''
  if (a.art === 'runde') runde.value = a.ziel
  else if (a.art === 'potenz') eingabe.value = potText(a.p)
  else if (a.art === 'zahl') eingabe.value = String(a.richtig)
  else if (a.art === 'bauen') { kette.value = kettenLoesung(a.p, a.ziel); zeichen.value = '⋅' }
  else if (a.art === 'felder') faecher.value = Object.fromEntries(a.karten.map((x, k) => [k, x.fach]))
  else if (a.art === 'werte') werte.value = a.karten.map((x) => String(x.richtig))
  else if (a.art === 'reihe') folge.value = a.karten.map((_, k) => k).sort((x, y) => a.karten[x].wert - a.karten[y].wert)
}
const melde = (t: string | null) => { if (t) f.falsch(t, loesen); else f.richtig() }
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'runde') melde(runde.value === a.ziel ? null : runde.value < a.ziel ? 'So viele Kinder sind es in dieser Runde noch nicht. Rechne die Kette aus.' : 'In dieser Runde sind es schon mehr Kinder. Rechne die Kette aus.')
  else if (a.art === 'potenz') { const t = potenzTipp(eingabe.value, a.p); if (t?.kurz) tipp.value = t.text; else melde(t?.text ?? null) }
  else if (a.art === 'zahl') { const w = Number(eingabe.value); melde(w === a.richtig ? null : a.fallen[w] ?? a.tipp) }
  else if (a.art === 'bauen') melde(bauenTipp(kette.value, zeichen.value!, a.p, a.ziel))
  else if (a.art === 'felder') { const k = a.karten.findIndex((x, i) => faecher.value[i] !== x.fach); melde(k < 0 ? null : `«${a.karten[k].text}» liegt noch falsch. ${a.karten[k].tipp}`) }
  else if (a.art === 'werte') { const k = a.karten.findIndex((x, i) => Number(werte.value[i]) !== x.richtig); melde(k < 0 ? null : `${a.karten[k].text} stimmt noch nicht. ${a.karten[k].fallen[Number(werte.value[k])] ?? 'Schreibe zuerst die Kette auf.'}`) }
  else if (a.art === 'reihe') melde(reiheTipp(folge.value, a.karten))
}
standMelden(() => ({ ...f.stand(), eingabe: eingabe.value, satz: satz.value, muster: muster.value, runde: runde.value, kette: kette.value, zeichen: zeichen.value, faecher: faecher.value, werte: werte.value, folge: folge.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) rede.value = 2
  if (!spielt.value) return
  const a = jetzt.value
  if (a.art === 'satz') { satz.value = a.muster; muster.value = true } else loesen()
}
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st ps" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="t" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild ps__bild" :aria-label="daten.bildText">
      <div v-if="jetzt.art === 'felder'" class="ps__faecher" :class="{ 'st-wackel': wackeln }">
        <div v-for="(name, i) in jetzt.faecher" :key="name" class="ps__fach" :class="{ 'ps__fach--ueber': zug?.aktiv && zug.ueber === String(i), 'ps__fach--bereit': spielt && gewaehlt !== null }" :data-ziel="i" role="button" :tabindex="spielt ? 0 : -1" :aria-label="`Feld ${name}`" @click="getippt(() => tippeFach(i))" @keydown.enter.self="tippeFach(i)">
          <b class="ps__name">{{ name }}</b>
          <button v-for="x in imFach(i)" :key="x.k" type="button" class="ps__satzkarte" :class="{ 'ps__karte--fort': inHand(`f${x.k}`) }" :disabled="!spielt" @pointerdown="greif($event, `f${x.k}`)" @click.stop="getippt(() => tippeKarte(x.k))">{{ x.text }}</button>
        </div>
      </div>
      <div v-else-if="jetzt.art === 'werte'" class="ps__werte" :class="{ 'st-wackel': wackeln }">
        <label v-for="(x, k) in jetzt.karten" :key="x.text" class="ps__wert"><b>{{ x.text }}</b><span>=</span>
          <input class="st-eingabe" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Wert von ${x.text}`" :disabled="!spielt" :value="gemacht ? x.richtig : werte[k] ?? ''" @input="wertEingeben(k, $event)" @keydown.enter.prevent="pruefen" /></label>
      </div>
      <div v-else-if="jetzt.art === 'reihe'" class="ps__reihe" :class="{ 'st-wackel': wackeln }">
        <button v-for="(x, k) in jetzt.karten" :key="x.text" type="button" class="ps__rang" :class="{ 'ps__rang--an': folge.includes(k) }" :disabled="!spielt" @click="tippeReihe(k)"><i>{{ folge.includes(k) ? `${folge.indexOf(k) + 1}.` : '' }}</i><b>{{ x.text }}</b><span>= {{ x.wert }}</span></button>
      </div>
      <div v-else-if="jetzt.art === 'bauen' && !gemacht" class="ps__bauen">
        <b class="ps__titel">{{ jetzt.ziel }}</b>
        <div class="ps__kette" :class="{ 'ps__kette--ueber': zug?.aktiv && zug.ueber === 'kette', 'st-wackel': wackeln }" data-ziel="kette">
          <span v-if="!kette.length" class="ps__leer">Hier kommt die Kette hin.</span>
          <template v-for="(t, i) in kette" :key="i"><span v-if="i" class="ps__dazwischen">{{ zeichen ?? '?' }}</span><button type="button" class="ps__karte" :class="{ 'ps__karte--fort': inHand(`k${i}`) }" :aria-label="`Karte ${t} wegnehmen`" :disabled="!spielt" @pointerdown="greif($event, `k${i}`)" @click="getippt(() => weg(i))">{{ t }}</button></template>
        </div>
      </div>
      <PotenzBild v-else :bild="bild" :class="{ 'st-wackel': wackeln && jetzt.art === 'runde' }" />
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
          <div v-if="a.art === 'runde'" class="ps__stellen">
            <button type="button" class="st-knopf st-knopf--zweit" aria-label="Eine Runde weniger" :disabled="runde <= 1" @click="runde--; anders()">−</button>
            <b>Runde {{ runde }}</b>
            <button type="button" class="st-knopf st-knopf--zweit" aria-label="Eine Runde mehr" :disabled="runde >= a.max" @click="runde++; anders()">+</button>
          </div>
          <p v-if="a.art === 'zahl'" class="st-satz">{{ a.vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Deine Zahl" :value="eingabe" @input="eingabe = nurZahl($event); anders()" @keydown.enter.prevent="pruefen" />{{ a.nach }}</p>
          <template v-if="a.art === 'potenz'">
            <p class="st-satz">Kurz: <input class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Deine Potenz" :value="eingabe" @input="eingabe = termFeld($event); anders()" @keydown.enter.prevent="pruefen" /></p>
            <p class="ps__klein">{{ HOCHZAHL_TIPPEN }}</p>
          </template>
          <template v-if="a.art === 'bauen'">
            <div class="ps__vorrat" role="group" aria-label="Karten"><button v-for="(t, k) in a.vorrat" :key="t" type="button" class="ps__karte" :disabled="kette.length >= LAENGE" @pointerdown="greif($event, `v${k}`)" @click="getippt(() => dazu(t))">{{ t }}</button></div>
            <div class="ps__wahl" role="group" aria-label="Zeichen zwischen den Karten"><span>Zeichen dazwischen:</span><button v-for="z in (['+', '⋅'] as const)" :key="z" type="button" class="ps__karte ps__karte--zeichen" :class="{ 'ps__karte--an': zeichen === z }" :aria-pressed="zeichen === z" @click="zeichen = z; anders()">{{ z }}</button></div>
          </template>
          <div v-if="a.art === 'felder'" class="ps__satzkarten" role="group" aria-label="Karten">
            <button v-for="(x, k) in a.karten" v-show="faecher[k] === undefined" :key="k" type="button" class="ps__satzkarte" :class="{ 'ps__karte--fort': inHand(`f${k}`), 'ps__karte--an': gewaehlt === k }" @pointerdown="greif($event, `f${k}`)" @click="getippt(() => { gewaehlt = gewaehlt === k ? null : k })">{{ x.text }}</button>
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
    <Teleport to="body"><span v-if="zug?.aktiv" class="ps__hand" :class="zug.teil[0] === 'f' ? 'ps__satzkarte' : 'ps__karte'" :style="{ ...handStil(zug), width: `${zug.breite}px` }" aria-hidden="true">{{ handText }}</span></Teleport>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.ps__bild { user-select: none; -webkit-user-select: none; display: flex; flex-direction: column; justify-content: center; min-height: 340px; box-sizing: border-box; }
.ps__stellen { display: flex; align-items: center; justify-content: center; gap: 14px; margin: 4px 0 14px; font-size: 22px; color: var(--aufg-frage-text); }
.ps__stellen b { min-width: 104px; text-align: center; }
.ps__stellen .st-knopf { min-width: 52px; }
.ps__klein { margin: 0 0 12px; font-size: 16px; line-height: 1.35; color: var(--aufg-text-klein); }
.ps__bauen { display: grid; justify-items: center; gap: 18px; width: 100%; }
.ps__titel { font-size: 36px; line-height: 1.2; color: var(--aufg-gold-text); }
.ps__kette { box-sizing: border-box; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px 0; width: 100%; min-height: 156px; padding: 12px 8px; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; }
.ps__kette--ueber { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ps__leer { font-size: 18px; color: var(--aufg-text-klein); }
.ps__dazwischen { width: 26px; font-size: 27px; font-weight: 800; text-align: center; color: var(--aufg-gold-text); }
.ps__vorrat, .ps__wahl { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px; margin-bottom: 14px; }
.ps__wahl span { font-size: 18px; font-weight: 700; color: var(--aufg-frage-text); }
.ps__karte, .ps__satzkarte { box-sizing: border-box; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-weight: 800; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.ps__karte { display: grid; place-items: center; min-width: 56px; height: 58px; padding: 0 10px; font-size: 27px; }
.ps__karte--zeichen { cursor: pointer; height: 50px; }
.ps__satzkarte { min-height: 44px; padding: 7px 10px; font-size: 16px; line-height: 1.25; text-align: center; }
.ps__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ps__karte--fort { opacity: 0.25; border-style: dashed; }
.ps__satzkarten { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px; }
.ps__hand { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; border-color: var(--aufg-gold-1); }
.ps__faecher { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; width: 100%; }
.ps__fach { box-sizing: border-box; display: flex; flex-direction: column; gap: 8px; min-width: 0; min-height: 306px; padding: 10px; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; outline-offset: 2px; }
.ps__fach--bereit { cursor: pointer; border-color: var(--aufg-gold-1); }
.ps__fach--ueber { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ps__name { font-size: 30px; line-height: 1.2; text-align: center; color: var(--aufg-gold-text); }
.ps__werte { display: grid; gap: 14px; justify-content: center; }
.ps__wert { display: grid; grid-template-columns: 96px 20px auto; align-items: center; gap: 10px; font-size: 30px; font-weight: 800; color: var(--aufg-frage-text); }
.ps__wert b { text-align: right; }
.ps__reihe { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; }
.ps__rang { box-sizing: border-box; display: grid; justify-items: center; align-content: center; gap: 6px; width: 122px; height: 158px; padding: 8px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; cursor: pointer; }
.ps__rang--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ps__rang i { min-height: 28px; font-size: 22px; font-style: normal; font-weight: 800; color: var(--aufg-gold-text); }
.ps__rang b { font-size: 32px; line-height: 1.2; }
.ps__rang span { font-size: 21px; font-weight: 700; }
@media (max-width: 760px) {
  .ps__bild { position: sticky; top: 6px; z-index: 2; min-height: 0; padding: 8px 6px; background: linear-gradient(var(--aufg-zweit-flaeche), var(--aufg-zweit-flaeche)), var(--st-tafel); }
  .ps__bauen { gap: 6px; }
  .ps__titel { font-size: 26px; }
  .ps__kette { min-height: 76px; padding: 8px 2px; }
  .ps__kette .ps__karte { min-width: 34px; height: 48px; padding: 0 4px; font-size: 21px; }
  .ps__dazwischen { width: 15px; font-size: 20px; }
  .ps__fach { min-height: 120px; padding: 6px; gap: 5px; }
  .ps__name { font-size: 22px; }
  .ps__satzkarte { padding: 5px 6px; font-size: 14px; }
  .ps__fach .ps__satzkarte { min-height: 34px; padding: 3px 4px; font-size: 13px; line-height: 1.15; }
  .ps__werte { gap: 6px; }
  .ps__wert { grid-template-columns: 76px 16px auto; font-size: 24px; }
  .ps__reihe { gap: 6px; }
  .ps__rang { width: 72px; height: 116px; padding: 4px; }
  .ps__rang b { font-size: 23px; }
  .ps__rang span { font-size: 17px; }
}
</style>

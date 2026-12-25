<script setup lang="ts">
/* Stationen der 3. Sek, Lektion «Formeln umstellen». Schritt 1: einen Preis aus Stücken zusammenstellen, Karten auf «bleibt gleich» und «ändert sich» verteilen, Zahlen einsetzen, eine Formel schreiben.
   Schritte 2 bis 4: Zeichen und Zahl antippen und auf beiden Seiten rechnen, umgestellte Formeln eintippen, Behauptungen mit einer Zahl prüfen, Karten auf den Rückweg legen.
   Auf schwer schreibt das Kind auch einen eigenen Satz (keine Note). */
import { computed, ref } from 'vue'
import { bereinigeFormelFeld } from '../../api/formelUmstellen'
import { beideTipp, formelTipp, ketteTipp, KM_MAX, naechste, preisBild, stand as gleichung, stellTippL3, type FormelBilderL3, type UmstellStation } from '../../api/lernenSek3L3'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import FormelBalken from './FormelBalken.vue'
import StationFortschritt from './StationFortschritt.vue'
import TermText from './TermText.vue'
import { handStil, useZiehen } from './ziehen'

const props = defineProps<{ daten: UmstellStation; start?: StandDaten }>()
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
/** Eingestellte Kilometer */
const n = ref(f.z('n', 1))
const werte = ref<string[]>(f.z('werte', []))
/** Karte → Feld oder Platz auf dem Rückweg */
const faecher = ref<Record<number, number>>(f.z('faecher', {}))
/** Auf beiden Seiten schon gerechnet */
const getan = ref<string[]>(f.z('getan', []))
const zeichen = ref('')
const groesse = ref('')
const gewaehlt = ref<number | null>(null)
const ZEICHEN = ['+', '−', '⋅', ':'], BUCHSTABEN = 'abcdef'
function leeren() { eingabe.value = ''; n.value = 1; werte.value = []; faecher.value = {}; getan.value = []; zeichen.value = ''; groesse.value = ''; gewaehlt.value = null }
function anders() { tipp.value = '' }

const bild = computed((): FormelBilderL3 => {
  const a = jetzt.value
  if (gemacht.value) return a.geloest ?? a.bild
  if ((a.art === 'preis' || a.art === 'stellen') && a.bild.art === 'balken') return preisBild(a.s, a.j, a.v, n.value, { legende: a.bild.legende })
  if (a.art === 'beide') return gleichung(a, getan.value).bild ?? a.bild
  return a.bild
})
function stelle(x: number) { if (spielt.value) { n.value = Math.min(KM_MAX, Math.max(1, x)); anders() } }
const op = computed(() => (zeichen.value && groesse.value ? `${zeichen.value} ${groesse.value}` : ''))
/** Alle Zeilen der Gleichung mit dem Rechenschritt, der danach auf beiden Seiten kommt */
const reihen = computed(() => { const a = jetzt.value; return a.art === 'beide' ? Array.from({ length: getan.value.length + 1 }, (_, i) => ({ ...gleichung(a, getan.value.slice(0, i)), op: getan.value[i] ?? (gemacht.value ? '' : op.value), fest: i < getan.value.length })) : [] })

/* ---------- Karten ziehen oder antippen ---------- */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => spielt.value, fallen: (k, ziel) => lege(k, ziel === null ? null : Number(ziel)) })
function lege(k: number, ziel: number | null) {
  const p = { ...faecher.value }
  /* Auf dem Rückweg hat jeder Platz nur eine Karte: Die alte geht zurück in den Vorrat */
  if (ziel !== null && jetzt.value.art === 'kette') for (const [x, y] of Object.entries(p)) if (y === ziel) delete p[Number(x)]
  if (ziel === null) delete p[k]; else p[k] = ziel
  faecher.value = p; gewaehlt.value = null; anders()
}
const inHand = (k: number) => !!zug.value?.aktiv && zug.value.teil === k
const imFach = (i: number) => { const a = jetzt.value; return a.art === 'felder' ? a.karten.map((x, k) => ({ ...x, k })).filter((x) => (gemacht.value ? x.fach : faecher.value[x.k]) === i) : [] }
const amPlatz = (i: number) => { const k = Object.keys(faecher.value).map(Number).find((x) => faecher.value[x] === i); return k === undefined ? null : k }
function tippeFach(i: number) { if (spielt.value && gewaehlt.value !== null) lege(gewaehlt.value, i) }
function tippeKarte(k: number) { if (!spielt.value) return; if (gewaehlt.value !== null && gewaehlt.value !== k) lege(gewaehlt.value, faecher.value[k]); else lege(k, null) }
/** Antippen im Vorrat: Auf dem Rückweg geht die Karte gleich auf den nächsten freien Platz */
function nimm(k: number) {
  const a = jetzt.value
  if (a.art === 'kette') { const frei = a.rueck.findIndex((_, i) => amPlatz(i) === null); if (frei >= 0) { lege(k, frei); return } }
  gewaehlt.value = gewaehlt.value === k ? null : k
}
/** «x = 5» bricht nie beim Gleichzeichen um */
const fest = (t: string) => t.replace(/ = /g, '\u00a0=\u00a0')
const kartenText = (k: number) => { const a = jetzt.value; return a.art === 'felder' ? a.karten[k].text : a.art === 'kette' ? a.karten[k] : '' }

/* ---------- Prüfen ---------- */
const nurZahl = (e: Event) => { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); return el.value }
function wertEingeben(k: number, e: Event) { const l = [...werte.value]; l[k] = nurZahl(e); werte.value = l; anders() }
function formelEingeben(e: Event) { const el = e.target as HTMLInputElement; el.value = bereinigeFormelFeld(el.value); eingabe.value = el.value; anders() }
const kannPruefen = computed(() => {
  const a = jetzt.value
  if (!spielt.value) return false
  if (a.art === 'stellen') return true
  if (a.art === 'preis') return a.zahlen.every((_, i) => !!werte.value[i])
  if (a.art === 'werte') return a.karten.every((_, k) => !!werte.value[k])
  if (a.art === 'felder') return Object.keys(faecher.value).length === a.karten.length
  if (a.art === 'kette') return a.rueck.every((_, i) => amPlatz(i) !== null)
  if (a.art === 'beide') return op.value !== ''
  return eingabe.value.trim() !== ''
})
function loesen() {
  const a = jetzt.value
  tipp.value = ''
  if (a.art === 'preis') { n.value = a.zahlen.at(-1)!; werte.value = a.zahlen.map((x) => String(a.s + a.j * x)) }
  else if (a.art === 'stellen') n.value = (a.ziel - a.s) / a.j
  else if (a.art === 'werte') werte.value = a.karten.map((x) => String(x.richtig))
  else if (a.art === 'felder') faecher.value = Object.fromEntries(a.karten.map((x, k) => [k, x.fach]))
  else if (a.art === 'kette') faecher.value = Object.fromEntries(a.rueck.map((x, i) => [a.karten.indexOf(x), i]))
  else if (a.art === 'beide') { while (naechste(a.folgen, getan.value).length) getan.value = [...getan.value, naechste(a.folgen, getan.value)[0].op]; zeichen.value = ''; groesse.value = '' }
  else if (a.art === 'zahl' || a.art === 'wahl' || a.art === 'formel') eingabe.value = String(a.richtig)
}
const melde = (t: string | null) => { if (t) f.falsch(t, loesen); else f.richtig() }
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'preis') { const i = a.zahlen.findIndex((x, k) => Number(werte.value[k]) !== a.s + a.j * x); melde(i < 0 ? null : `Bei ${a.zahlen[i]} stimmt der Preis noch nicht. Stelle ${a.v} = ${a.zahlen[i]} ein und zähle die Stücke im Balken zusammen.`) }
  else if (a.art === 'stellen') melde(stellTippL3(a, n.value))
  else if (a.art === 'wahl') { const w = Number(eingabe.value); melde(w === a.richtig ? null : a.antworten[w].tipp) }
  else if (a.art === 'zahl') { const w = Number(eingabe.value); melde(w === a.richtig ? null : a.fallen[w] ?? a.tipp) }
  else if (a.art === 'formel') melde(formelTipp(a, eingabe.value))
  else if (a.art === 'felder') { const k = a.karten.findIndex((x, i) => faecher.value[i] !== x.fach); melde(k < 0 ? null : `«${a.karten[k].text}» liegt noch falsch. ${a.karten[k].tipp}`) }
  else if (a.art === 'werte') { const k = a.karten.findIndex((x, i) => Number(werte.value[i]) !== x.richtig); melde(k < 0 ? null : `${a.karten[k].text} stimmt noch nicht. ${a.karten[k].fallen[Number(werte.value[k])] ?? 'Setze die Zahl ein und rechne Schritt für Schritt.'}`) }
  else if (a.art === 'kette') melde(ketteTipp(a, a.rueck.map((_, i) => a.karten[amPlatz(i)!])))
  else if (a.art === 'beide') {
    const t = beideTipp(a, getan.value, op.value)
    if (t) { melde(t); return }
    getan.value = [...getan.value, op.value]; zeichen.value = ''; groesse.value = ''; anders()
    if (!naechste(a.folgen, getan.value).length) f.richtig()
  }
}
standMelden(() => ({ ...f.stand(), eingabe: eingabe.value, satz: satz.value, muster: muster.value, n: n.value, werte: werte.value, faecher: faecher.value, getan: getan.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) rede.value = 2
  if (!spielt.value) return
  const a = jetzt.value
  if (a.art === 'satz') { satz.value = a.muster; muster.value = true }
  else if (a.art === 'beide') { const [z, ...g] = naechste(a.folgen, getan.value)[0].op.split(' '); zeichen.value = z; groesse.value = g.join(' ') }
  else loesen()
}
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st us" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="t" :class="{ 'st-spaeter': !sichtbar(k) }"><TermText :text="t" /></p>
    </div>

    <section class="st-bild us__bild" :aria-label="daten.bildText">
      <div v-if="jetzt.art === 'felder'" class="us__faecher" :class="{ 'st-wackel': wackeln }">
        <div v-for="(name, i) in jetzt.faecher" :key="name" class="us__fach" :class="{ 'us__fach--ueber': zug?.aktiv && zug.ueber === String(i), 'us__fach--bereit': spielt && gewaehlt !== null }" :data-ziel="i" role="button" :tabindex="spielt ? 0 : -1" :aria-label="`Feld ${name}`" @click="getippt(() => tippeFach(i))" @keydown.enter.self="tippeFach(i)">
          <b class="us__name">{{ name }}</b>
          <button v-for="x in imFach(i)" :key="x.k" type="button" class="us__karte us__karte--satz" :class="{ 'us__karte--fort': inHand(x.k) }" :disabled="!spielt" @pointerdown="greif($event, x.k)" @click.stop="getippt(() => tippeKarte(x.k))">{{ x.text }}</button>
        </div>
      </div>
      <template v-else-if="jetzt.art === 'beide'">
        <FormelBalken v-if="bild.art === 'balken'" :bild="bild" />
        <div class="us__gleichung" :class="{ 'st-wackel': wackeln }" aria-live="polite">
          <template v-for="(z, i) in reihen" :key="i">
            <b class="us__links">{{ z.links }}</b><b>=</b><b>{{ z.rechts }}</b><i class="us__op" :class="{ 'us__op--fest': z.fest }">{{ z.op ? `| ${z.op}` : '' }}</i>
          </template>
        </div>
      </template>
      <template v-else>
        <FormelBalken :bild="bild" :class="{ 'st-wackel': wackeln && ['stellen', 'kette'].includes(jetzt.art) }">
          <template v-if="jetzt.art === 'kette' && !gemacht" #rueck="{ nr: platz }">
            <span class="us__platz" :class="{ 'us__platz--ueber': zug?.aktiv && zug.ueber === String(platz), 'us__platz--bereit': gewaehlt !== null }" :data-ziel="platz" role="button" :tabindex="spielt ? 0 : -1" :aria-label="`${platz + 1}. Schritt auf dem Rückweg`" @click="getippt(() => tippeFach(platz))" @keydown.enter.self="tippeFach(platz)">
              <button v-if="amPlatz(platz) !== null" type="button" class="us__karte us__karte--klein" :class="{ 'us__karte--fort': inHand(amPlatz(platz)!) }" :disabled="!spielt" @pointerdown="greif($event, amPlatz(platz)!)" @click.stop="getippt(() => tippeKarte(amPlatz(platz)!))">{{ kartenText(amPlatz(platz)!) }}</button><em aria-hidden="true">←</em>
            </span>
          </template>
        </FormelBalken>
        <div v-if="jetzt.art === 'preis'" class="us__tabelle" :class="{ 'st-wackel': wackeln }"><b>{{ jetzt.v }}</b><b v-for="x in jetzt.zahlen" :key="x">{{ x }}</b><b>P</b><input v-for="(x, i) in jetzt.zahlen" :key="`e${x}`" class="st-eingabe" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Preis bei ${x} Kilometern`" :disabled="!spielt" :value="gemacht ? jetzt.s + jetzt.j * x : werte[i] ?? ''" @input="wertEingeben(i, $event)" @keydown.enter.prevent="pruefen" /></div>
        <div v-if="jetzt.art === 'werte'" class="us__werte" :class="{ 'st-wackel': wackeln }">
          <label v-for="(x, k) in jetzt.karten" :key="x.text" class="us__wert"><b>{{ x.text }}</b><span>{{ x.text.includes('=') ? '→' : '=' }}</span>
            <input class="st-eingabe" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Wert zu ${x.text}`" :disabled="!spielt" :value="gemacht ? x.richtig : werte[k] ?? ''" @input="wertEingeben(k, $event)" @keydown.enter.prevent="pruefen" /></label>
        </div>
      </template>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte"><TermText :text="fest(a.text)" /></p>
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
        <p v-else-if="ausgang[i] !== 'offen'" class="st-satz"><TermText :text="fest(a.danach)" /></p>
        <template v-else-if="i === nr">
          <div v-if="a.art === 'preis' || a.art === 'stellen'" class="us__stellen">
            <b>{{ a.v }} = {{ n }}</b>
            <button type="button" class="st-knopf st-knopf--zweit" :aria-label="`${a.v} kleiner`" :disabled="n <= 1" @click="stelle(n - 1)">−</button>
            <input class="us__regler" type="range" min="1" :max="KM_MAX" step="1" :value="n" :aria-label="`Zahl für ${a.v}`" @input="stelle(Number(($event.target as HTMLInputElement).value))" />
            <button type="button" class="st-knopf st-knopf--zweit" :aria-label="`${a.v} grösser`" :disabled="n >= KM_MAX" @click="stelle(n + 1)">+</button>
          </div>
          <div v-if="a.art === 'beide'" class="us__wahl">
            <div role="radiogroup" aria-label="Zeichen"><button v-for="z in ZEICHEN" :key="z" type="button" class="us__karte us__karte--knopf" :class="{ 'us__karte--an': zeichen === z }" role="radio" :aria-checked="zeichen === z" @click="zeichen = z; anders()">{{ z }}</button></div>
            <div role="radiogroup" aria-label="Zahl oder Buchstabe"><button v-for="g in a.groessen" :key="g" type="button" class="us__karte us__karte--knopf" :class="{ 'us__karte--an': groesse === g }" role="radio" :aria-checked="groesse === g" @click="groesse = g; anders()">{{ g }}</button></div>
          </div>
          <p v-if="a.art === 'zahl'" class="st-satz">{{ a.vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Deine Zahl" :value="eingabe" @input="eingabe = nurZahl($event); anders()" @keydown.enter.prevent="pruefen" />{{ a.nach }}</p>
          <p v-if="a.art === 'formel'" class="st-satz">{{ a.vor }} <input class="st-eingabe st-eingabe--breit us__formel" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Deine Formel" :value="eingabe" @input="formelEingeben" @keydown.enter.prevent="pruefen" /></p>
          <div v-if="a.art === 'wahl'" class="us__waehlen wahlgruppe" role="radiogroup" :aria-label="a.text"><button v-for="(x, k) in a.antworten" :key="k" type="button" class="wahlknopf wahlknopf--feld us__antwort" :class="[`wahlknopf--${BUCHSTABEN[k]}`, { 'wahlknopf--an': eingabe === String(k) }]" role="radio" :aria-checked="eingabe === String(k)" @click="eingabe = String(k); anders()"><small class="wahlknopf__nr">{{ BUCHSTABEN[k].toUpperCase() }}</small><span>{{ x.text }}</span></button></div>
          <div v-if="a.art === 'felder' || a.art === 'kette'" class="us__vorrat" role="group" aria-label="Karten">
            <button v-for="(_, k) in a.karten" v-show="faecher[k] === undefined" :key="k" type="button" class="us__karte" :class="{ 'us__karte--satz': a.art === 'felder', 'us__karte--fort': inHand(k), 'us__karte--an': gewaehlt === k }" @pointerdown="greif($event, k)" @click="getippt(() => nimm(k))">{{ kartenText(k) }}</button>
          </div>
          <div class="st-knoepfe">
            <button type="button" class="st-knopf" :disabled="!kannPruefen" @click="pruefen">Prüfen</button>
            <button type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= a.hinweise.length" @click="f.hinweis">Hinweis</button>
          </div>
        </template>
        <p v-if="i === nr && hinweisNr > 0 && ausgang[i] === 'offen'" class="st-meldung st-meldung--hinweis"><TermText :text="hinweisText" /></p>
        <p v-if="i === nr && tipp" :key="tipp" class="st-meldung st-meldung--tipp"><TermText :text="tipp" /></p>
      </section>
      <p v-if="alleFertig" class="st-meldung st-meldung--lob">{{ daten.lob }}</p>
    </template>
    <Teleport to="body"><span v-if="zug?.aktiv" class="us__karte us__hand" :style="{ ...handStil(zug), width: `${zug.breite}px`, minHeight: `${zug.hoehe}px` }" aria-hidden="true">{{ kartenText(zug.teil) }}</span></Teleport>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.us__bild { user-select: none; -webkit-user-select: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; min-height: 320px; box-sizing: border-box; }
.us__stellen { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; font-size: 21px; color: var(--aufg-frage-text); }
.us__stellen b { min-width: 74px; white-space: nowrap; }
.us__stellen .st-knopf { flex: none; min-width: 50px; height: 46px; padding: 0; }
.us__regler { flex: 1 1 0; width: 0; min-width: 0; max-width: 340px; height: 40px; accent-color: var(--aufg-gold-1); cursor: pointer; touch-action: pan-y; }
.us__waehlen { display: grid; gap: 12px; margin-bottom: 16px; }
.us__antwort { min-height: 54px; padding: 6px 12px; font: inherit; font-weight: 800; font-size: 20px; line-height: 1.25; }
.us__faecher { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; width: 100%; }
.us__fach { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 10px; min-height: 308px; padding: 10px 8px; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; }
.us__fach--bereit { cursor: pointer; border-color: var(--aufg-gold-1); }
.us__fach--ueber { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.us__name { font-size: 21px; line-height: 1.25; text-align: center; color: var(--aufg-gold-text); }
.us__vorrat { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; min-height: 58px; margin-bottom: 14px; }
.us__karte { box-sizing: border-box; display: grid; place-items: center; min-width: 86px; min-height: 58px; padding: 4px 14px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 24px; font-weight: 800; cursor: grab; touch-action: none; }
.us__karte--satz { font-size: 18px; line-height: 1.25; text-align: center; }
.us__karte--knopf { min-width: 62px; cursor: pointer; touch-action: manipulation; }
.us__karte--klein { min-width: 66px; min-height: 46px; padding: 2px 8px; font-size: 22px; }
.us__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.us__karte--fort { opacity: 0.25; border-style: dashed; }
.us__hand { position: fixed; left: 0; top: 0; z-index: 1000; pointer-events: none; border-color: var(--aufg-gold-1); }
.us__platz { box-sizing: border-box; display: grid; justify-items: center; align-content: center; gap: 2px; min-width: 78px; min-height: 80px; padding: 3px; border: 2px dashed var(--aufg-gold-rand); border-radius: 10px; }
.us__platz em { font-style: normal; font-size: 22px; line-height: 1; color: var(--aufg-frage-text); }
.us__platz--bereit { cursor: pointer; border-color: var(--aufg-gold-1); }
.us__platz--ueber { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.us__wahl { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px 34px; margin-bottom: 14px; }
.us__wahl > div { display: flex; gap: 8px; }
.us__gleichung { display: grid; grid-template-columns: 1fr auto auto 1fr; align-items: center; gap: 10px 12px; width: 100%; font-size: 30px; line-height: 1.3; color: var(--aufg-frage-text); }
.us__links { text-align: right; }
.us__op { min-height: 1.3em; padding-left: 16px; font-style: normal; font-weight: 800; white-space: nowrap; color: var(--aufg-gold-text); }
.us__op--fest { opacity: 0.8; }
.us__werte { display: grid; justify-content: center; gap: 14px; }
.us__wert { display: grid; grid-template-columns: minmax(110px, auto) 28px auto; align-items: center; justify-items: center; font-size: 26px; font-weight: 800; color: var(--aufg-frage-text); }
.us__wert b { justify-self: end; padding-right: 10px; }
.us__tabelle { display: grid; grid-template-columns: auto repeat(3, 80px); align-items: center; justify-items: center; gap: 6px 12px; font-size: 23px; color: var(--aufg-frage-text); }
.us__tabelle .st-eingabe { width: 80px; height: 44px; }
.us__formel { width: 210px; }
@media (max-width: 760px) {
  .us__bild { min-height: 230px; gap: 12px; }
  .us__fach { min-height: 270px; }
  .us__name { font-size: 17px; }
  .us__karte { min-width: 66px; min-height: 50px; padding: 4px 8px; font-size: 20px; }
  .us__karte--satz { font-size: 16px; }
  .us__karte--knopf { min-width: 52px; }
  .us__karte--klein { min-width: 38px; min-height: 38px; padding: 0 3px; font-size: 17px; }
  .us__tabelle { grid-template-columns: auto repeat(3, 62px); gap: 6px 8px; }
  .us__tabelle .st-eingabe { width: 62px; }
  .us__platz { min-width: 44px; padding: 2px; min-height: 66px; }
  .us__gleichung { gap: 6px 8px; font-size: 23px; }
  .us__op { padding-left: 6px; }
  .us__wert { grid-template-columns: minmax(90px, auto) 24px auto; font-size: 22px; }
  .us__stellen { flex-wrap: wrap; gap: 8px; font-size: 19px; }
  .us__regler { order: 1; flex: 1 0 100%; width: 100%; max-width: none; }
  .us__stellen .st-knopf { min-width: 44px; }
  .us__formel { width: 170px; }
}
</style>

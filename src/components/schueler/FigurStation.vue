<script setup lang="ts">
/* Stationen der 2. Sek, Lektion «Flächen und Volumen». Schritt 1 (Umfang): den Rand abfahren, fehlende Seiten finden, Ecken wegnehmen, einen Garten passend zum Zaun ziehen.
   Schritt 2 (Flächen): zerschneiden, auf zwei Wegen rechnen, Terme zu Figuren ziehen, selbst eine Figur bauen.
   Schritt 3 (Rauminhalt): eine Kiste mit Scheiben füllen, die falsche Zeile finden, eine passende Kiste wählen.
   Schritt 4 (Dreieck, Parallelogramm, Trapez): ein schräges Stück frei verschieben, eine zweite Figur dazuholen, die Höhe antippen, zwei gleich grosse Figuren finden.
   Auf schwer schreibt das Kind auch einen eigenen Satz (keine Note). */
import { computed, ref } from 'vue'
import { bauBreite, bauFigur, bauLoesung, bauStellen, bauTerm, bauTipp, BAU_MAX, schonGebaut, type Bau } from '../../api/lernenSek2L4Flaeche'
import { gleicheKiste, kisteBild, kisteLoesung, kisteTipp, KISTE_MAX, quader, type QuaderMass } from '../../api/lernenSek2L4Raum'
import { BUCHSTABEN, gezeichnet } from '../../api/lernenSek2L4Schraeg'
import { figurTipp, gangTerm, zaunBei, type FigurBilder, type FigurStation } from '../../api/lernenSek2L4'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import { bereinigeTermFeld } from '../../api/termEingabe'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import FigurFeld from './FigurFeld.vue'
import KoerperFeld from './KoerperFeld.vue'
import SchraegFeld from './SchraegFeld.vue'
import { handStil, useZiehen } from './ziehen'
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
/** Gewählte Schnittlinien, die älteste zuerst */
const schnitte = ref<number[]>(f.z('schnitte', []))
/** Figur → Karte */
const plaetze = ref<Record<number, number>>(f.z('plaetze', {}))
const gewaehlt = ref<number | null>(null)
const BAU: Bau = { h: 2, p: 1, q: 1, weg: false }
const bau = ref<Bau>(f.z('bau', { ...BAU }))
/** Aufgabe → fertige Figur */
const gebaut = ref<Record<number, Bau>>(f.z('gebaut', {}))
const scheiben = ref(f.z('scheiben', 0))
const KISTE: QuaderMass = { b: 2, h: 1 }
const kiste = ref<QuaderMass>(f.z('kiste', { ...KISTE }))
/** Aufgabe → passende Kiste */
const kisten = ref<Record<number, QuaderMass>>(f.z('kisten', {}))
/** Ort vom schrägen Stück, neben seinem alten Platz */
const ort = ref(f.z('ort', { x: 0, y: 0 }))
/** Gewählte Linie, −1 = keine */
const linie = ref(f.z('linie', -1))
/** Gewählte Figuren, die älteste zuerst */
const paar = ref<number[]>(f.z('paar', []))
function leeren() { ort.value = { x: 0, y: 0 }; linie.value = -1; paar.value = []; scheiben.value = 0; kiste.value = { ...KISTE }; schnitte.value = []; plaetze.value = {}; gewaehlt.value = null; bau.value = { ...BAU }; eingabe.value = ''; wahl.value = null; gang.value = []; weg.value = false; probiert.value = false; laenge.value = START }
function anders() { tipp.value = '' }
const bild = computed((): FigurBilder => {
  const a = jetzt.value
  if (a.art === 'bauen') { const g = gemacht.value ? gebaut.value[Math.min(nr.value, aufgaben.length - 1)] ?? bau.value : bau.value; return { ...bauFigur(g, a.L), term: gemacht.value ? `Fläche: ${bauTerm(g, a.L)}` : undefined } }
  if (a.art === 'kiste') { const k = (gemacht.value && kisten.value[Math.min(nr.value, aufgaben.length - 1)]) || kiste.value; return { ...kisteBild(a.L, k, a.fest), term: gemacht.value ? `Rauminhalt: ${a.c + (a.fest ? a.fest.b * a.fest.h : 0)}${a.L}` : undefined } }
  if (gemacht.value) return a.geloest ?? a.bild
  if (a.art === 'fuellen' && a.bild.art === 'koerper') return { ...a.bild, scheiben: scheiben.value, term: scheiben.value === 1 ? '1 Scheibe' : `${scheiben.value} Scheiben` }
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

function schneide(i: number, an: boolean) {
  const a = jetzt.value
  if (!spielt.value || a.art !== 'schnitt') return
  const l = schnitte.value.filter((x) => x !== i)
  /* Eine Linie zu viel: Die älteste geht wieder weg */
  schnitte.value = an ? [...l, i].slice(-a.anzahl) : l; anders()
}
const HAND = -1
/** Die dritte Figur ersetzt die älteste */
function waehlePaar(i: number) { if (spielt.value && jetzt.value.art === 'zwei') { paar.value = paar.value.includes(i) ? paar.value.filter((x) => x !== i) : [...paar.value, i].slice(-2); anders() } }
const grundseite = () => { const b = jetzt.value.bild; return b.art === 'schraeg' ? gezeichnet(b, b.g) : 0 }
function scheibe(d: number) { const a = jetzt.value; if (!spielt.value || a.art !== 'fuellen' || a.bild.art !== 'koerper') return; scheiben.value = Math.min(a.bild.n, Math.max(0, scheiben.value + d)); anders() }
function stelleKiste(neu: Partial<QuaderMass>) { if (spielt.value) { kiste.value = { ...kiste.value, ...neu }; anders() } }
function baue(neu: Partial<Bau>) { if (spielt.value) { bau.value = bauStellen(bau.value, neu); anders() } }

/* ---------- Karten zu den Figuren ziehen oder antippen ---------- */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => spielt.value, fallen: (k, ziel) => k === HAND ? (ziel === 'kiste' ? scheibe(1) : undefined) : lege(k, ziel === null ? null : Number(ziel)) })
function lege(k: number, ziel: number | null) {
  const p = Object.fromEntries(Object.entries(plaetze.value).filter(([i, x]) => x !== k && Number(i) !== ziel).map(([i, x]) => [Number(i), x]))
  if (ziel !== null) p[ziel] = k
  plaetze.value = p; gewaehlt.value = null; anders()
}
const inHand = (k?: number) => k !== undefined && !!zug.value?.aktiv && zug.value.teil === k
const liegt = (k: number) => Object.values(plaetze.value).includes(k) || inHand(k)
/** Karte in einem Platz, solange sie nicht gerade gezogen wird */
const karteBei = (i: number): string => { const a = jetzt.value; if (a.art !== 'paare') return ''; const k = gemacht.value ? a.richtig[i] : plaetze.value[i]; return k === undefined || inHand(k) ? '' : a.karten[k] }
function tippePlatz(i: number) { if (!spielt.value) return; if (gewaehlt.value !== null) lege(gewaehlt.value, i); else if (plaetze.value[i] !== undefined) lege(plaetze.value[i], null) }

/* ---------- Prüfen ---------- */
const nurZahl = (e: Event) => { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); return el.value }
const termFeld = (e: Event) => { const el = e.target as HTMLInputElement; el.value = bereinigeTermFeld(el.value); return el.value }
const kannPruefen = computed(() => {
  const a = jetzt.value
  if (!spielt.value) return false
  if (a.art === 'gehen') return gang.value.length > 0
  if (a.art === 'ziehen' || a.art === 'bauen' || a.art === 'kiste') return true
  if (a.art === 'fuellen') return scheiben.value > 0
  if (a.art === 'wahl') return wahl.value !== null
  if (a.art === 'schnitt') return schnitte.value.length === a.anzahl
  if (a.art === 'paare') return Object.keys(plaetze.value).length === a.richtig.length
  if (a.art === 'schieben') return Math.hypot(ort.value.x, ort.value.y) > 0.3
  if (a.art === 'hoehe') return linie.value >= 0
  if (a.art === 'zwei') return paar.value.length === 2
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
  else if (a.art === 'schnitt') schnitte.value = [...a.gut[0]]
  else if (a.art === 'paare') plaetze.value = { ...a.richtig }
  else if (a.art === 'bauen') bau.value = bauLoesung(a.h, a.c, vorher())
  else if (a.art === 'fuellen') scheiben.value = a.anzahl
  else if (a.art === 'wahl') wahl.value = a.richtig
  else if (a.art === 'kiste') kiste.value = kisteLoesung(a.c, kistenVorher())
  else if (a.art === 'schieben') ort.value = { x: grundseite(), y: 0 }
  else if (a.art === 'hoehe') linie.value = a.richtig
  else if (a.art === 'zwei') paar.value = [...a.richtig]
  else if (a.art === 'klappen') { wahl.value = a.richtig; weg.value = true; probiert.value = true }
}
/** Figuren aus den Aufgaben davor */
const vorher = () => Object.entries(gebaut.value).filter(([i]) => Number(i) < nr.value).map(([, b]) => b)
const kistenVorher = () => Object.entries(kisten.value).filter(([i]) => Number(i) < nr.value).map(([, k]) => k)
const merkeKiste = () => { kisten.value = { ...kisten.value, [nr.value]: { ...kiste.value } } }
const merkeBau = () => { gebaut.value = { ...gebaut.value, [nr.value]: { ...bau.value } } }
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
  else if (a.art === 'schnitt') { if (a.gut.some((g) => g.every((i) => schnitte.value.includes(i)))) f.richtig(); else f.falsch(a.tipp, loesen) }
  else if (a.art === 'paare') { const i = a.richtig.findIndex((k, x) => plaetze.value[x] !== k); if (i < 0) f.richtig(); else f.falsch(`Bei Figur ${i + 1} passt der Term noch nicht. ${a.tipp}`, loesen) }
  else if (a.art === 'bauen') {
    const t = bauTipp(bau.value, a.h, a.c, a.L)
    if (t) f.falsch(t, () => { loesen(); merkeBau() })
    else if (a.andere && schonGebaut(bau.value, vorher())) tipp.value = 'Diese Figur hattest du schon. Nimm für Rechteck 2 andere Seiten, nicht nur vertauschte.'
    else { merkeBau(); f.richtig() }
  }
  else if (a.art === 'fuellen') { if (scheiben.value === a.anzahl) f.richtig(); else f.falsch(scheiben.value < a.anzahl ? `Das sind erst ${scheiben.value * a.je} Würfel. Es braucht noch mehr.` : `Das sind schon ${scheiben.value * a.je} Würfel. Das ist zu viel.`, loesen) }
  else if (a.art === 'wahl') { if (wahl.value === a.richtig) f.richtig(); else f.falsch(a.tipps[wahl.value!] || a.tipp, loesen) }
  else if (a.art === 'kiste') {
    const t = kisteTipp(kiste.value, a.c, a.L)
    if (t) f.falsch(a.fest ? t.replace('Der Rauminhalt', 'Der Rauminhalt von Quader B') : t, () => { loesen(); merkeKiste() })
    else if (a.andere && kistenVorher().some((x) => gleicheKiste(x, kiste.value))) tipp.value = 'Diese Kiste hattest du schon. Nimm zwei andere Zahlen, nicht nur vertauschte.'
    else { merkeKiste(); f.richtig() }
  }
  else if (a.art === 'schieben') { if (ort.value.x === grundseite() && ort.value.y === 0) f.richtig(); else f.falsch(a.tipp, loesen) }
  else if (a.art === 'hoehe') { if (linie.value === a.richtig) f.richtig(); else f.falsch(a.tipps[linie.value] || a.tipp, loesen) }
  else if (a.art === 'zwei') { if (a.richtig.every((i) => paar.value.includes(i))) f.richtig(); else f.falsch(a.tipp, loesen) }
  else if (a.art === 'klappen') { if (wahl.value === a.richtig) { weg.value = true; f.richtig() } else f.falsch(a.tipps[wahl.value!] || a.tipp, loesen) }
}
standMelden(() => ({ ...f.stand(), eingabe: eingabe.value, wahl: wahl.value, satz: satz.value, muster: muster.value, gang: gang.value, weg: weg.value, probiert: probiert.value, laenge: laenge.value, schnitte: schnitte.value, plaetze: plaetze.value, bau: bau.value, gebaut: gebaut.value, scheiben: scheiben.value, kiste: kiste.value, kisten: kisten.value, ort: ort.value, linie: linie.value, paar: paar.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) rede.value = 2
  if (!spielt.value) return
  const a = jetzt.value
  if (a.art === 'satz') { satz.value = a.muster; muster.value = true } else loesen()
}
defineExpose({ richtigEinsetzen })
/** Die Scheibe in der Hand, so gross wie im Bild */
const handScheibe = computed(() => { const a = jetzt.value; if (a.art !== 'fuellen' || a.bild.art !== 'koerper') return null; const { b, h } = a.bild.teile[0]; return { ...quader('', b, h, { n: 1, alle: true }), teile: [{ b, h }] } })
function kisteSatz(k: QuaderMass, L: string, fest?: QuaderMass) { return `${fest ? 'Quader B: ' : ''}${k.b}\u00a0breit und ${k.h}\u00a0hoch: ${k.b}\u00a0⋅\u00a0${k.h}\u00a0=\u00a0${k.b * k.h}, also ${k.b * k.h}${L}` }
const farbe = (k: number) => `wahlknopf--${'abcd'[k]}`
</script>

<template>
  <div class="st fs" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="t" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild fs__bild" :aria-label="daten.bildText">
      <div v-if="bild.art === 'paare'" class="fs__paare" :class="{ 'st-wackel': wackeln }">
        <div v-for="(b, i) in bild.figuren" :key="i" class="fs__paar">
          <b class="fs__nummer">Figur {{ i + 1 }}</b>
          <FigurFeld class="fs__klein" :bild="b" still />
          <button type="button" class="fs__platz" :class="{ 'fs__platz--voll': karteBei(i), 'fs__platz--ueber': zug?.aktiv && zug.ueber === String(i) }" :data-ziel="i" :disabled="!spielt" :aria-label="karteBei(i) ? `Figur ${i + 1}: ${karteBei(i)}` : `Platz bei Figur ${i + 1}`" @pointerdown="plaetze[i] !== undefined && greif($event, plaetze[i])" @click="getippt(() => tippePlatz(i))">{{ karteBei(i) || '?' }}</button>
        </div>
      </div>
      <KoerperFeld v-else-if="bild.art === 'koerper'" :class="{ 'st-wackel': wackeln && (jetzt.art === 'fuellen' || jetzt.art === 'kiste') }" :bild="bild" :aktiv="spielt && jetzt.art === 'fuellen'" :ueber="zug?.aktiv && zug.ueber === 'kiste'" @greif="greif($event, HAND)" @dazu="getippt(() => scheibe(1))" @weg="getippt(() => scheibe(-1))" />
      <SchraegFeld
        v-else-if="bild.art === 'schraeg'" :class="{ 'st-wackel': wackeln && (jetzt.art === 'schieben' || jetzt.art === 'hoehe') }" :bild="bild" :aktiv="spielt"
        :ort="jetzt.art === 'schieben' && !gemacht ? ort : undefined" :weg="jetzt.art === 'klappen' ? weg : undefined" :linie="jetzt.art === 'hoehe' && !gemacht ? linie : undefined"
        @ort="(o) => { if (spielt) { ort = o; anders() } }" @klappe="klappe" @linie="(i) => { if (spielt) { linie = i; anders() } }"
      />
      <div v-else-if="bild.art === 'mehrere'" class="fs__mehrere" :class="{ 'st-wackel': wackeln && jetzt.art === 'zwei' }">
        <p v-if="bild.term" class="fs__mterm">{{ bild.term }}</p>
        <button v-for="(b, i) in bild.figuren" :key="i" type="button" class="fs__eine" :class="{ 'fs__eine--an': gemacht || jetzt.art !== 'zwei' ? bild.hell?.includes(i) : paar.includes(i) }" :disabled="!spielt || jetzt.art !== 'zwei'" :aria-pressed="paar.includes(i)" :aria-label="`Figur ${BUCHSTABEN[i]}`" @click="waehlePaar(i)">
          <b class="fs__nummer">{{ BUCHSTABEN[i] }}</b><SchraegFeld class="fs__viertel" :bild="b" still />
        </button>
      </div>
      <FigurFeld
        v-else
        :class="{ 'st-wackel': wackeln && (jetzt.art === 'gehen' || jetzt.art === 'schnitt' || jetzt.art === 'bauen' || jetzt.art === 'ziehen') }" :bild="bild" :aktiv="spielt"
        :gang="jetzt.art === 'gehen' && !gemacht ? gang : undefined" :weg="jetzt.art === 'klappen' ? weg : undefined" :schnitte="jetzt.art === 'schnitt' && !gemacht ? schnitte : undefined" :laenge="jetzt.art === 'ziehen' && !gemacht ? laenge : undefined"
        @seite="seite" @klappe="klappe" @schnitt="schneide" @laenge="(n) => { if (spielt) { laenge = n; anders() } }"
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
        <p v-else-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.art === 'bauen' && gebaut[i] ? `${bauTerm(gebaut[i], a.L)}: Rechteck 2 ${gebaut[i].weg ? 'fehlt' : 'kommt dazu'}, ${gebaut[i].p}\u00a0⋅\u00a0${gebaut[i].q}\u00a0=\u00a0${gebaut[i].p * gebaut[i].q}` : a.art === 'kiste' && kisten[i] ? kisteSatz(kisten[i], a.L, a.fest) : a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'zahl'" class="st-satz">{{ a.vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Deine Zahl" :value="eingabe" @input="eingabe = nurZahl($event); anders()" @keydown.enter.prevent="pruefen" />{{ a.nach }}</p>
          <p v-if="a.art === 'term'" class="st-satz">Term: <input class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Dein Term" :value="eingabe" @input="eingabe = termFeld($event); anders()" @keydown.enter.prevent="pruefen" /></p>
          <div v-if="a.art === 'paare'" class="fs__karten" role="group" aria-label="Karten">
            <button v-for="(x, k) in a.karten" :key="k" type="button" class="fs__karte" :class="{ 'fs__karte--fort': liegt(k), 'fs__karte--an': gewaehlt === k }" :disabled="Object.values(plaetze).includes(k)" @pointerdown="greif($event, k)" @click="getippt(() => { gewaehlt = gewaehlt === k ? null : k })">{{ x }}</button>
          </div>
          <div v-if="a.art === 'bauen'" class="fs__bau">
            <div v-if="a.wahl" class="fs__art" role="radiogroup" aria-label="Rechteck 2">
              <button v-for="w in [false, true]" :key="String(w)" type="button" class="st-knopf st-knopf--zweit" :class="{ 'fs__art--an': bau.weg === w }" role="radio" :aria-checked="bau.weg === w" @click="baue({ weg: w })">Rechteck 2 {{ w ? 'fehlt' : 'kommt dazu' }}</button>
            </div>
            <div v-for="z in ([['h', 'Rechteck 1: Breite', BAU_MAX, 2], ['p', 'Rechteck 2: Länge', BAU_MAX, 1], ['q', 'Rechteck 2: Breite', bauBreite(bau), 1]] as const)" :key="z[0]" class="fs__stellen">
              <span>{{ z[1] }}</span>
              <button type="button" class="st-knopf st-knopf--zweit" :aria-label="`${z[1]} kleiner`" :disabled="bau[z[0]] <= z[3]" @click="baue({ [z[0]]: bau[z[0]] - 1 })">−</button>
              <b>{{ bau[z[0]] }}</b>
              <button type="button" class="st-knopf st-knopf--zweit" :aria-label="`${z[1]} grösser`" :disabled="bau[z[0]] >= z[2]" @click="baue({ [z[0]]: bau[z[0]] + 1 })">+</button>
            </div>
          </div>
          <div v-if="a.art === 'kiste'" class="fs__bau">
            <div v-for="z in ([['b', 'Breite'], ['h', 'Höhe']] as const)" :key="z[0]" class="fs__stellen">
              <span>{{ a.fest ? `Quader B: ${z[1]}` : z[1] }}</span>
              <button type="button" class="st-knopf st-knopf--zweit" :aria-label="`${z[1]} kleiner`" :disabled="kiste[z[0]] <= 1" @click="stelleKiste({ [z[0]]: kiste[z[0]] - 1 })">−</button>
              <b>{{ kiste[z[0]] }}</b>
              <button type="button" class="st-knopf st-knopf--zweit" :aria-label="`${z[1]} grösser`" :disabled="kiste[z[0]] >= KISTE_MAX" @click="stelleKiste({ [z[0]]: kiste[z[0]] + 1 })">+</button>
            </div>
          </div>
          <div v-if="a.art === 'wahl'" class="fs__wahl wahlgruppe" role="radiogroup">
            <button v-for="(t, k) in a.antworten" :key="k" type="button" class="wahlknopf fs__antwort" :class="[farbe(k), { 'wahlknopf--an': wahl === k }]" role="radio" :aria-checked="wahl === k" @click="wahl = k; anders()">{{ t }}</button>
          </div>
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
    <Teleport to="body"><span v-if="zug?.aktiv && jetzt.art === 'paare'" class="fs__karte fs__hand" :style="handStil(zug)" aria-hidden="true">{{ jetzt.karten[zug.teil] }}</span></Teleport>
    <Teleport to="body"><span v-if="zug?.aktiv && handScheibe" class="fs__scheibe" :style="{ ...handStil(zug, 0), width: `${zug.breite}px` }" aria-hidden="true"><KoerperFeld :bild="handScheibe" still ohne-schrift /></span></Teleport>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.fs__bild { display: flex; flex-direction: column; justify-content: center; min-height: 330px; box-sizing: border-box; }
.fs__paare { display: grid; gap: 8px; width: 100%; }
.fs__paar { display: grid; grid-template-columns: 62px minmax(0, 1fr) 128px; align-items: center; gap: 10px; }
.fs__nummer { font-size: 16px; color: var(--aufg-gold-text); }
.fs__klein { --ff-mass: 0.68px; --ff-hoch: 124px; --ff-schrift: 28px; }
.fs__platz, .fs__karte { box-sizing: border-box; display: grid; place-items: center; min-height: 48px; padding: 4px 10px; border: 2px dashed var(--aufg-gold-rand); border-radius: 10px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 800; touch-action: none; user-select: none; -webkit-user-select: none; }
.fs__platz--voll, .fs__karte { border-style: solid; background: var(--st-tafel); }
.fs__platz--voll:not(:disabled), .fs__karte { cursor: grab; }
.fs__platz--ueber, .fs__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.fs__mehrere { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: 100%; }
.fs__mterm { grid-column: 1 / -1; margin: 0; text-align: center; font-size: 22px; font-weight: 800; color: var(--aufg-frage-text); }
.fs__eine { display: grid; align-content: space-between; min-width: 0; padding: 8px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: transparent; font: inherit; text-align: left; }
.fs__eine:not(:disabled) { cursor: pointer; }
.fs__eine--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); outline: 2px solid var(--aufg-gold-1); }
.fs__viertel { --ff-mass: 0.8px; --ff-hoch: 130px; --ff-schrift: 34px; }
.fs__karten { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.fs__karte--fort { opacity: 0.25; cursor: default; border-style: dashed; }
.fs__hand { position: fixed; left: 0; top: 0; z-index: 60; min-width: 110px; pointer-events: none; border-color: var(--aufg-gold-1); }
.fs__scheibe { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; }
.fs__bau { display: grid; gap: 10px; }
.fs__art { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.fs__art .st-knopf { width: 100%; padding-inline: 8px; }
.fs__art--an { outline: 3px solid var(--aufg-gold-1); outline-offset: -1px; }
.fs__stellen { display: grid; grid-template-columns: minmax(0, 1fr) 52px 34px 52px; align-items: center; gap: 8px; font-size: 18px; font-weight: 700; color: var(--aufg-frage-text); }
.fs__stellen b { text-align: center; font-size: 21px; }
.fs__stellen .st-knopf { min-width: 0; padding-inline: 0; }
.fs__wahl { display: grid; gap: 12px; }
.fs__antwort { min-height: 52px; padding: 10px 16px; font: inherit; font-size: 19px; line-height: 1.3; text-align: left; }
@media (max-width: 760px) {
  .fs__bild { position: sticky; top: 6px; z-index: 2; min-height: 0; padding: 8px 6px; background: linear-gradient(var(--aufg-zweit-flaeche), var(--aufg-zweit-flaeche)), var(--st-tafel); }
  .fs__antwort { font-size: 17px; }
  .fs__paar { grid-template-columns: minmax(0, 1fr) 84px; gap: 2px 8px; }
  .fs__nummer { grid-column: 2; align-self: end; font-size: 14px; }
  .fs__klein { grid-column: 1; grid-row: 1 / span 2; --ff-hoch: 88px; --ff-schrift: 32px; }
  .fs__mehrere { gap: 6px; }
  .fs__eine { padding: 4px 6px; }
  .fs__viertel { --ff-hoch: 92px; --ff-schrift: 44px; }
  .fs__platz { grid-column: 2; align-self: start; }
  .fs__platz { min-height: 44px; padding: 4px; font-size: 17px; }
  .fs__stellen { grid-template-columns: minmax(0, 1fr) 44px 26px 44px; gap: 6px; font-size: 15px; line-height: 1.2; }
  .fs__art .st-knopf { font-size: 15px; }
}
</style>

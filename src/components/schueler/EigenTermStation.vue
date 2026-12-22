<script setup lang="ts">
/* Station «Dein eigener Term» (Lektion «Terme umformen», Schritt 2): aus Karten einen anderen, aber gleichen Term bauen, danach selbst einen schreiben. */
import { computed, ref } from 'vue'
import { latteTerm, type EigenTerm } from '../../api/lernenL4'
import { termGleich, termWert } from '../../api/termPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import { useZiehen } from './ziehen'

const props = defineProps<{ daten: EigenTerm; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
interface Karte { id: number; t: string }
let zaehler = 0
const neu = (t: string): Karte => ({ id: (zaehler += 1), t })
const reihe = ref<Karte[]>(f.z<string[]>('reihe', []).map(neu))
const term = ref(f.z('term', ''))
const satz = ref(f.z('satz', ''))
const muster = ref(f.z('muster', false))
/** Die eigenen Terme bleiben bei den erledigten Aufgaben stehen */
const eigene = ref<string[]>(f.z('eigene', []))
function naechste() { reihe.value = []; term.value = '' }
const baut = computed(() => offen.value && jetzt.value.art === 'bauen')
const gebaut = computed(() => reihe.value.map((k) => k.t).join('+'))

/* ---------- Ziehen: aus dem Vorrat in die Reihe, in der Reihe umstellen oder hinaus ---------- */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<Karte>({ darf: () => baut.value, fallen: (k, ziel) => {
  tipp.value = ''
  const andere = reihe.value.filter((x) => x.id !== k.id)
  if (ziel === null) { reihe.value = andere; return }
  if (andere.length >= props.daten.platz) { tipp.value = 'Die Reihe ist voll. Ziehe zuerst eine Karte hinaus.'; return }
  const vor = andere.findIndex((x) => String(x.id) === ziel)
  reihe.value = vor < 0 ? [...andere, k] : [...andere.slice(0, vor), k, ...andere.slice(vor)]
} })
function lege(t: string) { if (!baut.value) return; tipp.value = reihe.value.length >= props.daten.platz ? 'Die Reihe ist voll. Ziehe zuerst eine Karte hinaus.' : ''; if (!tipp.value) reihe.value.push(neu(t)) }
function nimm(id: number) { if (baut.value) { reihe.value = reihe.value.filter((x) => x.id !== id); tipp.value = '' } }

const kannPruefen = computed(() => offen.value && (jetzt.value.art === 'bauen' ? reihe.value.length > 0 : jetzt.value.art === 'schreiben' && term.value.trim() !== ''))
function loesen() {
  const a = jetzt.value
  if (a.art === 'satz') { satz.value = a.muster!; muster.value = true; return }
  if (a.art === 'bauen') reihe.value = a.loesung.map(neu)
  else term.value = a.loesung.join('+')
  eigene.value[nr.value] = a.loesung.join('+')
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value, mein = (a.art === 'bauen' ? gebaut.value : term.value).toLowerCase().replace(/\s+/g, '')
  const kurz = latteTerm(a.lang, a.kurz)
  /* Noch kein Fehler, nur ein Hinweis auf den Auftrag */
  if (mein === a.ziel) { tipp.value = 'Das ist genau derselbe Term. Er soll anders aussehen.'; return }
  if (termGleich(mein, kurz)) {
    if (mein.split(/[+\-−]/).length < a.mindestens) { tipp.value = a.art === 'bauen' ? `Der Term ist gleich. Brauche aber mindestens ${a.mindestens} Karten.` : `Der Term ist gleich. Er soll aber mindestens ${a.mindestens} Teile haben.`; return }
    eigene.value[nr.value] = mein; f.richtig(); return
  }
  /* Welcher Teil stimmt nicht? Wert bei 0 ist die Zahl, der Zuwachs von 0 auf 1 sind die n */
  const [w0, w1] = [termWert(mein, 0), termWert(mein, 1)]
  f.falsch(w0 === null || w1 === null ? 'Das ist noch kein vollständiger Term. Brauche nur n, Zahlen und +.'
    : w0 === a.kurz ? 'Die Zahlen stimmen. Zähle die n nochmals.'
      : w1 - w0 === a.lang ? 'Die Anzahl der n stimmt. Zähle die Zahlen ohne n nochmals zusammen.'
        : 'Zähle zuerst nur die n, dann nur die Zahlen ohne n.', loesen)
}
const danach = (i: number) => { const a = aufgaben[i], kurz = latteTerm(a.lang, a.kurz); return a.art === 'satz' ? a.danach : `${eigene.value[i]} ${eigene.value[i] === kurz ? `ergibt immer gleich viel wie ${a.ziel}` : `ist kurz geschrieben ${kurz}${a.ziel === kurz ? '' : `, genau wie ${a.ziel}`}`}.` }
standMelden(() => ({ ...f.stand(), reihe: reihe.value.map((k) => k.t), term: term.value, satz: satz.value, muster: muster.value, eigene: eigene.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st et-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild et" :aria-label="daten.bildText" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
      <div v-if="jetzt.art !== 'satz'" class="et__vorrat" role="group" aria-label="Vorrat">
        <button v-for="t in daten.karten" :key="t" type="button" class="et__karte" :class="{ 'et__karte--n': t.includes('n'), 'et__karte--an': baut }" :disabled="!baut" :aria-label="`Karte ${t} legen`" @pointerdown="greif($event, neu(t))" @click="getippt(() => lege(t))">{{ t }}</button>
      </div>
      <p class="et__ziel">Gleich viel wie <b>{{ rede >= 2 ? jetzt.ziel : '?' }}</b></p>
      <div v-if="jetzt.art !== 'satz'" class="et__reihe" :class="{ 'et__reihe--ueber': zug?.aktiv && zug.ueber !== null, 'st-wackel': wackeln && jetzt.art === 'bauen' }" :data-ziel="baut ? 'ende' : undefined">
        <b v-if="jetzt.art === 'schreiben' && term.trim()" class="et__getippt">{{ term }}</b>
        <span v-else-if="!reihe.length" class="et__leer">{{ baut ? 'Ziehe Karten hierher' : 'Hier entsteht dein Term' }}</span>
        <span v-for="(k, i) in reihe" :key="k.id" class="et__glied">
          <i v-if="i">+</i>
          <button type="button" class="et__karte" :class="{ 'et__karte--n': k.t.includes('n'), 'et__karte--fort': zug?.aktiv && zug.teil.id === k.id, 'et__karte--vor': zug?.aktiv && zug.ueber === String(k.id) && zug.teil.id !== k.id }" :data-ziel="baut ? k.id : undefined" :disabled="!baut" :aria-label="`Karte ${k.t} wegnehmen`" @pointerdown="greif($event, k)" @click="getippt(() => nimm(k.id))">{{ k.t }}</button>
        </span>
      </div>
      <Teleport to="body"><span v-if="zug?.aktiv" class="et__karte et__hand" :class="{ 'et__karte--n': zug.teil.t.includes('n') }" :style="{ width: `${zug.breite}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true">{{ zug.teil.t }}</span></Teleport>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ danach(i) }}</p>
        <template v-else-if="i === nr && a.art === 'satz'">
          <textarea v-model="satz" class="st-textfeld" rows="3" maxlength="300" :disabled="muster" placeholder="Schreibe hier einen Satz." aria-label="Dein Satz" />
          <div v-if="!muster" class="st-knoepfe"><button type="button" class="st-knopf" :disabled="satz.trim().length < 12" @click="muster = true">Fertig</button></div>
          <template v-else>
            <p class="st-meldung"><b>So könnte eine Antwort lauten:</b> {{ a.muster }}</p>
            <p class="st-satz">Sagt dein Satz dasselbe?</p>
            <div class="st-knoepfe">
              <button type="button" class="st-knopf" @click="f.richtig">Ähnlich</button>
              <button type="button" class="st-knopf st-knopf--zweit" @click="f.richtig">Anders</button>
            </div>
          </template>
        </template>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'schreiben'" class="st-satz">Dein Term: <input v-model="term" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="18" aria-label="Dein Term" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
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
.et { display: flex; flex-direction: column; gap: 18px; }
.et__vorrat { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
/* Eine Term-Karte: im Stapel, beim Ziehen und am Ziel gleich */
.et__karte { display: grid; place-items: center; box-sizing: border-box; min-height: 54px; padding: 6px 10px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 800; white-space: nowrap; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.et__karte:disabled { cursor: default; }
.et__hand { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; border-color: var(--aufg-gold-1); box-shadow: var(--knopf-kopf-schatten); }
.et__karte { min-width: 58px; background: var(--st-einmal); }
/* Farben wie bei den Brettern: türkis gehört zu n, grau zur Zahl */
.et__karte--n { background: var(--st-jedes); color: var(--farbe-kopf); }
.et__karte--an { border-color: var(--aufg-gold-1); }
.et__karte--fort { opacity: 0.35; border-style: dashed; }
.et__karte--vor { box-shadow: -5px 0 0 var(--aufg-gold-1); }
.et__ziel { margin: 0; text-align: center; font-size: 18px; font-weight: 600; color: var(--aufg-text-leise); }
.et__ziel b { font-size: 24px; color: var(--aufg-gold-text); }
.et__reihe { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; box-sizing: border-box; min-height: 82px; padding: 12px; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; }
.et__reihe--ueber { border-color: var(--aufg-gold-1); }
.et__glied { display: inline-flex; align-items: center; gap: 8px; }
.et__glied i { font-style: normal; font-size: 22px; font-weight: 800; color: var(--aufg-text-leise); }
.et__getippt { font-size: 24px; color: var(--aufg-frage-text); }
.et__leer { font-size: 17px; font-weight: 600; color: var(--aufg-text-leise); }
@media (max-width: 760px) { .et__karte { min-width: 48px; min-height: 48px; font-size: 18px; } .et__reihe { min-height: 134px; gap: 6px; } }
</style>

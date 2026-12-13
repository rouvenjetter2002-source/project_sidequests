<script setup lang="ts">
/* Die Felder der 8 weiteren Aufgabenarten im Aufgaben-Editor (Wort, Mehrfachauswahl, Lückentext, Reihenfolge, Gruppen, Verbinden, Zahlenstrahl, Stelle im Bild) */
import { computed, ref, watch } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import AppToggle from '../ui/AppToggle.vue'
import AppIcon from '../../icons/AppIcon.vue'
import {
  GRUPPEN,
  LUECKEN,
  MEHRFACH,
  RADIEN,
  REIHENFOLGE,
  VERBINDEN,
  WORT,
  gruppeEntfernen,
  hubBildAdressen,
  type BildStelleEntwurf,
  type Fehler,
  type GruppenDb,
  type LueckenEntwurf,
  type MehrfachEntwurf,
  type NeuEntwurf,
  type Radius,
  type ReihenfolgeDb,
  type StrahlEntwurf,
  type VerbindenDb,
  type WortEntwurf,
} from '../../api'

const props = defineProps<{
  neu: NeuEntwurf
  fehler: Fehler
  /** Speicherpfad des Bildes zur Frage (für «Stelle im Bild») */
  bildPfad: string | null
}>()

const BUCHSTABEN = ['A', 'B', 'C', 'D', 'E', 'F']
const fe = (k: string) => props.fehler[k]

const wort = computed(() => props.neu.d as WortEntwurf)
const mehr = computed(() => props.neu.d as MehrfachEntwurf)
const lue = computed(() => props.neu.d as LueckenEntwurf)
const rei = computed(() => props.neu.d as ReihenfolgeDb)
const gru = computed(() => props.neu.d as GruppenDb)
const ver = computed(() => props.neu.d as VerbindenDb)
const strahl = computed(() => props.neu.d as StrahlEntwurf)
const bs = computed(() => props.neu.d as BildStelleEntwurf)

/* Wort */
const wortAuchDazu = () => wort.value.auch.length < WORT.auchMax && wort.value.auch.push('')
const wortFehlerDazu = () => wort.value.fehler.length < WORT.fehlerMax && wort.value.fehler.push({ wert: '', text: '' })

/* Mehrfachauswahl */
function mehrDazu() {
  if (mehr.value.antworten.length >= MEHRFACH.max) return
  mehr.value.antworten.push('')
  mehr.value.richtig.push(false)
}
function mehrWeg(i: number) {
  if (mehr.value.antworten.length <= MEHRFACH.min) return
  mehr.value.antworten.splice(i, 1)
  mehr.value.richtig.splice(i, 1)
}

/* Lückentext */
const lueModi = [
  { id: 'tippen', label: 'Schüler tippen das Wort' },
  { id: 'waehlen', label: 'Schüler wählen aus Wörtern' },
]
const lueAblenkerDazu = () => lue.value.ablenker.length < LUECKEN.ablenkerMax && lue.value.ablenker.push('')

/* Reihenfolge */
function reiDazu() {
  if (rei.value.eintraege.length < REIHENFOLGE.max) rei.value.eintraege.push('')
}
function reiWeg(i: number) {
  if (rei.value.eintraege.length > REIHENFOLGE.min) rei.value.eintraege.splice(i, 1)
}

/* Gruppen */
function gruppeDazu() {
  if (gru.value.gruppen.length < GRUPPEN.gruppenMax) gru.value.gruppen.push('')
}
function gruppeWeg(i: number) {
  const neu = gruppeEntfernen(gru.value, i)
  gru.value.gruppen = neu.gruppen
  gru.value.karten = neu.karten
}
function karteDazu() {
  if (gru.value.karten.length < GRUPPEN.kartenMax) gru.value.karten.push({ text: '', gruppe: 0 })
}
function karteWeg(i: number) {
  if (gru.value.karten.length > GRUPPEN.kartenMin) gru.value.karten.splice(i, 1)
}

/* Verbinden */
function paarDazu() {
  if (ver.value.paare.length < VERBINDEN.max) ver.value.paare.push({ links: '', rechts: '' })
}
function paarWeg(i: number) {
  if (ver.value.paare.length > VERBINDEN.min) ver.value.paare.splice(i, 1)
}

/* Stelle im Bild */
const radien = [
  { id: 'klein', label: 'Klein (genau)' },
  { id: 'mittel', label: 'Mittel' },
  { id: 'gross', label: 'Gross (ungefähr)' },
]
const radiusWahl = computed({
  get: () => bs.value.radius as string,
  set: (v: string) => (bs.value.radius = v as Radius),
})
const bildUrl = ref<string | undefined>()
watch(
  () => props.bildPfad,
  async (pfad) => {
    bildUrl.value = undefined
    if (!pfad) return
    try {
      bildUrl.value = (await hubBildAdressen([pfad])).get(pfad)
    } catch {
      /* ohne Bild weiter */
    }
  },
  { immediate: true },
)
const bildEl = ref<HTMLImageElement | null>(null)
function stelleSetzen(e: MouseEvent) {
  if (!bildEl.value) return
  const r = bildEl.value.getBoundingClientRect()
  if (!r.width || !r.height) return
  bs.value.x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
  bs.value.y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
}
</script>

<template>
  <!-- Wort eingeben -->
  <template v-if="neu.art === 'wort'">
    <fieldset class="gruppe">
      <legend>Richtiges Wort</legend>
      <AppInput v-model="wort.loesung" label="Richtiges Wort" pflicht :hinweis="`Höchstens ${WORT.max} Zeichen`" :fehler="fe('loesung')" />
      <div v-for="(_, i) in wort.auch" :key="i" class="zeile">
        <AppInput v-model="wort.auch[i]" :label="`Weitere richtige Schreibweise ${i + 1}`" :fehler="fe(`auch.${i}`)" class="breit" />
        <button type="button" class="rund" :aria-label="`Schreibweise ${i + 1} entfernen`" title="Entfernen" @click="wort.auch.splice(i, 1)"><AppIcon name="papierkorb" :size="18" /></button>
      </div>
      <p v-if="fe('auch')" class="fehler"><AppIcon name="warnung" :size="16" /> {{ fe('auch') }}</p>
      <AppButton v-if="wort.auch.length < WORT.auchMax" text="Weitere richtige Schreibweise" icon="plus" variante="sekundaer" groesse="klein" class="links" @click="wortAuchDazu" />
      <AppToggle v-model="wort.gross" label="Gross- und Kleinschreibung muss stimmen" hinweis="Aus: «bern» und «Bern» sind beide richtig. Umlaute und Akzente müssen immer stimmen." />
    </fieldset>
    <fieldset class="gruppe">
      <legend>Typische Fehler <span class="leise">(freiwillig, höchstens {{ WORT.fehlerMax }})</span></legend>
      <p class="leise klein">Ein falsches Wort, das Schüler oft schreiben, mit einem Satz dazu. Beispiel: Wort «Zürich», Satz «Zürich ist die grösste Stadt, aber nicht die Hauptstadt.»</p>
      <div v-for="(f, i) in wort.fehler" :key="i" class="zeile">
        <AppInput v-model="f.wert" :label="`Falsches Wort ${i + 1}`" class="mittel" />
        <AppInput v-model="f.text" :label="`Satz dazu ${i + 1}`" :fehler="fe(`fehler.${i}`)" class="breit" />
        <button type="button" class="rund" :aria-label="`Typischen Fehler ${i + 1} entfernen`" title="Entfernen" @click="wort.fehler.splice(i, 1)"><AppIcon name="papierkorb" :size="18" /></button>
      </div>
      <AppButton v-if="wort.fehler.length < WORT.fehlerMax" text="Typischen Fehler hinzufügen" icon="plus" variante="sekundaer" groesse="klein" class="links" @click="wortFehlerDazu" />
    </fieldset>
  </template>

  <!-- Mehrfachauswahl -->
  <fieldset v-else-if="neu.art === 'mehrfach'" class="gruppe">
    <legend>Antworten <span class="leise">(markiere alle richtigen)</span></legend>
    <div v-for="(_, i) in mehr.antworten" :key="i" class="zeile">
      <label class="haken-wahl" :title="`Antwort ${BUCHSTABEN[i]} ist richtig`">
        <input v-model="mehr.richtig[i]" type="checkbox" />
        <span class="haken-wahl__punkt" aria-hidden="true"><AppIcon name="haken" :size="16" /></span>
        <span class="nur-vorlesen">Antwort {{ BUCHSTABEN[i] }} ist richtig</span>
      </label>
      <AppInput v-model="mehr.antworten[i]" :label="`Antwort ${BUCHSTABEN[i]}`" :fehler="fe(`antwort.${i}`)" class="breit" />
      <button type="button" class="rund" :disabled="mehr.antworten.length <= MEHRFACH.min" :aria-label="`Antwort ${BUCHSTABEN[i]} entfernen`" title="Antwort entfernen" @click="mehrWeg(i)"><AppIcon name="papierkorb" :size="18" /></button>
    </div>
    <p v-if="fe('antworten') || fe('richtig')" class="fehler"><AppIcon name="warnung" :size="16" /> {{ fe('antworten') || fe('richtig') }}</p>
    <AppButton v-if="mehr.antworten.length < MEHRFACH.max" text="Antwort hinzufügen" icon="plus" variante="sekundaer" groesse="klein" class="links" @click="mehrDazu" />
    <AppToggle v-model="mehr.verraten" label="Anzahl verraten" hinweis="Die Schüler lesen «Wähle 2 Antworten». Aus: «Wähle alle richtigen Antworten.»" />
    <AppToggle v-model="mehr.mischen" label="Antworten mischen" hinweis="Nur genau die richtigen Antworten zusammen zählen als richtig." />
  </fieldset>

  <!-- Lückentext -->
  <fieldset v-else-if="neu.art === 'luecken'" class="gruppe">
    <legend>Text mit Lücken</legend>
    <AppInput v-model="lue.text" label="Text" :zeilen="4" pflicht :hinweis="`Setze jede Lücke in doppelte eckige Klammern. Beispiel: Der [[Rhein]] fliesst durch [[Basel]]. (1 bis ${LUECKEN.luecken} Lücken, höchstens ${LUECKEN.textMax} Zeichen)`" :fehler="fe('text')" />
    <fieldset class="gruppe gruppe--innen">
      <legend>Wie lösen die Schüler die Lücken?</legend>
      <AppPillGroup v-model="lue.modus" :optionen="lueModi" label="Wie lösen die Schüler die Lücken?" />
    </fieldset>
    <template v-if="lue.modus === 'waehlen'">
      <p class="leise klein">Die Schüler sehen die richtigen Wörter in zufälliger Reihenfolge. Du kannst bis zu {{ LUECKEN.ablenkerMax }} falsche Wörter dazugeben.</p>
      <div v-for="(_, i) in lue.ablenker" :key="i" class="zeile">
        <AppInput v-model="lue.ablenker[i]" :label="`Falsches Wort ${i + 1}`" :fehler="fe(`ablenker.${i}`)" class="breit" />
        <button type="button" class="rund" :aria-label="`Falsches Wort ${i + 1} entfernen`" title="Entfernen" @click="lue.ablenker.splice(i, 1)"><AppIcon name="papierkorb" :size="18" /></button>
      </div>
      <AppButton v-if="lue.ablenker.length < LUECKEN.ablenkerMax" text="Falsches Wort hinzufügen" icon="plus" variante="sekundaer" groesse="klein" class="links" @click="lueAblenkerDazu" />
    </template>
    <AppToggle v-model="lue.gross" label="Gross- und Kleinschreibung muss stimmen" />
  </fieldset>

  <!-- Reihenfolge -->
  <fieldset v-else-if="neu.art === 'reihenfolge'" class="gruppe">
    <legend>Einträge <span class="leise">(in der richtigen Reihenfolge)</span></legend>
    <p class="leise klein">Schreibe sie so, wie sie richtig sind. Die Schüler bekommen sie gemischt.</p>
    <div v-for="(_, i) in rei.eintraege" :key="i" class="zeile">
      <span class="nummer" aria-hidden="true">{{ i + 1 }}</span>
      <AppInput v-model="rei.eintraege[i]" :label="`Eintrag ${i + 1}`" :fehler="fe(`eintrag.${i}`)" class="breit" />
      <button type="button" class="rund" :disabled="rei.eintraege.length <= REIHENFOLGE.min" :aria-label="`Eintrag ${i + 1} entfernen`" title="Entfernen" @click="reiWeg(i)"><AppIcon name="papierkorb" :size="18" /></button>
    </div>
    <p v-if="fe('eintraege')" class="fehler"><AppIcon name="warnung" :size="16" /> {{ fe('eintraege') }}</p>
    <AppButton v-if="rei.eintraege.length < REIHENFOLGE.max" text="Eintrag hinzufügen" icon="plus" variante="sekundaer" groesse="klein" class="links" @click="reiDazu" />
    <div class="zeile">
      <AppInput v-model="rei.anfang" label="Beschriftung Anfang (freiwillig)" hinweis="zum Beispiel «klein»" :fehler="fe('anfang')" class="mittel" />
      <AppInput v-model="rei.ende" label="Beschriftung Ende (freiwillig)" hinweis="zum Beispiel «gross»" :fehler="fe('ende')" class="mittel" />
    </div>
  </fieldset>

  <!-- In Gruppen sortieren -->
  <template v-else-if="neu.art === 'gruppen'">
    <fieldset class="gruppe">
      <legend>Gruppen <span class="leise">(2 oder 3)</span></legend>
      <div v-for="(_, i) in gru.gruppen" :key="i" class="zeile">
        <AppInput v-model="gru.gruppen[i]" :label="`Gruppe ${i + 1}`" :hinweis="`Höchstens ${GRUPPEN.gruppeText} Zeichen`" :fehler="fe(`gruppe.${i}`)" class="breit" />
        <button type="button" class="rund" :disabled="gru.gruppen.length <= GRUPPEN.gruppenMin" :aria-label="`Gruppe ${i + 1} entfernen`" title="Gruppe entfernen" @click="gruppeWeg(i)"><AppIcon name="papierkorb" :size="18" /></button>
      </div>
      <p v-if="fe('gruppen')" class="fehler"><AppIcon name="warnung" :size="16" /> {{ fe('gruppen') }}</p>
      <AppButton v-if="gru.gruppen.length < GRUPPEN.gruppenMax" text="Gruppe hinzufügen" icon="plus" variante="sekundaer" groesse="klein" class="links" @click="gruppeDazu" />
    </fieldset>
    <fieldset class="gruppe">
      <legend>Karten <span class="leise">({{ GRUPPEN.kartenMin }} bis {{ GRUPPEN.kartenMax }}, jede gehört zu einer Gruppe)</span></legend>
      <div v-for="(k, i) in gru.karten" :key="i" class="zeile">
        <AppInput v-model="k.text" :label="`Karte ${i + 1}`" :fehler="fe(`karte.${i}`)" class="breit" />
        <label class="wahl">
          <span class="wahl__name">gehört zu</span>
          <select v-model="k.gruppe" class="wahl__feld" :aria-label="`Gruppe der Karte ${i + 1}`">
            <option v-for="(g, gi) in gru.gruppen" :key="gi" :value="gi">{{ g.trim() || `Gruppe ${gi + 1}` }}</option>
          </select>
        </label>
        <button type="button" class="rund" :disabled="gru.karten.length <= GRUPPEN.kartenMin" :aria-label="`Karte ${i + 1} entfernen`" title="Karte entfernen" @click="karteWeg(i)"><AppIcon name="papierkorb" :size="18" /></button>
      </div>
      <p v-if="fe('karten')" class="fehler"><AppIcon name="warnung" :size="16" /> {{ fe('karten') }}</p>
      <AppButton v-if="gru.karten.length < GRUPPEN.kartenMax" text="Karte hinzufügen" icon="plus" variante="sekundaer" groesse="klein" class="links" @click="karteDazu" />
    </fieldset>
  </template>

  <!-- Verbinden -->
  <fieldset v-else-if="neu.art === 'verbinden'" class="gruppe">
    <legend>Paare <span class="leise">({{ VERBINDEN.min }} bis {{ VERBINDEN.max }}, höchstens {{ VERBINDEN.text }} Zeichen pro Feld)</span></legend>
    <p class="leise klein">Links steht, was zuerst kommt, rechts das passende dazu. Die Schüler sehen die rechte Seite gemischt.</p>
    <div v-for="(p, i) in ver.paare" :key="i" class="zeile">
      <AppInput v-model="p.links" :label="`Links ${i + 1}`" :fehler="fe(`links.${i}`)" class="breit" />
      <AppInput v-model="p.rechts" :label="`Rechts ${i + 1}`" :fehler="fe(`rechts.${i}`)" class="breit" />
      <button type="button" class="rund" :disabled="ver.paare.length <= VERBINDEN.min" :aria-label="`Paar ${i + 1} entfernen`" title="Paar entfernen" @click="paarWeg(i)"><AppIcon name="papierkorb" :size="18" /></button>
    </div>
    <p v-if="fe('paare')" class="fehler"><AppIcon name="warnung" :size="16" /> {{ fe('paare') }}</p>
    <AppButton v-if="ver.paare.length < VERBINDEN.max" text="Paar hinzufügen" icon="plus" variante="sekundaer" groesse="klein" class="links" @click="paarDazu" />
  </fieldset>

  <!-- Zahlenstrahl -->
  <fieldset v-else-if="neu.art === 'zahlenstrahl'" class="gruppe">
    <legend>Zahlenstrahl</legend>
    <div class="zeile zeile--umbruch">
      <AppInput v-model="strahl.anfang" label="Anfang" pflicht class="schmal" :fehler="fe('anfang')" />
      <AppInput v-model="strahl.ende" label="Ende" pflicht class="schmal" :fehler="fe('ende')" />
      <AppInput v-model="strahl.abschnitte" label="Abschnitte" pflicht class="schmal" hinweis="2 bis 20" :fehler="fe('abschnitte')" />
      <AppInput v-model="strahl.wert" label="Gesuchte Zahl" pflicht class="schmal" hinweis="liegt auf einem Teilstrich" :fehler="fe('wert')" />
    </div>
    <p class="leise klein">Die Schüler sehen nur Anfang und Ende angeschrieben und tippen auf den Teilstrich der gesuchten Zahl. Beispiel: Anfang 0, Ende 1, 10 Abschnitte, gesucht 0.7. Dezimalzahlen mit Punkt oder Komma.</p>
  </fieldset>

  <!-- Stelle im Bild -->
  <fieldset v-else-if="neu.art === 'bildstelle'" class="gruppe">
    <legend>Richtige Stelle im Bild</legend>
    <p v-if="!bildPfad" class="leise">Lade zuerst oben ein «Bild zur Frage» hoch. Dann klickst du hier auf die richtige Stelle.</p>
    <template v-else>
      <p class="leise klein">Klicke im Bild auf die richtige Stelle. Der grüne Kreis zeigt, wie genau die Schüler treffen müssen.</p>
      <div v-if="bildUrl" class="bild-stelle" @click="stelleSetzen">
        <img ref="bildEl" :src="bildUrl" alt="Bild, auf dem du die richtige Stelle anklickst" draggable="false" />
        <span v-if="bs.x !== null && bs.y !== null" class="bild-stelle__kreis" :style="{ left: `${bs.x * 100}%`, top: `${bs.y * 100}%`, width: `${RADIEN[bs.radius] * 200}%` }" aria-hidden="true" />
      </div>
      <p v-else class="leise">Das Bild wird geladen …</p>
      <AppPillGroup v-model="radiusWahl" :optionen="radien" label="Wie genau müssen die Schüler treffen?" />
      <p v-if="fe('stelle')" class="fehler"><AppIcon name="warnung" :size="16" /> {{ fe('stelle') }}</p>
    </template>
  </fieldset>
</template>

<style scoped>
.gruppe {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  margin: 0;
  padding: 0;
  border: 0;
}

.gruppe--innen {
  gap: var(--abstand-2);
}

.gruppe legend {
  margin-bottom: var(--abstand-2);
  padding: 0;
  font-weight: var(--gewicht-halbfett);
}

.gruppe p {
  margin: 0;
}

.leise {
  color: var(--farbe-text-leise);
  font-weight: normal;
}

.klein {
  font-size: var(--text-klein);
}

.links {
  align-self: flex-start;
}

.zeile {
  display: flex;
  align-items: flex-end;
  gap: var(--abstand-2);
}

.zeile--umbruch {
  flex-wrap: wrap;
}

.breit {
  flex: 1;
  min-width: 0;
}

.mittel {
  flex: 0 0 var(--wort-feld-breite);
  min-width: 0;
}

.schmal {
  flex: 0 0 var(--zahl-feld-breite);
  min-width: 0;
}

.nummer {
  flex: none;
  width: var(--hoehe-bedienelement-klein);
  margin-bottom: calc((var(--hoehe-bedienelement) - var(--hoehe-bedienelement-klein)) / 2);
  color: var(--farbe-text-leise);
  font-weight: var(--gewicht-fett);
  text-align: center;
}

.haken-wahl {
  position: relative;
  flex: none;
  margin-bottom: calc((var(--hoehe-bedienelement) - var(--hoehe-bedienelement-klein)) / 2);
  cursor: pointer;
}

.haken-wahl input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.haken-wahl__punkt {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--hoehe-bedienelement-klein);
  height: var(--hoehe-bedienelement-klein);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-klein);
  color: transparent;
}

.haken-wahl:hover .haken-wahl__punkt {
  border-color: var(--farbe-ok);
}

.haken-wahl input:checked + .haken-wahl__punkt {
  border-color: var(--farbe-ok);
  background: var(--farbe-ok);
  color: var(--farbe-auf-signal);
}

.haken-wahl input:focus-visible + .haken-wahl__punkt {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.nur-vorlesen {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.wahl {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: var(--abstand-1);
}

.wahl__name {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.wahl__feld {
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-2);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius);
  background: var(--farbe-feld);
  color: var(--farbe-text);
  font: inherit;
}

.wahl__feld:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.rund {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: var(--hoehe-bedienelement-klein);
  height: var(--hoehe-bedienelement-klein);
  margin-bottom: calc((var(--hoehe-bedienelement) - var(--hoehe-bedienelement-klein)) / 2);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-rund);
  background: var(--farbe-flaeche);
  color: var(--farbe-text-leise);
  cursor: pointer;
}

.rund:hover:not(:disabled) {
  color: var(--farbe-fehler);
}

.rund:disabled {
  opacity: 0.35;
  cursor: default;
}

.rund:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.fehler {
  display: flex;
  align-items: center;
  gap: var(--abstand-1);
  color: var(--farbe-fehler);
  font-size: var(--text-klein);
}

.bild-stelle {
  position: relative;
  align-self: flex-start;
  max-width: 100%;
  line-height: 0;
  cursor: crosshair;
}

.bild-stelle img {
  display: block;
  max-width: 100%;
  max-height: var(--bild-vorschau-hoehe);
  border-radius: var(--radius-klein);
  user-select: none;
}

.bild-stelle__kreis {
  position: absolute;
  aspect-ratio: 1;
  border: var(--linie-mittel, 2px) solid var(--farbe-ok);
  border-radius: 50%;
  background: var(--bildstelle-gebiet);
  transform: translate(-50%, -50%);
  pointer-events: none;
}
</style>

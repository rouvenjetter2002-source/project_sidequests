<script setup lang="ts">
/* Handlungen zu «Negative Zahlen»: Thermometer einstellen, Zahlen mit Vorzeichen eintippen, die Null antippen, Kärtchen aufhängen, den Frosch ablesen,
   Zahlen ordnen und bauen, passende Zahlen antippen, den Frosch spiegeln,
   den Lift einstellen, eine Buchung bestimmen, einen Sprung zeichnen,
   Plättchen legen und wegnehmen, eine Zahlenmauer ausfüllen, Rechnungen verbinden,
   eine Reihe fortsetzen, die Lampe umschalten, passende Anzahlen oder Karten antippen.
   ab Level 6 auch Dezimalzahlen und Brüche: Frösche setzen, eine Zahl dazwischen finden, den ersten Rechenschritt antippen.
   ab Level 7: magisches Quadrat, das beste Ergebnis legen, Beispiel und Gegenbeispiel, Vorzeichen-Krimi.
   Die Regeln stehen in negativSpiel.ts. */
import { computed, ref } from 'vue'
import type { NegativSpiel, SpielMarke } from '../../api'
import { auswahlZahlen, FELDNAMEN, liesGanz, mz, nurDez, nurGanz } from '../../api/negativSpiel'
import BruchText from './BruchText.vue'
import NegativHaus from './NegativHaus.vue'
import NegativKarten from './NegativKarten.vue'
import NegativKrimi from './NegativKrimi.vue'
import NegativLegen from './NegativLegen.vue'
import NegativLeine from './NegativLeine.vue'
import NegativMauer from './NegativMauer.vue'
import NegativMaschine from './NegativMaschine.vue'
import NegativPlaettchen from './NegativPlaettchen.vue'
import NegativQuadrat from './NegativQuadrat.vue'
import NegativReihe from './NegativReihe.vue'
import NegativSchalter from './NegativSchalter.vue'
import NegativSetzen from './NegativSetzen.vue'
import NegativSkala from './NegativSkala.vue'
import NegativSpiegel from './NegativSpiegel.vue'
import NegativSprung from './NegativSprung.vue'
import NegativStrahl from './NegativStrahl.vue'
import NegativThermometer from './NegativThermometer.vue'
import NegativVerbinden from './NegativVerbinden.vue'
import VorzeichenKnopf from './VorzeichenKnopf.vue'
import { handStil, useZiehen } from './ziehen'

const props = defineProps<{ spiel: NegativSpiel; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()
const s = computed(() => props.spiel)
const marke = (i: number) => (props.marken[i] ? `ns-${props.marken[i]}` : '')
const setze = (i: number, wert: string) => emit('aendern', props.ein.map((x, k) => (k === i ? wert : x)))
/** Hier darf das Kind auch Dezimalzahlen eintippen */
const dezimal = computed(() => s.value.art === 'nDazwischen' || s.value.art === 'nZuerst' || s.value.art === 'nBeispiel' || (s.value.art === 'nZahlen' && !!s.value.dezimal))
function zahl(e: Event, i: number) { const el = e.target as HTMLInputElement; el.value = dezimal.value ? nurDez(el.value) : nurGanz(el.value); setze(i, el.value) }
function taste(e: KeyboardEvent) { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); emit('pruefen') } }

/* ---------- Zahlenfelder ---------- */
const felder = computed(() => (s.value.art === 'nZahlen' ? s.value.felder : s.value.art === 'nPaar' ? [{ name: 'Erste Zahl', einheit: '' }, { name: 'Zweite Zahl', einheit: '' }] : s.value.art === 'nBeispiel' ? [{ name: 'Es stimmt bei', einheit: '' }, { name: 'Es stimmt nicht bei', einheit: '' }] : s.value.art === 'nFrosch' || s.value.art === 'nDazwischen' ? [{ name: 'Zahl', einheit: '' }] : []))
/** Zahlenmauer und Reihe: Welches Feld steht in diesem Stein oder in dieser Zeile? */
const imStein = (m: (number | null)[], stein: number) => m.slice(0, stein).filter((x) => x === null).length
const reihe = computed(() => (s.value.art === 'nZahlen' ? s.value.reihe : undefined))
const inZeile = (zeile: number) => imStein(reihe.value!.map((z) => z[1]), zeile)
/** Magisches Quadrat: Zu welcher Eingabe gehört dieses Feld? */
const imFeld = (feld: number) => (s.value.art === 'nQuadrat' ? s.value.offen.indexOf(feld) + (s.value.fragtSumme ? 1 : 0) : 0)
/** Das beste Ergebnis: So viele Plätze hat die Rechnung, danach kommt das Feld für das Ergebnis */
const plaetze = computed(() => (s.value.art === 'nBeste' ? s.value.beste.length : 0))
const auswahl = computed(() => (s.value.art === 'nAuswahl' || s.value.art === 'nAnzahl' || s.value.art === 'nKarten' ? auswahlZahlen(s.value) : null))
/** Bei den Karten sind höchstens zwei gewählt: Die dritte löst die ältere ab */
const zuletzt = ref(-1)
function tippe(i: number) {
  if (props.ein[i]) { setze(i, ''); return }
  const voll = s.value.art === 'nKarten' && props.ein.filter(Boolean).length === 2
  emit('aendern', props.ein.map((x, k) => (k === i ? 'x' : voll && k !== zuletzt.value ? '' : x)))
  zuletzt.value = i
}
/* ---------- Thermometer: Vor dem ersten Ziehen steht die Säule irgendwo ---------- */
const temperatur = computed(() => (s.value.art === 'nThermometer' ? (props.ein[0] ? liesGanz(props.ein[0]) : s.value.start) : 0))
const grad = (v: number) => { if (props.gesperrt || s.value.art !== 'nThermometer') return; const w = mz(Math.min(s.value.bis, Math.max(s.value.von, v))); if (w !== props.ein[0]) setze(0, w) }

/* ---------- Lift: Am Anfang steht er beim Start ---------- */
const stock = computed(() => (s.value.art === 'nLift' ? (props.ein[0] ? liesGanz(props.ein[0]) : s.value.start) : 0))
const fahre = (v: number) => { if (props.gesperrt || s.value.art !== 'nLift') return; const w = mz(Math.min(s.value.bis, Math.max(s.value.von, v))); if (w !== props.ein[0]) setze(0, w) }
/** Ein Betrag hat kein Vorzeichen */
function betrag(e: Event) { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); setze(1, el.value) }

/* ---------- Kärtchen: ziehen, oder zuerst das Kärtchen und dann den Haken antippen ---------- */
const gewaehlt = ref<number | null>(null)
const karten = computed(() => (s.value.art === 'nHaengen' ? s.value.karten : []))
const haengt = computed(() => Object.fromEntries(karten.value.flatMap((k, i) => (props.ein[i] ? [[liesGanz(props.ein[i]), k]] : []))) as Record<number, number>)
const hakenMarken = computed(() => Object.fromEntries(karten.value.flatMap((_, i) => (props.ein[i] ? [[liesGanz(props.ein[i]), marke(i)]] : []))) as Record<number, string>)
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => !props.gesperrt, fallen: (k, ziel) => (ziel === null ? nimm(k) : haenge(k, Number(ziel))) })
const nr = (k: number) => karten.value.indexOf(k)
function nimm(k: number) { if (props.gesperrt) return; gewaehlt.value = null; if (props.ein[nr(k)]) setze(nr(k), '') }
/** Hängt dort schon ein Kärtchen, tauschen die zwei ihren Platz */
function haenge(k: number, h: number) {
  if (props.gesperrt) return
  const ort = mz(h), alt = props.ein[nr(k)]
  gewaehlt.value = null
  emit('aendern', props.ein.map((x, i) => (i === nr(k) ? ort : x === ort ? alt : x)))
}
function tippHaken(h: number) { if (gewaehlt.value !== null) haenge(gewaehlt.value, h) }
/** Ein hängendes Kärtchen antippen: Das gewählte kommt an seinen Platz, sonst fällt es wieder herunter */
function tippHaengend(k: number) { if (gewaehlt.value !== null) haenge(gewaehlt.value, liesGanz(props.ein[nr(k)])); else nimm(k) }
</script>

<template>
  <div class="ns" @keydown="taste" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <template v-if="s.art === 'nThermometer'">
      <div class="ns-thermo">
        <NegativThermometer :von="s.von" :bis="s.bis" :jede="s.jede" :wert="temperatur" :lebt="!gesperrt" :marke="marke(0)" @setze="grad" />
        <div class="ns-stufen" :class="{ 'ns-unsichtbar': gesperrt }">
          <button type="button" class="ns-knopf" :disabled="gesperrt" aria-label="Einen Strich nach oben" @click="grad(temperatur + 1)">▲</button>
          <button type="button" class="ns-knopf" :disabled="gesperrt" aria-label="Einen Strich nach unten" @click="grad(temperatur - 1)">▼</button>
        </div>
      </div>
      <p class="ns-klein" :class="{ 'ns-unsichtbar': gesperrt }">Ziehe die Säule. Mit den Pfeilen geht es Strich für Strich.</p>
    </template>

    <template v-else-if="s.art === 'nLift'">
      <div class="ns-thermo">
        <NegativHaus :von="s.von" :bis="s.bis" :wert="stock" :start="s.start" :lebt="!gesperrt" :marke="marke(0)" @setze="fahre" />
        <div class="ns-stufen" :class="{ 'ns-unsichtbar': gesperrt }">
          <button type="button" class="ns-knopf" :disabled="gesperrt" aria-label="Ein Stockwerk nach oben" @click="fahre(stock + 1)">▲</button>
          <button type="button" class="ns-knopf" :disabled="gesperrt" aria-label="Ein Stockwerk nach unten" @click="fahre(stock - 1)">▼</button>
        </div>
      </div>
      <p class="ns-klein" :class="{ 'ns-unsichtbar': gesperrt }">Ziehe den Lift. Mit den Pfeilen geht es Stockwerk für Stockwerk.</p>
    </template>

    <template v-else-if="s.art === 'nBuchung'">
      <div class="wahlgruppe ns-richtungen" role="group" aria-label="Was ist passiert?">
        <button v-for="(t, i) in ['einbezahlt', 'ausgegeben']" :key="t" type="button" class="wahlknopf ns-richtung" :class="[{ 'wahlknopf--b': i, 'wahlknopf--an': ein[0] === t }, ein[0] === t ? marke(0) : '']" :disabled="gesperrt" :aria-pressed="ein[0] === t" @click="setze(0, t)">{{ t }}</button>
      </div>
      <div class="ns-antwort"><label for="ns-betrag">Betrag:</label><input id="ns-betrag" type="text" inputmode="numeric" autocomplete="off" :value="ein[1]" :disabled="gesperrt" :class="marke(1)" @input="betrag" /><span>Franken</span></div>
    </template>

    <NegativSprung
      v-else-if="s.art === 'nSprung'" :von="s.von" :bis="s.bis" :offen="s.offen" :start="s.offen ? (ein[0] ? liesGanz(ein[0]) : null) : s.start" :landung="ein[s.offen ? 1 : 0] ? liesGanz(ein[s.offen ? 1 : 0]) : null" :lebt="!gesperrt" :marken="s.offen ? [marke(0), marke(1)] : ['', marke(0)]"
      @setze="(was, w) => setze(s.art === 'nSprung' && s.offen ? was : 0, mz(w))"
    />

    <template v-else-if="s.art === 'nTippen'">
      <NegativSkala :szene="s.szene" :zeilen="s.zeilen" :waehlbar="!gesperrt" :gewaehlt="ein[0] ? Number(ein[0]) : undefined" :marke="marke(0)" :null="gesperrt ? s.richtig : undefined" @waehle="(i) => setze(0, String(i))" />
    </template>

    <template v-else-if="s.art === 'nHaengen'">
      <div class="ns-vorrat" role="group" aria-label="Kärtchen">
        <button v-for="(k, i) in s.karten" :key="k" type="button" class="ns-karte" :class="{ 'ns-karte--an': gewaehlt === k, 'ns-unsichtbar': !!ein[i] || (zug?.aktiv && zug.teil === k) }" :disabled="gesperrt || !!ein[i]" :aria-pressed="gewaehlt === k" @pointerdown="greif($event, k)" @click="getippt(() => { gewaehlt = gewaehlt === k ? null : k })">{{ mz(k) }}</button>
      </div>
      <NegativLeine :von="s.von" :bis="s.bis" :schritt="s.schritt" :da="s.da" :haengt="haengt" :marken="hakenMarken" :lebt="!gesperrt" :ueber="zug?.aktiv ? zug.ueber : null" @haken="tippHaken" @greif="greif" @karte="(k) => getippt(() => tippHaengend(k))" />
      <p class="ns-klein" :class="{ 'ns-unsichtbar': gesperrt }">Ziehe jedes Kärtchen an einen Haken. Oder tippe zuerst das Kärtchen und dann den Haken an.</p>
      <Teleport to="body"><div v-if="zug?.aktiv" data-thema="schueler" class="ns-karte ns-geist" :style="handStil(zug, 0)" aria-hidden="true">{{ mz(zug.teil) }}</div></Teleport>
    </template>

    <NegativKarten
      v-else-if="s.art === 'nOrdnen'" :karten="s.karten.map(mz)" reihe :einheit="s.zahlen ? undefined : '°C'" :plaetze="s.karten.map((_, i, l) => (i === 0 ? (s.art === 'nOrdnen' && s.zahlen ? 'die kleinste' : 'am kältesten') : i === l.length - 1 ? (s.art === 'nOrdnen' && s.zahlen ? 'die grösste' : 'am wärmsten') : ''))" :ein="ein" :marken="marken.map((_, i) => marke(i))" :gesperrt="gesperrt"
      hilfe="Tippe die Karten der Reihe nach an oder ziehe sie an ihren Platz." @aendern="(e) => emit('aendern', e)"
    />
    <NegativKarten
      v-else-if="s.art === 'nBauen'" :karten="['−', ...s.ziffern.map(String)]" :plaetze="['Vorzeichen', 'Zehner', 'Einer']" :ein="ein" :marken="marken.map((_, i) => marke(i))" :gesperrt="gesperrt" vorzeichen
      hilfe="Tippe die Karten an oder ziehe sie. Die Minuskarte darf liegen bleiben." @aendern="(e) => emit('aendern', e)"
    />

    <div v-else-if="auswahl" class="ns-auswahl" role="group" aria-label="Zahlen zur Auswahl">
      <button v-for="(n, i) in auswahl" :key="n" type="button" class="ns-zahl" :class="[{ 'ns-zahl--an': ein[i] }, marke(i)]" :disabled="gesperrt" :aria-pressed="!!ein[i]" @click="tippe(i)">{{ mz(n) }}</button>
    </div>

    <NegativLegen v-else-if="s.art === 'nLegen'" :plus="Number(ein[0])" :minus="Number(ein[1])" :marken="[marke(0), marke(1)]" :gesperrt="gesperrt" @setze="(i, n) => setze(i, String(n))" />
    <NegativVerbinden v-else-if="s.art === 'nVerbinden'" :karten="s.karten.map((k) => k.text)" :ein="ein" :marken="marken.map((_, i) => marke(i))" :gesperrt="gesperrt" @aendern="(e) => emit('aendern', e)" />

    <NegativMauer v-else-if="s.art === 'nZahlen' && s.mauer" :steine="s.mauer">
      <template #leer="{ stein }">
        <VorzeichenKnopf class="ns-steinknopf" :model-value="ein[imStein(s.mauer, stein)] ?? ''" :name="s.felder[imStein(s.mauer, stein)].name" :gesperrt="gesperrt" @update:model-value="(w) => setze(imStein(s.art === 'nZahlen' ? s.mauer! : [], stein), w)" />
        <input class="ns-stein" type="text" inputmode="numeric" autocomplete="off" :aria-label="s.felder[imStein(s.mauer, stein)].name" :value="ein[imStein(s.mauer, stein)]" :disabled="gesperrt" :class="marke(imStein(s.mauer, stein))" @input="zahl($event, imStein(s.art === 'nZahlen' ? s.mauer! : [], stein))" />
      </template>
    </NegativMauer>

    <NegativReihe v-else-if="reihe && s.art === 'nZahlen'" :zeilen="reihe.map((z) => z[0])">
      <template #rechts="{ zeile }">
        <template v-if="reihe[zeile][1] !== null">{{ mz(reihe[zeile][1]!) }}</template>
        <template v-else>
          <VorzeichenKnopf :model-value="ein[inZeile(zeile)] ?? ''" :name="reihe[zeile][0]" :gesperrt="gesperrt" @update:model-value="(w) => setze(inZeile(zeile), w)" />
          <input type="text" inputmode="numeric" autocomplete="off" :aria-label="reihe[zeile][0]" :value="ein[inZeile(zeile)]" :disabled="gesperrt" :class="marke(inZeile(zeile))" @input="zahl($event, inZeile(zeile))" />
        </template>
      </template>
    </NegativReihe>

    <NegativSpiegel v-else-if="s.art === 'nSpiegel'" :von="s.von" :bis="s.bis" :sitzt="s.sitzt" :wert="ein[0] ? liesGanz(ein[0]) : null" :lebt="!gesperrt" :marke="marke(0)" @setze="(w) => setze(0, mz(w))" />

    <NegativSetzen v-else-if="s.art === 'nSetzen'" :spiel="s" :ein="ein" :marken="marken.map((_, i) => marke(i))" :gesperrt="gesperrt" @aendern="(e) => emit('aendern', e)" />
    <template v-else-if="s.art === 'nZuerst'">
      <div class="wahlgruppe ns-richtungen" role="group" aria-label="Was rechnest du zuerst?">
        <button v-for="(t, i) in s.teile" :key="t" type="button" class="wahlknopf ns-richtung" :class="[{ 'wahlknopf--b': i, 'wahlknopf--an': ein[0] === String(i) }, ein[0] === String(i) ? marke(0) : '']" :disabled="gesperrt" :aria-pressed="ein[0] === String(i)" @click="setze(0, String(i))"><BruchText :text="t" /></button>
      </div>
      <div class="ns-antwort">
        <label for="ns-ergebnis">Ergebnis:</label><VorzeichenKnopf :model-value="ein[1] ?? ''" name="Ergebnis" :gesperrt="gesperrt" @update:model-value="(w) => setze(1, w)" />
        <input id="ns-ergebnis" type="text" inputmode="decimal" autocomplete="off" :value="ein[1]" :disabled="gesperrt" :class="marke(1)" @input="zahl($event, 1)" />
      </div>
    </template>

    <NegativKrimi v-else-if="s.art === 'nKrimi'" :farben="s.farben" :spuren="s.spuren" :unsicher="s.unsicher" :ein="ein" :marken="marken.map((_, i) => marke(i))" :gesperrt="gesperrt" @setze="setze" />

    <template v-else-if="s.art === 'nQuadrat'">
      <div v-if="s.fragtSumme" class="ns-antwort">
        <label for="ns-summe">Summe:</label><VorzeichenKnopf :model-value="ein[0] ?? ''" name="Summe" :gesperrt="gesperrt" @update:model-value="(w) => setze(0, w)" />
        <input id="ns-summe" type="text" inputmode="numeric" autocomplete="off" :value="ein[0]" :disabled="gesperrt" :class="marke(0)" @input="zahl($event, 0)" />
      </div>
      <NegativQuadrat :zahlen="s.zahlen.map((n, i) => (s.art === 'nQuadrat' && (s.offen.includes(i) || s.leer?.includes(i)) ? null : n))" :blass="s.leer">
        <template #leer="{ feld }">
          <VorzeichenKnopf class="ns-steinknopf" :model-value="ein[imFeld(feld)] ?? ''" :name="`Feld ${FELDNAMEN[feld]}`" :gesperrt="gesperrt" @update:model-value="(w) => setze(imFeld(feld), w)" />
          <input class="ns-stein" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Feld ${FELDNAMEN[feld]}`" :value="ein[imFeld(feld)]" :disabled="gesperrt" :class="marke(imFeld(feld))" @input="zahl($event, imFeld(feld))" />
        </template>
      </NegativQuadrat>
    </template>

    <template v-else-if="s.art === 'nBeste'">
      <NegativKarten
        :karten="s.karten.map(mz)" reihe :op="s.op" :plaetze="s.beste.map(() => '')" :ein="ein.slice(0, plaetze)" :marken="marken.slice(0, plaetze).map((_, i) => marke(i))" :gesperrt="gesperrt"
        hilfe="Tippe die Karten der Reihe nach an oder ziehe sie an ihren Platz." @aendern="(e) => emit('aendern', [...e, ...ein.slice(plaetze)])"
      />
      <div v-if="s.rechnen" class="ns-antwort">
        <label for="ns-ergebnis">Ergebnis:</label><VorzeichenKnopf :model-value="ein[plaetze] ?? ''" name="Ergebnis" :gesperrt="gesperrt" @update:model-value="(w) => setze(plaetze, w)" />
        <input id="ns-ergebnis" type="text" inputmode="numeric" autocomplete="off" :value="ein[plaetze]" :disabled="gesperrt" :class="marke(plaetze)" @input="zahl($event, plaetze)" />
      </div>
    </template>

    <template v-else>
      <NegativThermometer v-if="s.art === 'nZahlen' && s.thermo" v-bind="s.thermo" />
      <NegativSkala v-if="s.art === 'nZahlen' && s.szene" :szene="s.szene" masse />
      <dl v-if="s.art === 'nZahlen' && s.auszug" class="ns-auszug" aria-label="Kontoauszug">
        <template v-for="[name, wert] in s.auszug" :key="name"><dt>{{ name }}</dt><dd>{{ mz(wert) }}</dd></template>
        <dt class="ns-neu">Neuer Stand</dt><dd class="ns-neu">?</dd>
      </dl>
      <NegativPlaettchen v-if="s.art === 'nZahlen' && s.plaettchen" v-bind="s.plaettchen" :gesperrt="gesperrt" />
      <NegativSchalter v-if="s.art === 'nZahlen' && s.schalter !== undefined" :n="s.schalter" :gesperrt="gesperrt" />
      <NegativMaschine v-if="s.art === 'nZahlen' && s.maschine" :rechnung="s.maschine.rechnung" :ein="s.maschine.ein === null ? '?' : mz(s.maschine.ein)" :aus="s.maschine.aus === null ? '?' : mz(s.maschine.aus)" :alt="`Maschine: ${s.maschine.rechnung}`" />
      <NegativStrahl v-if="s.art === 'nZahlen' && s.strahl" :von="s.strahl.von" :bis="s.strahl.bis" :strich="s.strahl.strich ?? 1" :schrift="s.strahl.schrift" :boegen="s.strahl.sprung ? [s.strahl.sprung] : []" :froesche="s.strahl.sprung ? [{ x: s.strahl.sprung[1] }] : []" alt="Zahlenstrahl" flach />
      <NegativStrahl v-if="s.art === 'nFrosch'" :von="s.strich ? s.von : s.von - (s.bis - s.von) * 0.06" :bis="s.strich ? s.bis : s.bis + (s.bis - s.von) * 0.06" :strich="s.strich" :schrift="s.schrift" :froesche="[{ x: s.wert }]" flach />
      <div class="ns-zahlen" :class="{ 'ns-zahlen--zwei': felder.length > 1, 'ns-zahlen--rechts': s.art === 'nBeispiel' }">
        <div v-for="(f, i) in felder" :key="f.name" class="ns-antwort">
          <label :for="`ns-feld-${i}`">{{ f.name }}:</label>
          <VorzeichenKnopf :model-value="ein[i] ?? ''" :name="f.name" :gesperrt="gesperrt" @update:model-value="(w) => setze(i, w)" />
          <input :id="`ns-feld-${i}`" type="text" :inputmode="dezimal ? 'decimal' : 'numeric'" autocomplete="off" :value="ein[i]" :disabled="gesperrt" :class="marke(i)" @input="zahl($event, i)" /><span>{{ f.einheit }}</span>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.ns { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; color: var(--aufg-frage-text); font-size: var(--spiel-geschichte); }
.ns p { margin: 0; }
button { font: inherit; color: inherit; }
.ns-klein { text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.ns-unsichtbar { visibility: hidden; }
.ns-thermo { display: flex; align-items: center; justify-content: center; gap: var(--abstand-4); width: min(100%, 360px); }
.ns-stufen { display: flex; flex-direction: column; gap: var(--abstand-4); }
.ns-knopf { min-width: 52px; min-height: 52px; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.ns-zahlen { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3) var(--abstand-5); }
.ns-antwort { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); }
input {
  box-sizing: border-box; width: 4em; height: 2.3em; padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit;
  background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein);
}
.ns input.ns-stein { flex: 1 1 0; width: 0; min-width: 0; height: 52px; font-size: 20px; }
.ns .ns-steinknopf { width: 36px; min-width: 36px; padding: 0; }
.ns .ns-steinknopf:disabled { display: none; }
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.ns-auswahl { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3); max-width: 640px; }
.ns-zahl { min-width: 56px; min-height: 56px; padding: 0 var(--abstand-2); font-weight: var(--gewicht-fett); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.ns-zahl:disabled { opacity: 1; }
.ns-zahl--an { background: var(--aufg-antwort-a-kante); border-color: var(--aufg-antwort-a-1); }
.ns-zahl.ns-richtig { border-color: var(--aufg-richtig); }
.ns-zahl.ns-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.ns-zahl.ns-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
.ns-richtungen { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-4); }
.ns-richtung { min-width: 150px; min-height: 56px; padding: 0 var(--abstand-4); }
.ns-auszug { display: grid; grid-template-columns: 1fr auto; box-sizing: border-box; width: min(100%, 340px); margin: 0; padding: var(--abstand-3) var(--abstand-4); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.ns-auszug dt, .ns-auszug dd { margin: 0; padding: var(--abstand-1) 0; }
.ns-auszug dd { text-align: right; font-weight: var(--gewicht-fett); }
.ns-auszug .ns-neu { border-top: var(--linie-mittel) solid var(--aufg-text-klein); color: var(--aufg-gold-1); font-weight: var(--gewicht-fett); }
.ns-vorrat { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3); }
.ns-karte { box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 64px; height: 64px; font-size: 22px; font-weight: var(--gewicht-fett); color: var(--aufg-frage-text); background: var(--aufg-antwort-a-kante); border: var(--linie-mittel) solid var(--aufg-antwort-a-1); border-radius: var(--radius-klein); touch-action: none; user-select: none; -webkit-user-select: none; }
.ns-karte:not(:disabled) { cursor: grab; }
.ns-karte--an { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: 2px; }
.ns-geist { position: fixed; left: 0; top: 0; z-index: var(--ebene-hand); pointer-events: none; }
input.ns-richtig { border-color: var(--aufg-richtig); }
input.ns-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
input.ns-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
@media (max-width: 600px) { .ns-zahlen--zwei { flex-direction: column; align-items: center; } .ns-zahlen--zwei .ns-antwort { flex-wrap: nowrap; } }
/* Untereinander stehen die Felder genau übereinander */
@media (max-width: 600px) { .ns-zahlen--zwei label { min-width: 6.5em; white-space: nowrap; text-align: right; } .ns-zahlen--rechts { width: fit-content; margin-inline: auto; align-items: flex-end; } }
</style>

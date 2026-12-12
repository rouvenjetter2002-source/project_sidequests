<script setup lang="ts">
/*
  Das Antwortfeld der 8 weiteren Aufgabenarten. Wird von der Kinderseite und von der Vorschau
  im Editor benutzt. Nach «Prüfen» ist es gesperrt (nur ein Versuch) und meldet das Ergebnis
  mit «abgeben». Für ein neues Ausprobieren setzt die Seite den Baustein mit einem neuen :key zurück.
  Farben kommen über --art-* (die Kinderseite setzt sie dunkel, sonst gelten die Hub-Farben).
*/
import { computed, ref } from 'vue'
import {
  RADIEN,
  mischen,
  mischeOrdnung,
  gesuchterStrich,
  pruefeBildStelle,
  pruefeGruppen,
  pruefeLuecken,
  pruefeMehrfach,
  pruefeReihenfolge,
  pruefeStrahl,
  pruefeVerbinden,
  pruefeWort,
  vergleich,
  teilstriche,
  type BildStelleDb,
  type GruppenDb,
  type LueckenDb,
  type MehrfachDb,
  type NeueArtId,
  type Pruefung,
  type ReihenfolgeDb,
  type StrahlDb,
  type VerbindenDb,
  type WortDb,
} from '../../api/arten'
import { zahlText } from '../../api/zahlEingabe'

const props = defineProps<{
  art: NeueArtId
  inhalt: unknown
  /** Nur bei «Stelle im Bild»: das Bild, auf dem getippt wird */
  bild?: { url: string; alt: string } | null
  /** Nur in der Lehrer-Ansicht: so war es beim Kind nach «Prüfen» ({ loesung: true } = richtige Lösung) */
  stand?: Record<string, unknown> | null
}>()
const emit = defineEmits<{ abgeben: [Pruefung, string, Record<string, unknown>] }>()

const fertig = ref(false)
const ergebnis = ref<Pruefung | null>(null)

function abgeben(p: Pruefung, gegeben: string) {
  fertig.value = true
  ergebnis.value = p
  emit('abgeben', p, gegeben, JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(zustand()).map(([k, r]) => [k, r.value])))))
}

/* ---------- Wort ---------- */
const wortD = computed(() => props.inhalt as WortDb)
const wort = ref('')
function pruefenWort() {
  if (fertig.value || !wort.value.trim()) return
  abgeben(pruefeWort(wortD.value, wort.value), wort.value.trim())
}

/* ---------- Mehrfachauswahl ---------- */
const mehrD = computed(() => props.inhalt as MehrfachDb)
const mehrOrdnung = ref<number[]>([])
const gewaehlt = ref<number[]>([])
function mischeMehr() {
  if (props.art !== 'mehrfach') return
  const n = mehrD.value.antworten.length
  mehrOrdnung.value = mehrD.value.mischen ? mischen(Array.from({ length: n }, (_, i) => i)) : Array.from({ length: n }, (_, i) => i)
}
function umschalten(i: number) {
  if (fertig.value) return
  gewaehlt.value = gewaehlt.value.includes(i) ? gewaehlt.value.filter((x) => x !== i) : [...gewaehlt.value, i]
}
function pruefenMehr() {
  if (fertig.value || !gewaehlt.value.length) return
  abgeben(pruefeMehrfach(mehrD.value, gewaehlt.value), gewaehlt.value.map((i) => mehrD.value.antworten[i]).join(', '))
}
const mehrHilfe = computed(() => (mehrD.value.verraten ? `Wähle ${mehrD.value.richtig.length === 1 ? '1 Antwort' : `${mehrD.value.richtig.length} Antworten`}.` : 'Wähle alle richtigen Antworten.'))

/* ---------- Lückentext ---------- */
const lueD = computed(() => props.inhalt as LueckenDb)
const lueTippen = ref<string[]>([])
/* Wortbank: jedes Wort ein eigenes Kärtchen (auch wenn zwei gleich heissen) */
const lueBank = ref<{ id: number; text: string }[]>([])
const lueFeld = ref<(number | null)[]>([])
function startLuecken() {
  if (props.art !== 'luecken') return
  lueTippen.value = lueD.value.woerter.map(() => '')
  lueFeld.value = lueD.value.woerter.map(() => null)
  lueBank.value = mischen([...lueD.value.woerter, ...lueD.value.ablenker].map((text, id) => ({ id, text })))
}
const lueTextVon = (id: number | null) => (id === null ? '' : (lueBank.value.find((b) => b.id === id)?.text ?? ''))
function bankWahl(id: number) {
  if (fertig.value || lueFeld.value.includes(id)) return
  const frei = lueFeld.value.indexOf(null)
  if (frei >= 0) lueFeld.value = lueFeld.value.map((x, i) => (i === frei ? id : x))
}
function feldLeeren(i: number) {
  if (fertig.value) return
  lueFeld.value = lueFeld.value.map((x, j) => (j === i ? null : x))
}
const lueBereit = computed(() => (lueD.value.modus === 'tippen' ? lueTippen.value.every((t) => t.trim()) : lueFeld.value.every((x) => x !== null)))
function pruefenLuecken() {
  if (fertig.value || !lueBereit.value) return
  const eingaben = lueD.value.modus === 'tippen' ? lueTippen.value : lueFeld.value.map(lueTextVon)
  abgeben(pruefeLuecken(lueD.value, eingaben), eingaben.join(', '))
}
const lueRichtig = (i: number) => {
  const eingabe = lueD.value.modus === 'tippen' ? (lueTippen.value[i] ?? '') : lueTextVon(lueFeld.value[i] ?? null)
  return vergleich(eingabe, lueD.value.gross) === vergleich(lueD.value.woerter[i] as string, lueD.value.gross)
}

/* ---------- Reihenfolge ---------- */
const reiD = computed(() => props.inhalt as ReihenfolgeDb)
const reiOrdnung = ref<number[]>([])
const reiWahl = ref<number[]>([])
const reiUebrig = computed(() => reiOrdnung.value.filter((i) => !reiWahl.value.includes(i)))
function reiLegen(i: number) {
  if (fertig.value) return
  reiWahl.value = [...reiWahl.value, i]
}
function reiNehmen(i: number) {
  if (fertig.value) return
  reiWahl.value = reiWahl.value.filter((x) => x !== i)
}
function pruefenRei() {
  if (fertig.value || reiWahl.value.length !== reiD.value.eintraege.length) return
  abgeben(pruefeReihenfolge(reiD.value, reiWahl.value), reiWahl.value.map((i) => reiD.value.eintraege[i]).join(' → '))
}

/* ---------- Gruppen ---------- */
const grD = computed(() => props.inhalt as GruppenDb)
const grOrdnung = ref<number[]>([])
const grZu = ref<(number | null)[]>([])
const grAktiv = ref<number | null>(null)
function grKarte(i: number) {
  if (fertig.value) return
  grAktiv.value = grAktiv.value === i ? null : i
}
function grGruppe(g: number) {
  if (fertig.value || grAktiv.value === null) return
  const a = grAktiv.value
  grZu.value = grZu.value.map((x, i) => (i === a ? g : x))
  grAktiv.value = null
}
function pruefenGr() {
  if (fertig.value || grZu.value.some((x) => x === null)) return
  abgeben(pruefeGruppen(grD.value, grZu.value as number[]), grD.value.karten.map((k, i) => `${k.text} → ${grD.value.gruppen[grZu.value[i] as number]}`).join(', '))
}
const grNichtZugeteilt = computed(() => grOrdnung.value.filter((i) => grZu.value[i] === null))

/* ---------- Verbinden ---------- */
const veD = computed(() => props.inhalt as VerbindenDb)
const veRechts = ref<number[]>([])
const veZu = ref<(number | null)[]>([])
const veAktiv = ref<number | null>(null)
const FARBEN = [1, 2, 3, 4, 5, 6].map((n) => `var(--verbinden-farbe-${n})`)
const veNummerRechts = (r: number) => veZu.value.indexOf(r)
function veLinks(i: number) {
  if (fertig.value) return
  if (veZu.value[i] !== null) {
    veZu.value = veZu.value.map((x, j) => (j === i ? null : x))
    veAktiv.value = i
  } else veAktiv.value = veAktiv.value === i ? null : i
}
function veRechtsWahl(r: number) {
  if (fertig.value) return
  const schon = veNummerRechts(r)
  if (schon >= 0) {
    veZu.value = veZu.value.map((x, j) => (j === schon ? null : x))
    return
  }
  if (veAktiv.value === null) return
  const a = veAktiv.value
  veZu.value = veZu.value.map((x, j) => (j === a ? r : x))
  veAktiv.value = null
}
function pruefenVe() {
  if (fertig.value || veZu.value.some((x) => x === null)) return
  abgeben(pruefeVerbinden(veD.value, veZu.value as number[]), veD.value.paare.map((p, i) => `${p.links} → ${veD.value.paare[veZu.value[i] as number]?.rechts}`).join(', '))
}

/* ---------- Zahlenstrahl ---------- */
const zsD = computed(() => props.inhalt as StrahlDb)
const zsStriche = computed(() => teilstriche(zsD.value))
const zsWahl = ref<number | null>(null)
function zsTippen(i: number) {
  if (!fertig.value) zsWahl.value = i
}
function pruefenZs() {
  if (fertig.value || zsWahl.value === null) return
  abgeben(pruefeStrahl(zsD.value, zsWahl.value), zahlText(zsStriche.value[zsWahl.value] as number))
}

/* ---------- Stelle im Bild ---------- */
const biD = computed(() => props.inhalt as BildStelleDb)
const biBild = ref<HTMLImageElement | null>(null)
const biPunkt = ref<{ x: number; y: number } | null>(null)
function biTippen(e: MouseEvent) {
  if (fertig.value || !biBild.value) return
  const r = biBild.value.getBoundingClientRect()
  if (!r.width || !r.height) return
  biPunkt.value = { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }
}
function pruefenBi() {
  if (fertig.value || !biPunkt.value || !biBild.value) return
  const r = biBild.value.getBoundingClientRect()
  abgeben(pruefeBildStelle(biD.value, biPunkt.value, { breite: r.width, hoehe: r.height }), 'Stelle im Bild angetippt')
}

/* ---------- Start ---------- */
mischeMehr()
startLuecken()
reiOrdnung.value = mischeOrdnung(props.art === 'reihenfolge' ? reiD.value.eintraege.length : 0)
grOrdnung.value = props.art === 'gruppen' ? mischen(grD.value.karten.map((_, i) => i)) : []
grZu.value = props.art === 'gruppen' ? grD.value.karten.map(() => null) : []
veRechts.value = props.art === 'verbinden' ? mischeOrdnung(veD.value.paare.length) : []
veZu.value = props.art === 'verbinden' ? veD.value.paare.map(() => null) : []

/* ---------- Lehrer-Ansicht ---------- */
/* Alles, was man nach «Prüfen» sieht (function: wird erst nach dem Start aller Arten gebraucht) */
function zustand(): Record<string, { value: unknown }> {
  return { wort, gewaehlt, mehrOrdnung, lueTippen, lueBank, lueFeld, reiOrdnung, reiWahl, grOrdnung, grZu, veRechts, veZu, zsWahl, biPunkt, ergebnis }
}
function loesungZeigen() {
  if (props.art === 'wort') wort.value = wortD.value.loesungen[0] ?? ''
  if (props.art === 'mehrfach') gewaehlt.value = [...mehrD.value.richtig]
  if (props.art === 'luecken') {
    lueTippen.value = [...lueD.value.woerter]
    lueFeld.value = lueD.value.woerter.map((_, i) => i)
  }
  if (props.art === 'reihenfolge') reiWahl.value = reiD.value.eintraege.map((_, i) => i)
  if (props.art === 'gruppen') grZu.value = grD.value.karten.map((k) => k.gruppe)
  if (props.art === 'verbinden') veZu.value = veD.value.paare.map((_, i) => i)
  if (props.art === 'zahlenstrahl') zsWahl.value = gesuchterStrich(zsD.value)
  if (props.art === 'bildstelle') biPunkt.value = { x: biD.value.x, y: biD.value.y }
  ergebnis.value = { richtig: true, rueck: '' }
}
if (props.stand) {
  if (props.stand.loesung) loesungZeigen()
  else for (const [name, r] of Object.entries(zustand())) if (props.stand[name] !== undefined) r.value = props.stand[name]
  fertig.value = true
}

const strichProzent = (i: number) => `${(i / zsD.value.abschnitte) * 100}%`
</script>

<template>
  <div class="art" :class="{ 'art--fertig': fertig }">
    <!-- Wort -->
    <div v-if="art === 'wort'" class="zeile">
      <input
        v-model="wort"
        class="feld"
        :class="{ 'feld--richtig': ergebnis?.richtig, 'feld--falsch': ergebnis && !ergebnis.richtig }"
        type="text"
        maxlength="40"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        :disabled="fertig"
        aria-label="Deine Antwort"
        @keydown.enter.prevent="pruefenWort"
      />
      <button v-if="!fertig" type="button" class="pruefen" :disabled="!wort.trim()" @click="pruefenWort">Prüfen</button>
    </div>

    <!-- Mehrfachauswahl -->
    <template v-else-if="art === 'mehrfach'">
      <p class="hilfe">{{ mehrHilfe }}</p>
      <div class="liste">
        <button
          v-for="i in mehrOrdnung"
          :key="i"
          type="button"
          class="wahl"
          :class="{
            'wahl--an': gewaehlt.includes(i),
            'wahl--richtig': fertig && mehrD.richtig.includes(i),
            'wahl--falsch': fertig && gewaehlt.includes(i) && !mehrD.richtig.includes(i),
          }"
          :aria-pressed="gewaehlt.includes(i)"
          :disabled="fertig"
          @click="umschalten(i)"
        >
          <span class="haken" aria-hidden="true">{{ gewaehlt.includes(i) ? '✓' : '' }}</span>
          <span>{{ mehrD.antworten[i] }}</span>
        </button>
      </div>
      <button v-if="!fertig" type="button" class="pruefen" :disabled="!gewaehlt.length" @click="pruefenMehr">Prüfen</button>
    </template>

    <!-- Lückentext -->
    <template v-else-if="art === 'luecken'">
      <p class="text">
        <template v-for="(t, i) in lueD.teile" :key="i">
          <span>{{ t }}</span>
          <template v-if="i < lueD.woerter.length">
            <input
              v-if="lueD.modus === 'tippen'"
              v-model="lueTippen[i]"
              class="luecke luecke--feld"
              :class="{ 'feld--richtig': fertig && lueRichtig(i), 'feld--falsch': fertig && !lueRichtig(i) }"
              type="text"
              maxlength="30"
              autocomplete="off"
              autocapitalize="off"
              spellcheck="false"
              :size="Math.max(6, (lueD.woerter[i] as string).length + 2)"
              :disabled="fertig"
              :aria-label="`Lücke ${i + 1}`"
              @keydown.enter.prevent="pruefenLuecken"
            />
            <button
              v-else
              type="button"
              class="luecke"
              :class="{ 'luecke--voll': lueFeld[i] !== null, 'feld--richtig': fertig && lueRichtig(i), 'feld--falsch': fertig && !lueRichtig(i) }"
              :disabled="fertig || lueFeld[i] === null"
              :aria-label="lueFeld[i] === null ? `Lücke ${i + 1}, leer` : `Lücke ${i + 1}: ${lueTextVon(lueFeld[i] ?? null)}, tippen zum Entfernen`"
              @click="feldLeeren(i)"
            >
              {{ lueTextVon(lueFeld[i] ?? null) || '      ' }}
            </button>
          </template>
        </template>
      </p>
      <div v-if="lueD.modus === 'waehlen'" class="bank">
        <button v-for="b in lueBank" :key="b.id" type="button" class="karte" :class="{ 'karte--weg': lueFeld.includes(b.id) }" :disabled="fertig || lueFeld.includes(b.id)" @click="bankWahl(b.id)">{{ b.text }}</button>
      </div>
      <button v-if="!fertig" type="button" class="pruefen" :disabled="!lueBereit" @click="pruefenLuecken">Prüfen</button>
    </template>

    <!-- Reihenfolge -->
    <template v-else-if="art === 'reihenfolge'">
      <p class="hilfe">Tippe die Karten in der richtigen Reihenfolge an. Eine gelegte Karte tippst du an, um sie wegzunehmen.</p>
      <div v-if="reiD.anfang || reiD.ende" class="enden"><span>{{ reiD.anfang }}</span><span>{{ reiD.ende }}</span></div>
      <ol class="plaetze">
        <li v-for="(_, p) in reiD.eintraege" :key="p" class="platz" :class="{ 'platz--voll': reiWahl[p] !== undefined, 'platz--richtig': fertig && reiWahl[p] === p, 'platz--falsch': fertig && reiWahl[p] !== p }">
          <button v-if="reiWahl[p] !== undefined" type="button" class="karte" :disabled="fertig" @click="reiNehmen(reiWahl[p] as number)">{{ reiD.eintraege[reiWahl[p] as number] }}</button>
          <span v-else class="platz__nr">{{ p + 1 }}</span>
        </li>
      </ol>
      <div class="bank">
        <button v-for="i in reiUebrig" :key="i" type="button" class="karte" :disabled="fertig" @click="reiLegen(i)">{{ reiD.eintraege[i] }}</button>
      </div>
      <button v-if="!fertig" type="button" class="pruefen" :disabled="reiWahl.length !== reiD.eintraege.length" @click="pruefenRei">Prüfen</button>
    </template>

    <!-- In Gruppen sortieren -->
    <template v-else-if="art === 'gruppen'">
      <p class="hilfe">Tippe eine Karte an und dann die Gruppe, zu der sie gehört.</p>
      <div v-if="grNichtZugeteilt.length || grAktiv !== null" class="bank">
        <button v-for="i in grNichtZugeteilt" :key="i" type="button" class="karte" :class="{ 'karte--aktiv': grAktiv === i }" :disabled="fertig" @click="grKarte(i)">{{ grD.karten[i]?.text }}</button>
      </div>
      <div class="gruppen" :class="`gruppen--${grD.gruppen.length}`">
        <button v-for="(g, gi) in grD.gruppen" :key="gi" type="button" class="gruppe" :class="{ 'gruppe--bereit': grAktiv !== null }" :disabled="fertig || grAktiv === null" :aria-label="`Gruppe ${g}`" @click="grGruppe(gi)">
          <span class="gruppe__name">{{ g }}</span>
          <span class="gruppe__karten">
            <span
              v-for="i in grOrdnung.filter((k) => grZu[k] === gi)"
              :key="i"
              class="karte karte--klein"
              :class="{ 'karte--aktiv': grAktiv === i, 'karte--richtig': fertig && grD.karten[i]?.gruppe === gi, 'karte--falsch': fertig && grD.karten[i]?.gruppe !== gi }"
              role="button"
              tabindex="0"
              @click.stop="grKarte(i)"
              @keydown.enter.stop.prevent="grKarte(i)"
              @keydown.space.stop.prevent="grKarte(i)"
              >{{ grD.karten[i]?.text }}</span
            >
          </span>
        </button>
      </div>
      <button v-if="!fertig" type="button" class="pruefen" :disabled="grZu.some((x) => x === null)" @click="pruefenGr">Prüfen</button>
    </template>

    <!-- Verbinden -->
    <template v-else-if="art === 'verbinden'">
      <p class="hilfe">Tippe links ein Feld an und dann rechts das passende. Gleiche Zahlen gehören zusammen.</p>
      <div class="paare">
        <div class="spalte">
          <button
            v-for="(p, i) in veD.paare"
            :key="i"
            type="button"
            class="karte karte--breit"
            :class="{ 'karte--aktiv': veAktiv === i, 'karte--richtig': fertig && veZu[i] === i, 'karte--falsch': fertig && veZu[i] !== i }"
            :disabled="fertig"
            @click="veLinks(i)"
          >
            <span v-if="veZu[i] !== null" class="marke" :style="{ background: FARBEN[i] }">{{ i + 1 }}</span>
            <span>{{ p.links }}</span>
          </button>
        </div>
        <div class="spalte">
          <button v-for="r in veRechts" :key="r" type="button" class="karte karte--breit" :disabled="fertig" @click="veRechtsWahl(r)">
            <span v-if="veNummerRechts(r) >= 0" class="marke" :style="{ background: FARBEN[veNummerRechts(r)] }">{{ veNummerRechts(r) + 1 }}</span>
            <span>{{ veD.paare[r]?.rechts }}</span>
          </button>
        </div>
      </div>
      <button v-if="!fertig" type="button" class="pruefen" :disabled="veZu.some((x) => x === null)" @click="pruefenVe">Prüfen</button>
    </template>

    <!-- Zahlenstrahl -->
    <template v-else-if="art === 'zahlenstrahl'">
      <p class="hilfe">Tippe auf den Strich, wo die gesuchte Zahl liegt.</p>
      <div class="strahl">
        <div class="strahl__linie" />
        <button
          v-for="(z, i) in zsStriche"
          :key="i"
          type="button"
          class="strich"
          :class="{
            'strich--an': zsWahl === i,
            'strich--richtig': fertig && i === gesuchterStrich(zsD),
            'strich--falsch': fertig && zsWahl === i && i !== gesuchterStrich(zsD),
            'strich--zahl': i === 0 || i === zsD.abschnitte,
          }"
          :style="{ left: strichProzent(i) }"
          :disabled="fertig"
          :aria-label="i === 0 || i === zsD.abschnitte ? `Strich bei ${zahlText(z)}` : `Strich ${i} von ${zsD.abschnitte}`"
          @click="zsTippen(i)"
        >
          <span v-if="i === 0 || i === zsD.abschnitte" class="strich__zahl">{{ zahlText(z) }}</span>
        </button>
      </div>
      <button v-if="!fertig" type="button" class="pruefen" :disabled="zsWahl === null" @click="pruefenZs">Prüfen</button>
    </template>

    <!-- Stelle im Bild -->
    <template v-else-if="art === 'bildstelle'">
      <p v-if="!fertig" class="hilfe">Tippe im Bild auf die richtige Stelle. Du kannst noch einmal tippen, um den Punkt zu verschieben.</p>
      <div v-if="bild" class="bildfeld" :class="{ 'bildfeld--offen': !fertig }" @click="biTippen">
        <img ref="biBild" :src="bild.url" :alt="bild.alt" draggable="false" />
        <span v-if="fertig" class="gebiet" :style="{ left: `${biD.x * 100}%`, top: `${biD.y * 100}%`, width: `${RADIEN[biD.radius] * 200}%` }" aria-hidden="true" />
        <span v-if="biPunkt" class="punkt" :class="{ 'punkt--richtig': ergebnis?.richtig, 'punkt--falsch': ergebnis && !ergebnis.richtig }" :style="{ left: `${biPunkt.x * 100}%`, top: `${biPunkt.y * 100}%` }" aria-hidden="true" />
      </div>
      <p v-else class="hilfe">Lade das Bild hoch, dann kannst du es hier ausprobieren.</p>
      <button v-if="!fertig" type="button" class="pruefen" :disabled="!biPunkt" @click="pruefenBi">Prüfen</button>
    </template>

  </div>
</template>

<style scoped>
.art {
  --t: var(--art-text, var(--farbe-text));
  --leise: var(--art-leise, var(--farbe-text-leise));
  --flaeche: var(--art-flaeche, var(--farbe-flaeche));
  --rand: var(--art-rand, var(--farbe-rand));
  --akzent: var(--art-akzent, var(--farbe-akzent));
  --auf-akzent: var(--art-auf-akzent, var(--farbe-auf-akzent));
  --ok: var(--art-ok, var(--farbe-ok));
  --fehler: var(--art-fehler, var(--farbe-fehler));
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--abstand-3);
  color: var(--t);
  font-size: var(--art-schrift, var(--text-normal));
}

.art p {
  margin: 0;
}

.hilfe {
  color: var(--leise);
}

.zeile {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-3);
}

.feld,
.luecke--feld {
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-3);
  border: var(--linie-mittel, 2px) solid var(--rand);
  border-radius: var(--radius);
  background: var(--flaeche);
  color: var(--t);
  font: inherit;
}

.feld {
  width: var(--wort-feld-breite);
  max-width: 100%;
}

.feld:focus-visible,
.luecke--feld:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.feld--richtig {
  border-color: var(--ok);
}

.feld--falsch {
  border-color: var(--fehler);
}

.pruefen {
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-5);
  border: 0;
  border-radius: var(--radius);
  background: var(--akzent);
  color: var(--auf-akzent);
  font: inherit;
  font-weight: var(--gewicht-halbfett);
  cursor: pointer;
}

.pruefen:disabled {
  opacity: 0.4;
  cursor: default;
}

.pruefen:focus-visible,
.karte:focus-visible,
.wahl:focus-visible,
.gruppe:focus-visible,
.strich:focus-visible,
.luecke:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

/* Mehrfachauswahl */
.liste {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  align-self: stretch;
}

.wahl {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  min-height: var(--hoehe-bedienelement);
  padding: var(--abstand-2) var(--abstand-3);
  border: var(--linie-mittel, 2px) solid var(--rand);
  border-radius: var(--radius);
  background: var(--flaeche);
  color: var(--t);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.wahl:disabled {
  cursor: default;
}

.wahl--an {
  border-color: var(--akzent);
}

.wahl--richtig {
  border-color: var(--ok);
  box-shadow: inset 0 0 0 var(--linie-mittel, 2px) var(--ok);
}

.wahl--falsch {
  border-color: var(--fehler);
  opacity: 0.75;
}

.haken {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--art-haken, 1.5rem);
  height: var(--art-haken, 1.5rem);
  border: var(--linie-mittel, 2px) solid var(--rand);
  border-radius: var(--radius-klein);
  font-weight: var(--gewicht-fett);
}

.wahl--an .haken {
  border-color: var(--akzent);
  background: var(--akzent);
  color: var(--auf-akzent);
}

/* Lückentext */
.text {
  line-height: 2.4;
  overflow-wrap: anywhere;
}

.luecke {
  display: inline-block;
  min-width: 5rem;
  margin: 0 var(--abstand-1);
  padding: var(--abstand-1) var(--abstand-3);
  border: var(--linie-mittel, 2px) dashed var(--rand);
  border-radius: var(--radius);
  background: var(--flaeche);
  color: var(--t);
  font: inherit;
  text-align: center;
  vertical-align: baseline;
  line-height: 1.4;
  cursor: pointer;
}

.luecke--feld {
  min-height: 0;
  padding: var(--abstand-1) var(--abstand-2);
  border-style: solid;
  cursor: text;
}

.luecke--voll {
  border-style: solid;
  border-color: var(--akzent);
}

.luecke:disabled {
  cursor: default;
}

/* Karten (Wortbank, Reihenfolge, Gruppen, Verbinden) */
.bank {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2);
}

.karte {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  min-height: var(--hoehe-bedienelement);
  padding: var(--abstand-2) var(--abstand-4);
  border: var(--linie-mittel, 2px) solid var(--rand);
  border-radius: var(--radius);
  background: var(--flaeche);
  color: var(--t);
  font: inherit;
  cursor: pointer;
  overflow-wrap: anywhere;
}

.karte:disabled {
  cursor: default;
}

.karte--klein {
  min-height: 0;
  padding: var(--abstand-1) var(--abstand-3);
}

.karte--weg {
  opacity: 0.3;
}

.karte--aktiv {
  border-color: var(--akzent);
  box-shadow: 0 0 0 var(--linie-mittel, 2px) var(--akzent);
}

.karte--richtig {
  border-color: var(--ok);
}

.karte--falsch {
  border-color: var(--fehler);
}

.karte--breit {
  width: 100%;
  justify-content: flex-start;
  text-align: left;
}

/* Reihenfolge */
.enden {
  display: flex;
  justify-content: space-between;
  align-self: stretch;
  color: var(--leise);
  font-size: var(--text-klein);
}

.plaetze {
  display: flex;
  flex-wrap: wrap;
  align-self: stretch;
  gap: var(--abstand-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.platz {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: var(--art-platz, 5rem);
  min-height: var(--hoehe-bedienelement);
  border: var(--linie-mittel, 2px) dashed var(--rand);
  border-radius: var(--radius);
}

.platz--voll {
  border-style: solid;
  border-color: var(--akzent);
}

.platz--voll.platz--richtig {
  border-color: var(--ok);
}

.platz--voll.platz--falsch {
  border-color: var(--fehler);
}

.platz .karte {
  border: 0;
  background: transparent;
}

.platz__nr {
  color: var(--leise);
}

/* Gruppen */
.gruppen {
  display: grid;
  gap: var(--abstand-3);
  align-self: stretch;
  grid-template-columns: repeat(auto-fit, minmax(var(--art-gruppe-breite, 10rem), 1fr));
}

.gruppe {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  min-height: var(--art-gruppe-hoehe, 7rem);
  padding: var(--abstand-3);
  border: var(--linie-mittel, 2px) dashed var(--rand);
  border-radius: var(--radius);
  background: transparent;
  color: var(--t);
  font: inherit;
  text-align: center;
  cursor: default;
}

.gruppe--bereit {
  border-color: var(--akzent);
  cursor: pointer;
}

.gruppe__name {
  font-weight: var(--gewicht-fett);
}

.gruppe__karten {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--abstand-2);
}

.gruppe__karten .karte {
  cursor: pointer;
}

/* Verbinden */
.paare {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--abstand-5);
  align-self: stretch;
}

.spalte {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
}

.marke {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--art-marke, 1.6rem);
  height: var(--art-marke, 1.6rem);
  border-radius: 50%;
  color: var(--verbinden-marke-text);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-fett);
}

/* Zahlenstrahl */
.strahl {
  position: relative;
  align-self: stretch;
  height: var(--art-strahl-hoehe, 5rem);
  margin: 0 var(--abstand-5);
}

.strahl__linie {
  position: absolute;
  top: 1.5rem;
  right: 0;
  left: 0;
  height: var(--linie-mittel, 2px);
  background: var(--t);
}

.strich {
  position: absolute;
  top: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: var(--art-strich-breite, 1.75rem);
  height: 3rem;
  padding: 0;
  border: 0;
  background: none;
  color: var(--t);
  font: inherit;
  transform: translateX(-50%);
  cursor: pointer;
}

.strich::before {
  content: '';
  width: var(--linie-mittel, 2px);
  height: 1.5rem;
  margin-top: 0.75rem;
  background: var(--t);
}

.strich::after {
  content: '';
  position: absolute;
  top: 1.5rem;
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  background: transparent;
  transform: translateY(-50%);
}

.strich--an::after {
  background: var(--akzent);
}

.strich--richtig::after {
  background: var(--ok);
}

.strich--falsch::after {
  background: var(--fehler);
}

.strich:disabled {
  cursor: default;
}

.strich__zahl {
  position: absolute;
  top: 2.75rem;
  white-space: nowrap;
  font-weight: var(--gewicht-halbfett);
}

/* Stelle im Bild */
.bildfeld {
  position: relative;
  align-self: center;
  max-width: 100%;
  line-height: 0;
}

.bildfeld--offen {
  cursor: crosshair;
}

.bildfeld img {
  display: block;
  max-width: 100%;
  max-height: var(--art-bild-hoehe, 22rem);
  border-radius: var(--radius-klein);
  user-select: none;
}

.punkt {
  position: absolute;
  width: var(--art-punkt, 1.25rem);
  height: var(--art-punkt, 1.25rem);
  border: var(--linie-mittel, 2px) solid var(--bildstelle-rand);
  border-radius: 50%;
  background: var(--akzent);
  box-shadow: 0 0 0 var(--linie-duenn) var(--bildstelle-schatten);
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.punkt--richtig {
  background: var(--ok);
}

.punkt--falsch {
  background: var(--fehler);
}

.gebiet {
  position: absolute;
  aspect-ratio: 1;
  border: var(--linie-mittel, 2px) solid var(--ok);
  border-radius: 50%;
  background: var(--bildstelle-gebiet);
  transform: translate(-50%, -50%);
  pointer-events: none;
}
</style>

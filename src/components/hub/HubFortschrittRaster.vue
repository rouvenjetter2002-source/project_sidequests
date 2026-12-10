<script setup lang="ts">
/*
  Fortschritt einer Klasse als Raster: Zeilen = Kinder, Spalten = Themen → Lektionen → Niveau, Check-In, Grundlagen, Lernkontrolle; dazu Solo pro Thema.
  Bei vielen Lektionen scrollt man seitwärts; Namen und Spaltenköpfe bleiben stehen.
*/
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppSelect from '../ui/AppSelect.vue'
import AppLeer from '../ui/AppLeer.vue'
import AppIcon from '../../icons/AppIcon.vue'
import {
  anzeigename,
  api,
  hubEigeneGrundkursThemen,
  hubLektionenStandLaden,
  hubSchuelerLaden,
  hubSoloStandLaden,
  hubThemenLaden,
  rasterThema,
  sterneLiveBeobachten,
  zelleVon,
  type GrundkursId,
  type HubKlasse,
  type HubSchueler,
  type LernenZeile,
  type RasterSpalte,
  type RasterThema,
  type SoloZeile,
  type Thema,
  type Zelle,
} from '../../api'

const props = defineProps<{
  klasse: HubKlasse
  /** Eingeschaltete Kurse der Klasse (Grundkurse und eigene) */
  kurse: { id: string; name: string; eigen: boolean }[]
}>()

const router = useRouter()
const kinder = ref<HubSchueler[]>([])
const lernen = ref<LernenZeile[]>([])
const solo = ref<SoloZeile[]>([])
const laedt = ref(true)
const fehler = ref('')

watch(
  () => props.klasse.id,
  async (id) => {
    laedt.value = true
    fehler.value = ''
    try {
      const [k, l, s] = await Promise.all([hubSchuelerLaden(id), hubLektionenStandLaden(id), hubSoloStandLaden(id)])
      kinder.value = [...k].sort((a, b) => a.vorname.localeCompare(b.vorname, 'de-CH') || a.initial.localeCompare(b.initial, 'de-CH'))
      lernen.value = l
      solo.value = s
    } catch (e) {
      fehler.value = e instanceof Error ? e.message : 'Der Fortschritt konnte nicht geladen werden.'
    } finally {
      laedt.value = false
    }
  },
  { immediate: true },
)

/* Live: bekommt ein Kind einen Stern, wird der Stand leise neu geladen */
let liveStopp: (() => void) | null = null
async function leiseNeuLaden() {
  const id = props.klasse.id
  try {
    const [l, s] = await Promise.all([hubLektionenStandLaden(id), hubSoloStandLaden(id)])
    if (id !== props.klasse.id) return
    lernen.value = l
    solo.value = s
  } catch {
    /* Beim nächsten Mal klappt es wieder */
  }
}
watch(
  () => props.klasse.id,
  (id) => {
    liveStopp?.()
    liveStopp = sterneLiveBeobachten(() => void leiseNeuLaden(), id)
  },
  { immediate: true },
)
onBeforeUnmount(() => liveStopp?.())

/* Kurs wählen (zuerst der erste eingeschaltete) */
const kursId = ref('')
watch(
  () => props.kurse,
  (liste) => {
    if (!liste.some((k) => k.id === kursId.value)) kursId.value = liste[0]?.id ?? ''
  },
  { immediate: true },
)
const kursOptionen = computed(() => props.kurse.map((k) => ({ wert: k.id, label: k.name })))

/* Themen des gewählten Kurses */
const themen = ref<Thema[]>([])
const themenLaden = ref(false)
watch(
  kursId,
  async (id) => {
    const kurs = props.kurse.find((k) => k.id === id)
    if (!kurs) {
      themen.value = []
      return
    }
    themenLaden.value = true
    try {
      themen.value = kurs.eigen
        ? (await hubThemenLaden(kurs.id)).map((t) => ({ id: t.id, fachId: kurs.id, name: t.name }))
        : [
            ...(await api.getThemen(kurs.id)),
            ...(await hubEigeneGrundkursThemen(kurs.id as GrundkursId).catch(() => [])).map((t) => ({ id: t.id, fachId: kurs.id, name: t.name })),
          ]
    } catch {
      themen.value = []
    } finally {
      themenLaden.value = false
    }
  },
  { immediate: true },
)

const raster = computed<RasterThema[]>(() => themen.value.map(rasterThema))
const daten = computed(() => ({ lernen: lernen.value, solo: solo.value }))
/** Alle Spalten der Reihe nach, mit Merkmal «beginnt eine neue Gruppe» (für den Abstand) */
const spalten = computed(() =>
  raster.value.flatMap((t) => [
    ...t.lektionen.flatMap((l) => l.spalten.map((s, i) => ({ s, anfang: i === 0 }))),
    { s: t.solo, anfang: t.lektionen.length === 0 },
  ]),
)
const zellen = computed(() => {
  const aus = new Map<string, Zelle[]>()
  for (const k of kinder.value) aus.set(k.id, spalten.value.map(({ s }) => zelleVon(s, k.id, k.vorname, daten.value)))
  return aus
})

function kopfText(s: RasterSpalte): string {
  if (s.art === 'niveau') return 'Niveau'
  if (s.art === 'checkin') return 'Check-In'
  if (s.art === 'grundlage') return s.name
  if (s.art === 'kontrolle') return 'Lernkontrolle'
  return 'Solo'
}
function kopfTitel(s: RasterSpalte): string {
  if (s.art === 'niveau') return 'Niveau: L = Leicht, M = Mittel, S = Schwer'
  if (s.art === 'grundlage') return `Grundlage: ${s.name}`
  return kopfText(s)
}

function zumKind(kindId: string) {
  void router.push(`/lehrperson/klasse/${props.klasse.id}/kind/${kindId}`)
}

/* Info beim Darüberfahren: ein ganzer Satz über dem Kästchen */
const tipp = ref<{ text: string; x: number; y: number } | null>(null)
function tippZeigen(text: string, e: Event) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  tipp.value = { text, x: r.left + r.width / 2, y: r.top }
}
function tippWeg() {
  tipp.value = null
}
</script>

<template>
  <section class="fortschritt" aria-label="Fortschritt der Klasse">
    <div class="kopf">
      <p class="erklaerung">Ein Kästchen pro Kind und Teil. Fahre mit der Maus darüber für Einzelheiten, ein Klick öffnet die Seite des Kindes.</p>
      <AppSelect v-if="kurse.length > 1" v-model="kursId" label="Kurs" :optionen="kursOptionen" class="kurswahl" />
    </div>

    <p v-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>
    <p v-else-if="laedt || themenLaden" class="leise">Wird geladen …</p>
    <AppLeer v-else-if="kurse.length === 0" icon="raute" titel="Noch kein Kurs eingeschaltet" text="Schalte im Reiter «Kurse» einen Kurs für diese Klasse ein. Dann siehst du hier den Fortschritt." />
    <AppLeer v-else-if="kinder.length === 0" icon="personen" titel="Noch keine Kinder" text="Füge im Reiter «Schüler» Kinder hinzu. Dann siehst du hier, wie weit sie sind." />
    <AppLeer v-else-if="raster.length === 0" icon="raute" titel="Dieser Kurs hat noch keine Themen" />

    <template v-else>
      <div class="rahmen" tabindex="0" aria-label="Raster, seitlich scrollbar">
        <table class="raster">
          <thead>
            <tr>
              <th class="ecke" rowspan="3" scope="col">Name</th>
              <th v-for="t in raster" :key="t.thema.id" :colspan="t.lektionen.reduce((n, l) => n + l.spalten.length, 0) + 1" class="thema anfang" scope="colgroup">
                <span class="thema__name">{{ t.thema.name }}</span>
              </th>
            </tr>
            <tr>
              <template v-for="t in raster" :key="t.thema.id">
                <th v-for="l in t.lektionen" :key="l.lektion.id" :colspan="l.spalten.length" class="lektion anfang" scope="colgroup" :title="l.lektion.name">
                  <span class="lektion__name">{{ l.lektion.name }}</span>
                </th>
                <th class="lektion lektion--solo" :class="{ anfang: t.lektionen.length === 0 }" rowspan="2" scope="col" title="Solo-Modus: Stufe und letzte Runde">
                  <span class="lektion__name">Solo</span>
                </th>
              </template>
            </tr>
            <tr>
              <template v-for="t in raster" :key="t.thema.id">
                <template v-for="l in t.lektionen" :key="l.lektion.id">
                  <th v-for="(s, i) in l.spalten" :key="i" class="teil" :class="{ anfang: i === 0, 'teil--schmal': s.art === 'niveau' }" scope="col" :title="kopfTitel(s)">
                    <span class="teil__text">{{ kopfText(s) }}</span>
                  </th>
                </template>
              </template>
            </tr>
          </thead>
          <tbody>
            <tr v-for="k in kinder" :key="k.id">
              <th class="name" scope="row">
                <button type="button" class="name__knopf" :title="`Seite von ${anzeigename(k)} öffnen`" @click="zumKind(k.id)">{{ anzeigename(k) }}</button>
              </th>
              <td v-for="(z, i) in zellen.get(k.id)" :key="i" :class="{ anfang: spalten[i]?.anfang }">
                <button
                  type="button"
                  class="zelle"
                  :class="[`zelle--${z.art}`, { 'zelle--schmal': spalten[i]?.s.art === 'niveau' }]"
                  :aria-label="z.satz"
                  @mouseenter="tippZeigen(z.satz, $event)"
                  @focus="tippZeigen(z.satz, $event)"
                  @mouseleave="tippWeg"
                  @blur="tippWeg"
                  @click="zumKind(k.id)"
                >
                  <span v-if="z.oben" class="zelle__oben">{{ z.oben }}</span>
                  <span v-if="z.sterne !== undefined" class="zelle__sterne" aria-hidden="true">{{ z.sterne > 0 ? '★'.repeat(Math.min(z.sterne, 7)) : '★' }}</span>
                  <span v-else-if="z.haupt" class="zelle__wert">{{ z.haupt }}</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <ul class="legende" aria-label="Bedeutung der Kästchen">
        <li><span class="probe probe--neutral" aria-hidden="true" />Niveau, Check-In, Grundlagen (keine Bewertung)</li>
        <li><span class="probe probe--gut" aria-hidden="true" />50 % oder mehr richtig</li>
        <li><span class="probe probe--hilfe" aria-hidden="true" />unter 50 % richtig: braucht Hilfe</li>
        <li><span class="probe probe--leer" aria-hidden="true" />noch nicht gemacht</li>
        <li><span class="probe probe--nichtDabei" aria-hidden="true">–</span>gehört nicht zum Niveau</li>
        <li><span class="legende__zeichen" aria-hidden="true">L M S</span>Leicht, Mittel, Schwer</li>
        <li><span class="legende__zeichen legende__zeichen--stern" aria-hidden="true">★</span>gerade aufgestiegen (Anzahl Sterne)</li>
      </ul>
    </template>

    <Teleport to="body">
      <div v-if="tipp" class="tipp" role="tooltip" :style="{ left: `${tipp.x}px`, top: `${tipp.y}px` }">{{ tipp.text }}</div>
    </Teleport>
  </section>
</template>

<style scoped>
.fortschritt {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
}

.fortschritt p {
  margin: 0;
}

.kopf {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--abstand-4);
  flex-wrap: wrap;
}

.erklaerung,
.leise {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  max-width: 40rem;
}

.kurswahl {
  min-width: 14rem;
}

.meldung {
  display: flex;
  gap: var(--abstand-2);
  color: var(--farbe-fehler);
}

/* Die Karte scrollt in beide Richtungen: so bleiben Namen (links) und Köpfe (oben) stehen */
.rahmen {
  overflow: auto;
  max-height: var(--raster-hoehe-max);
  border-radius: var(--radius-gross);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  background: var(--raster-kopf-flaeche);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
  padding: 0 var(--abstand-4) var(--abstand-4) 0;
}

.rahmen:focus-visible {
  outline: var(--linie-aktiv) solid var(--farbe-fokus);
  outline-offset: var(--linie-mittel);
}

.raster {
  border-collapse: separate;
  border-spacing: 0;
}

/* Abstand zwischen den Kästchen über das Innere der Zellen (so deckt der stehende Kopf alles ab) */
.raster th,
.raster td {
  padding: calc(var(--raster-luecke) / 2);
}

.anfang {
  padding-left: var(--raster-gruppen-abstand) !important;
}

thead {
  position: sticky;
  top: 0;
  z-index: 2;
}

thead th {
  background: var(--raster-kopf-flaeche);
}

thead tr:last-child th {
  box-shadow: 0 var(--linie-duenn) 0 var(--farbe-rand-sanft);
}

.ecke,
.name {
  position: sticky;
  left: 0;
  background: var(--raster-kopf-flaeche);
  text-align: left;
}

.ecke {
  z-index: 3;
  vertical-align: bottom;
  padding: 0 var(--abstand-3) var(--abstand-2) var(--abstand-4) !important;
  color: var(--farbe-text-leise);
  font-size: var(--raster-text-klein);
  font-weight: var(--gewicht-halbfett);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.name {
  z-index: 1;
  min-width: var(--raster-name-breite);
  max-width: var(--raster-name-breite);
  padding-left: var(--abstand-2) !important;
}

.name__knopf {
  width: 100%;
  padding: var(--abstand-2);
  border: 0;
  border-radius: var(--radius-klein);
  background: transparent;
  color: var(--farbe-text);
  font: inherit;
  font-weight: var(--gewicht-halbfett);
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}

tbody tr:hover .name__knopf {
  background: var(--farbe-zeile-hover);
  color: var(--farbe-akzent);
}

.name__knopf:focus-visible,
.zelle:focus-visible {
  outline: var(--linie-aktiv) solid var(--farbe-fokus);
  outline-offset: var(--linie-duenn);
}

.thema {
  padding-top: var(--abstand-4) !important;
  text-align: left;
}

.thema__name {
  display: block;
  padding: 0 var(--abstand-1) var(--abstand-2);
  border-bottom: var(--linie-mittel) solid var(--farbe-akzent);
  font-size: var(--text-normal);
  font-weight: var(--gewicht-halbfett);
  white-space: nowrap;
}

.lektion {
  text-align: left;
  vertical-align: bottom;
}

.lektion__name {
  display: block;
  padding: var(--abstand-1) var(--abstand-1) var(--abstand-1);
  border-bottom: var(--linie-duenn) solid var(--farbe-rand-sanft);
  color: var(--farbe-text);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.lektion--solo {
  vertical-align: bottom;
  text-align: center;
}

.lektion--solo .lektion__name {
  padding-bottom: var(--abstand-2);
  border-bottom: 0;
  color: var(--farbe-text-leise);
  font-size: var(--raster-text-klein);
  font-weight: var(--gewicht-halbfett);
}

.teil {
  vertical-align: bottom;
  padding-bottom: var(--abstand-1) !important;
}

.teil__text {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  width: var(--raster-zelle-breite);
  color: var(--farbe-text-leise);
  font-size: var(--raster-text-klein);
  font-weight: var(--gewicht-halbfett);
  line-height: 1.2;
  text-align: center;
  margin-inline: auto;
}

.teil--schmal .teil__text {
  width: var(--raster-niveau-breite);
}

/* Kästchen */
.zelle {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  width: var(--raster-zelle-breite);
  height: var(--raster-zelle-hoehe);
  margin-inline: auto;
  padding: 0;
  border: var(--linie-duenn) solid transparent;
  border-radius: var(--raster-radius);
  background: transparent;
  color: var(--farbe-text);
  font: inherit;
  line-height: 1.05;
  cursor: pointer;
  transition: transform var(--dauer-kurz), box-shadow var(--dauer-kurz);
}

.zelle:hover {
  transform: translateY(var(--anheben));
  box-shadow: var(--schatten-flaeche-hover);
}

.zelle--schmal {
  width: var(--raster-niveau-breite);
}

.zelle__wert {
  font-size: var(--raster-text-wert);
  font-weight: var(--gewicht-fett);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.zelle__oben {
  font-size: var(--raster-text-klein);
  font-weight: var(--gewicht-halbfett);
  opacity: 0.85;
  white-space: nowrap;
}

.zelle__sterne {
  color: var(--raster-stern);
  font-size: var(--raster-text-klein);
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.probe {
  display: inline-grid;
  place-items: center;
  width: 1.4rem;
  height: 1rem;
  border: var(--linie-duenn) solid transparent;
  border-radius: var(--radius-klein);
  font-weight: var(--gewicht-fett);
}

.zelle--neutral,
.probe--neutral {
  border-color: var(--raster-neutral-rand);
  background: var(--farbe-zeile-hover);
  color: var(--raster-neutral-text);
}

.zelle--gut,
.probe--gut {
  background: var(--raster-gut);
  color: var(--raster-gut-text);
  box-shadow: var(--flaeche-glanz);
}

.zelle--hilfe,
.probe--hilfe {
  background: var(--raster-hilfe);
  color: var(--raster-hilfe-text);
  box-shadow: var(--flaeche-glanz);
}

.zelle--leer,
.probe--leer {
  border: var(--linie-duenn) dashed var(--farbe-rand);
}

.zelle--nichtDabei,
.probe--nichtDabei {
  color: var(--farbe-text-leise);
  opacity: 0.6;
}

/* Legende */
.legende {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2) var(--abstand-5);
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.legende li {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
}


.legende__zeichen {
  color: var(--farbe-text);
  font-weight: var(--gewicht-fett);
}

.legende__zeichen--stern {
  color: var(--raster-stern);
}

/* Info beim Darüberfahren (liegt über allem, darum am Ende der Seite eingehängt) */
.tipp {
  position: fixed;
  z-index: var(--ebene-kopf);
  max-width: var(--raster-tipp-breite);
  padding: var(--abstand-2) var(--abstand-3);
  border-radius: var(--radius-klein);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  background: var(--farbe-kopf);
  box-shadow: var(--schatten-flaeche-hover);
  color: var(--farbe-text);
  font-size: var(--text-klein);
  line-height: 1.35;
  pointer-events: none;
  transform: translate(-50%, calc(-100% - var(--abstand-2)));
}
</style>

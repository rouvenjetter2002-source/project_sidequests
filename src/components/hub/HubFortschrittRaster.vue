<script setup lang="ts">
/*
  Fortschritt einer Klasse als Raster: Zeilen = Kinder. «Üben»: ein Kästchen pro Thema. «Lernen»: ein Kästchen pro Lektion,
  ein Klick auf den Namen der Lektion zeigt Niveau, Grundlagen und Lernkontrolle einzeln.
*/
import HubLaden from './HubLaden.vue'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import HubStationenUebersicht from './HubStationenUebersicht.vue'
import { useRoute, useRouter } from 'vue-router'
import AppAufklapp from '../ui/AppAufklapp.vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import AppSelect from '../ui/AppSelect.vue'
import AppLeer from '../ui/AppLeer.vue'
import AppButton from '../ui/AppButton.vue'
import AppModal from '../ui/AppModal.vue'
import HubBeitragFenster from './HubBeitragFenster.vue'
import AppIcon from '../../icons/AppIcon.vue'
import {
  anzeigename,
  api,
  hubEigeneGrundkursThemen,
  hubLektionenStandLaden,
  hubSchuelerLaden,
  hubSoloStandLaden,
  hubThemenLaden,
  hubFortschrittWahlLaden,
  hubFortschrittWahlSpeichern,
  hubHinweisGesehen,
  LEKTIONEN,
  lektionenVon,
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

/* Kinder anwählen und ihnen direkt einen Auftrag geben */
const angewaehlt = ref<string[]>([])
const auftragOffen = ref(false)
/** Die Kästchen zum Anwählen erscheinen erst nach «Auftrag geben» */
const waehlen = ref(false)
function waehlenEnde() {
  waehlen.value = false
  angewaehlt.value = []
}
const auftragGegeben = ref(false)
const angewaehlteKinder = computed(() => kinder.value.filter((k) => angewaehlt.value.includes(k.id)))
const alleAngewaehlt = computed({
  get: () => kinder.value.length > 0 && angewaehlteKinder.value.length === kinder.value.length,
  set: (an) => { angewaehlt.value = an ? kinder.value.map((k) => k.id) : [] },
})
function auftragFertig() {
  auftragOffen.value = false
  waehlenEnde()
  auftragGegeben.value = true
}
watch(angewaehlt, (a) => { if (a.length) auftragGegeben.value = false })
watch(() => props.klasse.id, () => { waehlenEnde(); auftragGegeben.value = false })

const router = useRouter()
const route = useRoute()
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

/* ---------- Wahl oben: Fach und Themen (pro Klasse in der Datenbank gemerkt) ---------- */
const kursId = ref('')
/** Gewählte Themen über alle Fächer (so bleibt die Wahl pro Fach erhalten, wenn man das Fach wechselt) */
const gewaehlt = ref<string[]>([])
const wahlGeladen = ref(false)
const kursOptionen = computed(() => props.kurse.map((k) => ({ wert: k.id, label: k.name })))

watch(
  () => props.klasse.id,
  async (id) => {
    wahlGeladen.value = false
    const w = await hubFortschrittWahlLaden(id)
    if (id !== props.klasse.id) return
    kursId.value = w.fach && props.kurse.some((k) => k.id === w.fach) ? w.fach : (props.kurse[0]?.id ?? '')
    gewaehlt.value = w.themen
    /* Der Hinweis auf der Klassenkarte zeigt gleich das Thema der neuen Lernkontrolle */
    const lektion = LEKTIONEN.find((l) => l.id === route.query.lektion)
    if (lektion && props.kurse.some((k) => k.id === lektion.fachId)) {
      kursId.value = lektion.fachId
      if (!gewaehlt.value.includes(lektion.themaId)) gewaehlt.value = [...gewaehlt.value, lektion.themaId]
    }
    void hubHinweisGesehen(id, 'kontrolle')
    wahlGeladen.value = true
  },
  { immediate: true },
)
watch(
  () => props.kurse,
  (liste) => {
    if (wahlGeladen.value && !liste.some((k) => k.id === kursId.value)) kursId.value = liste[0]?.id ?? ''
  },
)

/* Themen des gewählten Fachs */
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

/* Noch nichts gewählt in diesem Fach: die Themen, in denen die Kinder schon gearbeitet haben (sonst das erste) */
watch([themen, wahlGeladen, laedt], () => {
  if (!wahlGeladen.value || laedt.value || themen.value.length === 0) return
  if (themen.value.some((t) => gewaehlt.value.includes(t.id))) return
  const mitArbeit = themen.value.filter((t) => solo.value.some((z) => z.thema === t.id) || lernen.value.some((z) => lektionenVon(t).some((l) => l.id === z.lektion)))
  gewaehlt.value = [...gewaehlt.value, ...(mitArbeit.length > 0 ? mitArbeit : themen.value.slice(0, 1)).map((t) => t.id)]
})

/* «Themen wählen» öffnet die ganze Liste */
const themenOffen = ref(false)
const istGewaehlt = (id: string) => gewaehlt.value.includes(id)
function themaSchalten(id: string) {
  gewaehlt.value = istGewaehlt(id) ? gewaehlt.value.filter((x) => x !== id) : [...gewaehlt.value, id]
  merken()
}
function alleWaehlen(an: boolean) {
  const hier = new Set(themen.value.map((t) => t.id))
  const andere = gewaehlt.value.filter((x) => !hier.has(x))
  gewaehlt.value = an ? [...andere, ...hier] : andere
  merken()
}
watch(kursId, (_neu, alt) => {
  if (alt && wahlGeladen.value) merken()
})
/* Speichern kurz nach der letzten Änderung (nicht bei jedem Klick einzeln) */
let merkenUhr = 0
let ausstehend: (() => void) | null = null
function merken() {
  clearTimeout(merkenUhr)
  const id = props.klasse.id
  const wahl = { fach: kursId.value || null, themen: gewaehlt.value }
  ausstehend = () => {
    ausstehend = null
    void hubFortschrittWahlSpeichern(id, wahl).catch(() => {})
  }
  merkenUhr = window.setTimeout(ausstehend, 600)
}
/* Wer gleich danach die Klasse oder den Reiter wechselt, verliert seine Wahl nicht */
onBeforeUnmount(() => {
  clearTimeout(merkenUhr)
  ausstehend?.()
})

/* ---------- Raster ---------- */
/** Gewählte Themen in der Reihenfolge des Fachs */
const raster = computed<RasterThema[]>(() => themen.value.filter((t) => istGewaehlt(t.id)).map(rasterThema))
const daten = computed(() => ({ lernen: lernen.value, solo: solo.value }))
const mitLektionen = computed(() => raster.value.filter((t) => t.lektionen.length > 0))
const ansichtWahl = ref<'ueben' | 'lernen'>(route.query.lektion ? 'lernen' : 'ueben')
/** «Lernen» gibt es nur, wo ein Thema Lektionen hat */
const lektionenDa = computed(() => themen.value.some((t) => lektionenVon(t).length > 0))
const ansicht = computed(() => (lektionenDa.value ? ansichtWahl.value : 'ueben'))
const ANSICHTEN = [{ id: 'ueben', label: 'Üben' }, { id: 'lernen', label: 'Lernen' }]
const ansichtId = computed({ get: () => ansicht.value as string, set: (v) => { ansichtWahl.value = v === 'lernen' ? 'lernen' : 'ueben' } })

/** Lektionen, bei denen die einzelnen Teile gezeigt werden */
const offeneLektionen = ref<string[]>([])
const lektionOffen = (id: string) => offeneLektionen.value.includes(id)
const lektionSchalten = (id: string) => { offeneLektionen.value = lektionOffen(id) ? offeneLektionen.value.filter((x) => x !== id) : [...offeneLektionen.value, id] }
const teileOffen = computed(() => ansicht.value === 'lernen' && mitLektionen.value.some((t) => t.lektionen.some((l) => lektionOffen(l.lektion.id))))

/** Alle Spalten der Reihe nach, mit «beginnt eine neue Gruppe» für den Abstand */
const spalten = computed<{ s: RasterSpalte; anfang: boolean }[]>(() =>
  ansicht.value === 'ueben'
    ? raster.value.map((t) => ({ s: t.solo, anfang: false }))
    : mitLektionen.value.flatMap((t) => t.lektionen.flatMap((l) => (lektionOffen(l.lektion.id) ? l.spalten.map((s, i) => ({ s, anfang: i === 0 })) : [{ s: { art: 'lektion' as const, lektion: l.lektion }, anfang: false }]))),
)
const zellen = computed(() => {
  const aus = new Map<string, Zelle[]>()
  for (const k of kinder.value) aus.set(k.id, spalten.value.map(({ s }) => zelleVon(s, k.id, k.vorname, daten.value)))
  return aus
})

function kopfText(s: RasterSpalte): string {
  if (s.art === 'niveau') return 'Niveau'
  if (s.art === 'checkin') return 'Check-In'
  if (s.art === 'grundlage') return `G${s.nr}`
  if (s.art === 'kontrolle') return 'Kontrolle'
  return ''
}
function kopfTitel(s: RasterSpalte): string {
  if (s.art === 'niveau') return 'Niveau des Schülers in dieser Lektion: L = Leicht, M = Mittel, S = Schwer'
  if (s.art === 'checkin') return 'Check-In: wie viele Fragen richtig waren (keine Bewertung)'
  if (s.art === 'grundlage') return `Grundlage ${s.nr}: ${s.name}`
  if (s.art === 'kontrolle') return 'Lernkontrolle: wie viele Fragen richtig waren (letzter Durchgang)'
  return ''
}

/** Ein rotes oder oranges Kästchen führt direkt zu den nicht gelösten Aufgaben, sonst zur Seite des Kindes */
function zumKind(kindId: string, spalte?: RasterSpalte, art?: string) {
  const ziel = `/lehrperson/klasse/${props.klasse.id}/kind/${kindId}`
  if (spalte && (spalte.art === 'solo' || spalte.art === 'kontrolle' || spalte.art === 'lektion') && (art === 'hilfe' || art === 'mittel')) {
    void router.push({ path: ziel, query: { reiter: 'aufgaben', art: spalte.art === 'solo' ? 'solo' : 'kontrolle', thema: spalte.art === 'solo' ? spalte.thema.id : spalte.lektion.id } })
    return
  }
  void router.push(ziel)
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
    <div class="wahl">
      <div class="wahl__zeile">
        <AppSelect v-model="kursId" label="Fach" :optionen="kursOptionen" class="wahl__fach" />
        <AppPillGroup v-if="lektionenDa" v-model="ansichtId" :optionen="ANSICHTEN" label="Üben oder Lernen zeigen" />
        <span class="wahl__rechts">
          <AppButton v-if="themen.length > 1" :text="themenOffen ? 'Fertig' : 'Themen wählen'" variante="sekundaer" groesse="klein" :aria-expanded="themenOffen" @click="themenOffen = !themenOffen" />
          <AppButton v-if="kinder.length && raster.length && !waehlen" text="Auftrag geben" icon="plus" variante="sekundaer" groesse="klein" @click="waehlen = true" />
        </span>
      </div>
      <div v-if="themenOffen && themen.length > 0" class="themen" role="group" aria-label="Themen wählen">
        <button
          v-for="t in themen"
          :key="t.id"
          type="button"
          class="chip"
          :class="{ 'chip--an': istGewaehlt(t.id) }"
          :aria-pressed="istGewaehlt(t.id)"
          @click="themaSchalten(t.id)"
        >
          <span class="chip__haken" aria-hidden="true"><AppIcon name="haken" :size="14" /></span>
          {{ t.name }}
        </button>
        <span class="themen__alle">
          <button type="button" class="textknopf" @click="alleWaehlen(true)">Alle</button>
          <span aria-hidden="true">·</span>
          <button type="button" class="textknopf" @click="alleWaehlen(false)">Keine</button>
        </span>
      </div>
    </div>

    <p v-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>
    <HubLaden v-else-if="laedt || themenLaden || !wahlGeladen" text="Wird geladen …" :anzahl="6" />
    <AppLeer v-else-if="kurse.length === 0" icon="raute" titel="Noch kein Kurs eingeschaltet" text="Schalte im Reiter «Kurse» einen Kurs für diese Klasse ein. Dann siehst du hier den Fortschritt." />
    <AppLeer v-else-if="kinder.length === 0" icon="personen" titel="Noch keine Schüler" text="Füge im Reiter «Schüler» welche hinzu. Dann siehst du hier, wie weit sie sind." />
    <AppLeer v-else-if="themen.length === 0" icon="raute" titel="Dieses Fach hat noch keine Themen" />
    <AppLeer v-else-if="raster.length === 0" icon="raute" titel="Kein Thema gewählt" text="Klicke oben auf «Themen wählen» und wähle ein oder mehrere Themen. Dann erscheint hier der Fortschritt deiner Klasse." />

    <AppLeer v-else-if="ansicht === 'lernen' && !mitLektionen.length" icon="raute" titel="Keine Lektion bei diesen Themen" text="Klicke oben auf «Themen wählen» und wähle ein Thema mit Lektionen." />

    <template v-else>
      <div class="rahmen" tabindex="0" aria-label="Raster, seitlich scrollbar">
        <table class="raster">
          <thead>
            <tr>
              <th class="ecke" :rowspan="teileOffen ? 2 : 1" scope="col">
                <label v-if="waehlen" class="ecke__wahl"><input v-model="alleAngewaehlt" type="checkbox" />Alle</label>
              </th>
              <template v-if="ansicht === 'ueben'">
                <th v-for="t in raster" :key="t.thema.id" class="kopf" scope="col"><span class="kopf__text">{{ t.thema.name }}</span></th>
              </template>
              <template v-for="t in mitLektionen" v-else :key="t.thema.id">
                <th
                  v-for="l in t.lektionen"
                  :key="l.lektion.id"
                  class="kopf"
                  :class="{ anfang: lektionOffen(l.lektion.id) }"
                  :colspan="lektionOffen(l.lektion.id) ? l.spalten.length : 1"
                  :rowspan="teileOffen && !lektionOffen(l.lektion.id) ? 2 : 1"
                  :scope="lektionOffen(l.lektion.id) ? 'colgroup' : 'col'"
                >
                  <button type="button" class="kopf__knopf" :aria-expanded="lektionOffen(l.lektion.id)" :title="lektionOffen(l.lektion.id) ? 'Einzelheiten schliessen' : 'Einzelheiten zeigen'" @click="lektionSchalten(l.lektion.id)">
                    <span class="kopf__text">{{ l.lektion.name }}</span>
                    <AppIcon name="winkel-rechts" :size="14" class="kopf__pfeil" :class="{ 'kopf__pfeil--offen': lektionOffen(l.lektion.id) }" />
                  </button>
                </th>
              </template>
            </tr>
            <tr v-if="teileOffen">
              <template v-for="t in mitLektionen" :key="t.thema.id">
                <template v-for="l in t.lektionen.filter((x) => lektionOffen(x.lektion.id))" :key="l.lektion.id">
                  <th
                    v-for="(s, i) in l.spalten"
                    :key="i"
                    class="teil"
                    :class="{ anfang: i === 0, 'teil--schmal': s.art === 'niveau' }"
                    scope="col"
                    :aria-label="kopfTitel(s)"
                    @mouseenter="tippZeigen(kopfTitel(s), $event)"
                    @mouseleave="tippWeg"
                  >
                    <span class="teil__text">{{ kopfText(s) }}</span>
                  </th>
                </template>
              </template>
            </tr>
          </thead>
          <tbody>
            <tr v-for="k in kinder" :key="k.id">
              <th class="name" scope="row">
                <span class="name__zeile">
                <input v-if="waehlen" v-model="angewaehlt" type="checkbox" :value="k.id" :aria-label="`${anzeigename(k)} anwählen`" />
                <button type="button" class="name__knopf" :title="`Seite von ${anzeigename(k)} öffnen`" @click="zumKind(k.id)">{{ anzeigename(k) }}</button>
                </span>
              </th>
              <td
                v-for="(z, i) in zellen.get(k.id)"
                :key="i"
                :class="{ anfang: spalten[i]?.anfang }"
              >
                <button
                  type="button"
                  class="zelle"
                  :class="[`zelle--${z.art}`, { 'zelle--schmal': spalten[i]?.s.art === 'niveau' }]"
                  :aria-label="z.satz"
                  @mouseenter="tippZeigen(z.satz, $event)"
                  @focus="tippZeigen(z.satz, $event)"
                  @mouseleave="tippWeg"
                  @blur="tippWeg"
                  @click="zumKind(k.id, spalten[i]?.s, z.art)"
                >
                  <span v-if="z.oben" class="zelle__oben">{{ z.oben }}</span>
                  <span v-if="z.haupt" class="zelle__wert">{{ z.haupt }}</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="waehlen" class="leiste" role="status">
        <p><strong>{{ angewaehlteKinder.length ? `${angewaehlteKinder.length} Schüler gewählt` : 'Wer bekommt den Auftrag?' }}</strong><span class="leise leiste__namen">{{ angewaehlteKinder.map(anzeigename).join(', ') }}</span></p>
        <AppButton text="Abbrechen" variante="sekundaer" @click="waehlenEnde" />
        <AppButton text="Weiter" :gesperrt="!angewaehlteKinder.length" @click="auftragOffen = true" />
      </div>
      <p v-else-if="auftragGegeben" class="gegeben" role="status"><AppIcon name="haken" :size="18" /> Der Auftrag steht jetzt unter «Aktuelles» und bei den Kindern auf der Startseite.</p>

      <ul class="legende" aria-label="Bedeutung der Farben">
        <li>{{ ansicht === 'ueben' ? 'Letzte Runde:' : 'Lernkontrolle:' }}</li>
        <li><span class="probe probe--gut" aria-hidden="true" />alles richtig</li>
        <li><span class="probe probe--mittel" aria-hidden="true" />mindestens die Hälfte</li>
        <li><span class="probe probe--hilfe" aria-hidden="true" />braucht Hilfe</li>
        <li v-if="ansicht === 'lernen'"><span class="probe probe--neutral" aria-hidden="true" />noch nicht gemacht</li>
      </ul>
    </template>

    <AppAufklapp v-if="!laedt && !fehler && ansicht === 'lernen' && mitLektionen.length" titel="Einzelne Stationen ansehen">
      <HubStationenUebersicht :kinder="kinder" :lernen="lernen" />
    </AppAufklapp>

    <AppModal v-model:offen="auftragOffen" titel="Neuer Auftrag" breite="breit">
      <HubBeitragFenster
        v-if="auftragOffen" :klasse="klasse" :eintrag="null"
        :entwurf="{ art: 'auftrag', text: '', empfaenger: alleAngewaehlt ? null : angewaehlteKinder.map((k) => k.id) }"
        @fertig="auftragFertig" @abbrechen="auftragOffen = false"
      />
    </AppModal>

    <Teleport to="body">
      <div v-if="tipp" class="tipp" role="tooltip" :style="{ left: `${tipp.x}px`, top: `${tipp.y}px` }">{{ tipp.text }}</div>
    </Teleport>
  </section>
</template>

<style scoped>
.fortschritt {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
}

.fortschritt p {
  margin: 0;
}

.wahl {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
}

.wahl__zeile {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  flex-wrap: wrap;
}

/* «Fach» wird nur vorgelesen: die Auswahl erklärt sich selbst */
.wahl__fach {
  min-width: 10rem;
  margin-right: var(--abstand-2);
}

.wahl__fach :deep(.feld__label) {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.themen {
  padding: var(--abstand-4);
  border: var(--linie-duenn) solid var(--flaeche-rand);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-2);
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-1);
  padding: var(--abstand-1) var(--abstand-3);
  border: var(--linie-duenn) solid transparent;
  border-radius: var(--hub-knopf-radius);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
  color: var(--farbe-text);
  font: inherit;
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  cursor: pointer;
  transition: background var(--dauer-kurz), color var(--dauer-kurz), border-color var(--dauer-kurz);
}

.chip:hover {
  background: var(--hub-knopf-ruhig-hover);
}

.chip__haken {
  display: inline-grid;
  place-items: center;
  width: 0;
  overflow: hidden;
  transition: width var(--dauer-kurz);
}

.chip--an {
  border-color: var(--farbe-akzent);
  background: var(--farbe-menue-aktiv);
  color: var(--farbe-akzent);
}

.chip--an .chip__haken {
  width: 14px;
}

.chip:focus-visible,
.textknopf:focus-visible {
  outline: var(--linie-aktiv) solid var(--farbe-fokus);
  outline-offset: var(--linie-mittel);
}

.themen__alle {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-1);
  margin-left: var(--abstand-2);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.textknopf {
  padding: var(--abstand-1);
  border: 0;
  border-radius: var(--radius-klein);
  background: none;
  color: var(--farbe-text-leise);
  font: inherit;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

.textknopf:hover {
  color: var(--farbe-text);
}

.leise {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  max-width: 40rem;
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
  border-radius: var(--radius-flaeche);
  border: var(--linie-duenn) solid var(--flaeche-rand);
  background: var(--raster-kopf-flaeche);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
  padding: 0 var(--abstand-4) var(--abstand-4) 0;
}

.rahmen {
  scrollbar-width: thin;
  scrollbar-color: var(--raster-scroll-daumen) transparent;
}

.rahmen::-webkit-scrollbar {
  width: var(--raster-scroll-breite);
  height: var(--raster-scroll-breite);
}

.rahmen::-webkit-scrollbar-track {
  background: transparent;
}

.rahmen::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: var(--radius-rund);
  background: var(--raster-scroll-daumen) padding-box;
}

.rahmen::-webkit-scrollbar-thumb:hover {
  background: var(--raster-scroll-daumen-hover) padding-box;
}

.rahmen::-webkit-scrollbar-corner {
  background: transparent;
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
  z-index: 4;
  vertical-align: bottom;
  padding: 0 var(--abstand-3) var(--abstand-2) var(--abstand-4) !important;
  color: var(--farbe-text-leise);
  font-size: var(--raster-text-klein);
  font-weight: var(--gewicht-halbfett);
}

.name {
  z-index: 2;
  min-width: var(--raster-name-breite);
  max-width: var(--raster-name-breite);
  padding-left: var(--abstand-2) !important;
}

.ecke__wahl, .name__zeile { display: flex; align-items: center; gap: var(--abstand-2); }
.ecke__wahl { margin-left: calc(var(--abstand-1) * -1); cursor: pointer; }
.ecke input, .name input { flex: none; width: var(--abstand-4); height: var(--abstand-4); margin: 0; accent-color: var(--farbe-akzent); cursor: pointer; }
.leiste {
  position: sticky;
  bottom: var(--abstand-4);
  z-index: 5;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-3);
  justify-self: center;
  max-width: 100%;
  box-sizing: border-box;
  margin-inline: auto;
  padding: var(--abstand-3) var(--abstand-4);
  border-radius: var(--radius-flaeche);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--schatten-leiste);
}
.leiste p { display: grid; min-width: 0; margin: 0 var(--abstand-3) 0 0; }
.leiste__namen { max-width: 26rem; overflow: hidden; font-size: var(--text-klein); text-overflow: ellipsis; white-space: nowrap; }
.gegeben { position: sticky; bottom: var(--abstand-4); z-index: 5; display: flex; align-items: center; gap: var(--abstand-2); margin: 0 auto; padding: var(--abstand-3) var(--abstand-4); border-radius: var(--radius-flaeche); background: var(--hub-knopf-ruhig); box-shadow: var(--schatten-leiste); color: var(--farbe-akzent); font-weight: var(--gewicht-halbfett); }

.name__knopf {
  flex: 1;
  min-width: 0;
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

.anfang {
  padding-left: var(--raster-gruppen-abstand) !important;
}

.kopf {
  padding-block: var(--abstand-3) !important;
  vertical-align: bottom;
}

.kopf__text {
  display: block;
  width: var(--raster-kopf-breite);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  line-height: 1.25;
  text-align: center;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.kopf__text:only-child {
  margin-inline: auto;
}

.kopf__knopf {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: var(--abstand-1);
  padding: var(--abstand-1);
  border: 0;
  border-radius: var(--radius-klein);
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.kopf__knopf:hover {
  background: var(--farbe-zeile-hover);
}

.kopf__knopf:focus-visible {
  outline: var(--linie-aktiv) solid var(--farbe-fokus);
}

.kopf__pfeil {
  color: var(--farbe-text-leise);
  transform: rotate(90deg);
}

.kopf__pfeil--offen {
  transform: rotate(-90deg);
}

.wahl__rechts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2);
  margin-left: auto;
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

.zelle--mittel,
.probe--mittel {
  background: var(--raster-mittel);
  color: var(--raster-mittel-text);
  box-shadow: var(--flaeche-glanz);
}

.zelle--hilfe,
.probe--hilfe {
  background: var(--raster-hilfe);
  color: var(--raster-hilfe-text);
  box-shadow: var(--flaeche-glanz);
}

.zelle--leer {
  background: var(--raster-leer);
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

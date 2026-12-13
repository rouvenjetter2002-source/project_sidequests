<script setup lang="ts">
/* Reiter «Aktuelles»: Beiträge (Sichtbar, Geplant, Archiv) links, rechts die Schülervorschau */
import { computed, ref, watch } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppModal from '../ui/AppModal.vue'
import AppMenue, { type MenuePunkt } from '../ui/AppMenue.vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import AppIcon from '../../icons/AppIcon.vue'
import AktuellesListe from '../schueler/AktuellesListe.vue'
import HubBeitragFenster from './HubBeitragFenster.vue'
import {
  BEITRAG_NAME,
  anzeigename,
  beitraegeSortieren,
  beitragStand,
  hubAktuellesAendern,
  hubAktuellesLoeschen,
  hubAntwortenLaden,
  hubBeitraegeLaden,
  hubSchuelerLaden,
  mitteilungDatumText,
  terminDatumText,
  themaMaxStufe,
  type AktuellesEintrag,
  type AktuellesFuerKind,
  type BeitragStand,
  type HubKlasse,
  type HubSchueler,
} from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()

const beitraege = ref<AktuellesEintrag[]>([])
const antworten = ref<{ eintragId: string; schuelerId: string; wahl: number | null }[]>([])
const schueler = ref<HubSchueler[]>([])
const laedt = ref(true)
const ladeFehler = ref('')
const fehler = ref('')
const filter = ref('sichtbar')
const gewaehltId = ref('')

async function laden() {
  const id = props.klasse.id
  ladeFehler.value = ''
  try {
    const [liste, s] = await Promise.all([hubBeitraegeLaden(id), hubSchuelerLaden(id)])
    const a = await hubAntwortenLaden(liste.map((b) => b.id))
    if (id !== props.klasse.id) return
    beitraege.value = liste
    schueler.value = s
    antworten.value = a
  } catch (e) {
    ladeFehler.value = e instanceof Error ? e.message : 'Aktuelles konnte nicht geladen werden.'
  } finally {
    laedt.value = false
  }
}
watch(
  () => props.klasse.id,
  () => {
    laedt.value = true
    gewaehltId.value = ''
    void laden()
  },
  { immediate: true },
)

const gezeigt = computed(() => beitraegeSortieren(beitraege.value.filter((b) => beitragStand(b) === filter.value), filter.value as BeitragStand))
const anzahl = (s: BeitragStand) => beitraege.value.filter((b) => beitragStand(b) === s).length
const FILTER = computed(() => [
  { id: 'sichtbar', label: `Sichtbar (${anzahl('sichtbar')})` },
  { id: 'geplant', label: `Geplant (${anzahl('geplant')})` },
  { id: 'archiv', label: `Archiv (${anzahl('archiv')})` },
])

const gewaehlt = computed(() => gezeigt.value.find((b) => b.id === gewaehltId.value) ?? gezeigt.value[0] ?? null)
const vorschau = computed<AktuellesFuerKind[]>(() => {
  const b = gewaehlt.value
  if (!b) return []
  return [{ ...b, klasse: props.klasse.name, gesehen: true, bestaetigt: false, wahl: null, themen: b.themen?.map((t) => ({ ...t, sterne: 0, max: themaMaxStufe(t.thema) })) ?? null }]
})

/* ---------- Antworten ---------- */
/** An wen der Beitrag geht */
const adressaten = (b: AktuellesEintrag) => schueler.value.filter((s) => !b.empfaenger || b.empfaenger.includes(s.id))
const antwortenVon = (b: AktuellesEintrag) => {
  const ids = new Set(adressaten(b).map((s) => s.id))
  return antworten.value.filter((a) => a.eintragId === b.id && ids.has(a.schuelerId))
}
function standText(b: AktuellesEintrag): string {
  if (b.art === 'umfrage') return `${antwortenVon(b).length} von ${adressaten(b).length} geantwortet`
  if (b.bestaetigen) return `${antwortenVon(b).length} von ${adressaten(b).length} bestätigt`
  return ''
}
const themenText = (n: number) => (n === 1 ? '1 Übung verknüpft' : `${n} Übungen verknüpft`)

const detail = ref<AktuellesEintrag | null>(null)
const detailOffen = computed({ get: () => detail.value !== null, set: (v) => { if (!v) detail.value = null } })
const fehlende = computed(() => {
  const b = detail.value
  if (!b) return []
  const da = new Set(antwortenVon(b).map((a) => a.schuelerId))
  return adressaten(b).filter((s) => !da.has(s.id))
})
const ergebnis = computed(() => {
  const b = detail.value
  if (!b?.optionen) return []
  const von = antwortenVon(b)
  return b.optionen.map((text, i) => ({ text, namen: schueler.value.filter((s) => von.some((a) => a.schuelerId === s.id && a.wahl === i)).map(anzeigename) }))
})

/* ---------- Schreiben, ändern, löschen ---------- */
const fensterOffen = ref(false)
const bearbeiten = ref<AktuellesEintrag | null>(null)
function oeffnen(b: AktuellesEintrag | null) {
  bearbeiten.value = b
  fensterOffen.value = true
}
async function gespeichert() {
  fensterOffen.value = false
  await laden()
}

function punkte(b: AktuellesEintrag): MenuePunkt[] {
  const archivieren: MenuePunkt[] = beitragStand(b) === 'archiv' ? [] : [{ id: 'archivieren', text: 'Ins Archiv', icon: 'uhr' }]
  return [
    { id: 'bearbeiten', text: 'Bearbeiten', icon: 'stift' },
    { id: 'anheften', text: b.angeheftet ? 'Nicht mehr anheften' : 'Oben anheften', icon: 'haken' },
    ...archivieren,
    { id: 'loeschen', text: 'Löschen', icon: 'papierkorb', gefahr: true },
  ]
}
const loeschBeitrag = ref<AktuellesEintrag | null>(null)
const loeschOffen = computed({ get: () => loeschBeitrag.value !== null, set: (v) => { if (!v) loeschBeitrag.value = null } })

async function ausfuehren(aktion: () => Promise<void>) {
  fehler.value = ''
  try {
    await aktion()
    await laden()
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  }
}
function menue(id: string, b: AktuellesEintrag) {
  if (id === 'bearbeiten') oeffnen(b)
  else if (id === 'loeschen') loeschBeitrag.value = b
  else if (id === 'anheften') void ausfuehren(() => hubAktuellesAendern(b.id, { ...b, angeheftet: !b.angeheftet }))
  else if (id === 'archivieren') {
    const g = new Date(Date.now() - 86_400_000)
    const gestern = `${g.getFullYear()}-${String(g.getMonth() + 1).padStart(2, '0')}-${String(g.getDate()).padStart(2, '0')}`
    /* «ab» in der Zukunft würde sonst nach «bis» liegen */
    const ab = b.sichtbarAb && b.sichtbarAb > gestern ? null : b.sichtbarAb
    void ausfuehren(() => hubAktuellesAendern(b.id, { ...b, sichtbarAb: ab, sichtbarBis: gestern }))
  }
}
function loeschen() {
  const b = loeschBeitrag.value
  loeschBeitrag.value = null
  if (b) void ausfuehren(() => hubAktuellesLoeschen(b.id))
}
</script>

<template>
  <section class="aktuelles">
    <p v-if="ladeFehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ ladeFehler }}
    </p>
    <p v-else-if="laedt" class="leise">Aktuelles wird geladen …</p>

    <template v-else>
      <div class="links">
        <div class="kopf">
          <h2>Beiträge</h2>
          <AppButton text="Neuer Beitrag" icon="plus" @click="oeffnen(null)" />
        </div>
        <AppPillGroup v-model="filter" :optionen="FILTER" label="Welche Beiträge zeigen" />
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <p v-if="!gezeigt.length" class="leise">
          {{ filter === 'sichtbar' ? 'Gerade ist nichts sichtbar.' : filter === 'geplant' ? 'Nichts geplant.' : 'Das Archiv ist leer.' }}
        </p>
        <ul v-else class="liste">
          <li v-for="b in gezeigt" :key="b.id" class="karte" :class="{ 'karte--an': gewaehlt?.id === b.id }">
            <button type="button" class="karte__inhalt" :aria-pressed="gewaehlt?.id === b.id" @click="gewaehltId = b.id">
              <span class="leise klein">
                {{ BEITRAG_NAME[b.art] }} · {{ b.datum ? terminDatumText(b.datum) : mitteilungDatumText(b.erstelltAm) }}
                <template v-if="b.angeheftet"> · angeheftet</template>
                <template v-if="filter === 'geplant' && b.sichtbarAb"> · ab {{ terminDatumText(b.sichtbarAb) }}</template>
                <template v-if="b.empfaenger"> · an {{ adressaten(b).length }} Schüler</template>
              </span>
              <span class="karte__text">{{ b.text }}</span>
              <span v-if="b.themen?.length" class="leise klein">{{ themenText(b.themen.length) }}</span>
            </button>
            <AppMenue :punkte="punkte(b)" :label="`Aktionen für «${b.text.slice(0, 40)}»`" @waehle="menue($event, b)" />
            <button v-if="standText(b)" type="button" class="karte__stand" @click="detail = b">{{ standText(b) }}</button>
          </li>
        </ul>
      </div>

      <aside class="rechts">
        <h2>Schülervorschau</h2>
        <div v-if="vorschau.length" data-thema="schueler" class="vorschau">
          <AktuellesListe :eintraege="vorschau" vorschau />
        </div>
        <p v-else class="leise">Wähle links einen Beitrag.</p>
      </aside>
    </template>

    <AppModal v-model:offen="fensterOffen" :titel="bearbeiten ? 'Beitrag bearbeiten' : 'Neuer Beitrag'" breite="breit">
      <HubBeitragFenster v-if="fensterOffen" :klasse="klasse" :eintrag="bearbeiten" @fertig="gespeichert" @abbrechen="fensterOffen = false" />
    </AppModal>

    <AppModal v-model:offen="detailOffen" :titel="detail?.art === 'umfrage' ? 'Ergebnis der Umfrage' : 'Wer hat noch nicht bestätigt?'">
      <template v-if="detail?.art === 'umfrage'">
        <ul class="ergebnis">
          <li v-for="(o, i) in ergebnis" :key="i">
            <strong>{{ o.text }}: {{ o.namen.length }}</strong>
            <span class="leise klein">{{ o.namen.join(', ') }}</span>
          </li>
        </ul>
        <p v-if="fehlende.length" class="leise">Noch keine Antwort: {{ fehlende.map(anzeigename).join(', ') }}</p>
      </template>
      <template v-else-if="detail">
        <p v-if="!fehlende.length">Alle haben bestätigt.</p>
        <ul v-else class="ergebnis">
          <li v-for="s in fehlende" :key="s.id">{{ anzeigename(s) }}</li>
        </ul>
      </template>
    </AppModal>

    <AppModal v-model:offen="loeschOffen" titel="Beitrag löschen?">
      <p>«{{ loeschBeitrag?.text.slice(0, 80) }}» wird gelöscht, auch die Antworten dazu.</p>
      <div class="knoepfe">
        <AppButton text="Abbrechen" variante="sekundaer" @click="loeschOffen = false" />
        <AppButton text="Ja, löschen" variante="gefahr" @click="loeschen" />
      </div>
    </AppModal>
  </section>
</template>

<style scoped>
.aktuelles {
  display: grid;
  gap: var(--abstand-5);
}

@media (min-width: 900px) {
  .aktuelles {
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
    align-items: start;
  }
  .aktuelles > p {
    grid-column: 1 / -1;
  }
}

.links,
.rechts {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
}

.kopf {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-3);
}

h2,
p {
  margin: 0;
}

h2 {
  font-size: var(--text-gross);
}

.liste,
.ergebnis {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.ergebnis li {
  display: flex;
  flex-direction: column;
}

.karte {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
  gap: 0 var(--abstand-2);
  padding: var(--abstand-3) var(--abstand-4);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-gross);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}

.karte--an {
  border-color: var(--farbe-akzent);
}

.karte__inhalt,
.karte__stand {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.karte__inhalt {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-1);
  min-width: 0;
}

.karte__text {
  white-space: pre-line;
  overflow-wrap: anywhere;
  font-weight: var(--gewicht-halbfett);
}

.karte__stand {
  justify-self: start;
  margin-top: var(--abstand-2);
  color: var(--farbe-akzent);
  font-size: var(--text-klein);
  text-decoration: underline;
}

button:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.vorschau {
  padding: var(--abstand-3);
  border-radius: var(--radius-gross);
  background: var(--farbe-seite);
}

.leise {
  color: var(--farbe-text-leise);
}

.klein {
  font-size: var(--text-klein);
}

.meldung {
  display: flex;
  gap: var(--abstand-2);
  color: var(--farbe-fehler);
}

.knoepfe {
  display: flex;
  justify-content: flex-end;
  gap: var(--abstand-2);
  margin-top: var(--abstand-4);
}
</style>

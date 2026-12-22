<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppModal from '../ui/AppModal.vue'
import AppMenue, { type MenuePunkt } from '../ui/AppMenue.vue'
import AppIcon from '../../icons/AppIcon.vue'
import AktuellesListe from '../schueler/AktuellesListe.vue'
import HubBeitragFenster from './HubBeitragFenster.vue'
import {
  anzeigename,
  beitraegeSortieren,
  beitragStand,
  hubAktuellesAendern,
  hubAktuellesLoeschen,
  hubAntwortenLaden,
  hubBeitraegeLaden,
  hubSchuelerLaden,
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
const filter = ref<BeitragStand>('sichtbar')
const nachId = computed(() => new Map(beitraege.value.map((b) => [b.id, b])))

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
    if (id === props.klasse.id) ladeFehler.value = e instanceof Error ? e.message : 'Aktuelles konnte nicht geladen werden.'
  } finally {
    if (id === props.klasse.id) laedt.value = false
  }
}
const gezeigt = computed(() => beitraegeSortieren(beitraege.value.filter((b) => beitragStand(b) === filter.value), filter.value))
const weitereAnsichten = computed<MenuePunkt[]>(() => [
  { id: 'geplant', text: `Geplante Beiträge (${beitraege.value.filter((b) => beitragStand(b) === 'geplant').length})`, icon: 'uhr' },
  { id: 'archiv', text: `Archiv (${beitraege.value.filter((b) => beitragStand(b) === 'archiv').length})` },
])

const ansicht = computed<AktuellesFuerKind[]>(() => gezeigt.value.map((b) => ({
  ...b,
  klasse: props.klasse.name,
  gesehen: true,
  bestaetigt: false,
  wahl: null,
  themen: b.themen?.map((t) => ({ ...t, sterne: 0, max: themaMaxStufe(t.thema) })) ?? null,
})))

function ansichtWechseln(id: string) {
  if (id === 'sichtbar' || id === 'geplant' || id === 'archiv') filter.value = id
}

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
const neuOffen = ref(false)
const schreibbereich = ref<HTMLElement | null>(null)
const bearbeiten = ref<AktuellesEintrag | null>(null)
const bearbeitungsfeld = ref<HTMLElement | null>(null)
async function neuerBeitrag() {
  neuOffen.value = true
  await nextTick()
  schreibbereich.value?.querySelector('textarea')?.focus()
}
async function beitragBearbeiten(id: string) {
  const b = nachId.value.get(id)
  if (!b || bearbeiten.value) return
  bearbeiten.value = b
  await nextTick()
  bearbeitungsfeld.value?.querySelector('textarea')?.focus()
}
async function gespeichert(neu: boolean) {
  if (neu) neuOffen.value = false
  else bearbeiten.value = null
  await laden()
}

function punkte(beitragId: string): MenuePunkt[] {
  const b = nachId.value.get(beitragId)
  if (!b) return []
  const archivieren: MenuePunkt[] = beitragStand(b) === 'archiv' ? [] : [{ id: 'archivieren', text: 'Ins Archiv', icon: 'uhr' }]
  const stand = standText(b)
  const rueckmeldungen: MenuePunkt[] = b.art === 'umfrage' && stand ? [{ id: 'antworten', text: stand }] : []
  return [
    { id: 'anheften', text: b.angeheftet ? 'Nicht mehr anheften' : 'Oben anheften', icon: 'haken' },
    ...rueckmeldungen,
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
function menue(id: string, beitragId: string) {
  const b = nachId.value.get(beitragId)
  if (!b) return
  if (id === 'antworten') detail.value = b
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

watch(
  () => props.klasse.id,
  () => {
    laedt.value = true
    filter.value = 'sichtbar'
    neuOffen.value = false
    bearbeiten.value = null
    void laden()
  },
  { immediate: true },
)
</script>

<template>
  <section class="aktuelles" aria-label="Aktuelles">
    <p v-if="ladeFehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ ladeFehler }}
    </p>
    <p v-else-if="laedt" class="leise">Aktuelles wird geladen …</p>

    <template v-else>
      <div v-if="filter !== 'sichtbar'" class="zeile">
        <h2>{{ filter === 'geplant' ? 'Geplante Beiträge' : 'Archiv' }}</h2>
        <AppButton text="Zurück zu Aktuelles" variante="sekundaer" :gesperrt="!!bearbeiten" @click="ansichtWechseln('sichtbar')" />
      </div>

      <p v-if="fehler" class="meldung" role="alert">
        <AppIcon name="warnung" :size="18" />
        {{ fehler }}
      </p>

      <div v-if="ansicht.length" data-thema="schueler">
        <AktuellesListe :eintraege="ansicht" :bearbeitet-id="bearbeiten?.id" vorschau>
          <template #aktionen="{ eintrag }">
            <div v-if="bearbeiten?.id !== eintrag.id" class="aktionen">
              <AppButton text="Bearbeiten" icon="stift" variante="sekundaer" groesse="klein" :gesperrt="!!bearbeiten" @click="beitragBearbeiten(eintrag.id)" />
              <AppMenue :punkte="punkte(eintrag.id)" :label="`Aktionen für «${eintrag.text.slice(0, 40)}»`" @waehle="menue($event, eintrag.id)" />
            </div>
          </template>
          <template #bearbeiten>
            <div v-if="bearbeiten" ref="bearbeitungsfeld" class="bearbeiten" aria-label="Beitrag bearbeiten">
              <HubBeitragFenster :key="bearbeiten.id" :klasse="klasse" :eintrag="bearbeiten" kompakt @fertig="gespeichert(false)" @abbrechen="bearbeiten = null" />
            </div>
          </template>
          <template #bestaetigung="{ eintrag }">
            <AppButton
              v-if="nachId.get(eintrag.id)"
              :text="standText(nachId.get(eintrag.id)!)" icon="haken" variante="sekundaer" groesse="klein"
              @click="menue('antworten', eintrag.id)"
            />
          </template>
        </AktuellesListe>
      </div>
      <p v-else class="leise">
        {{ filter === 'sichtbar' ? 'Noch keine Beiträge für die Klasse.' : filter === 'geplant' ? 'Keine Beiträge geplant.' : 'Das Archiv ist leer.' }}
      </p>

      <div v-if="filter === 'sichtbar' && !neuOffen && !bearbeiten" class="zeile">
        <AppButton text="Neuer Beitrag" icon="plus" @click="neuerBeitrag" />
        <AppMenue class="weitere-beitraege" :punkte="weitereAnsichten" label="Geplante Beiträge und Archiv" @waehle="ansichtWechseln" />
      </div>

      <section v-if="neuOffen && filter === 'sichtbar'" ref="schreibbereich" class="schreibbereich" aria-label="Neuer Beitrag">
        <h2>Neuer Beitrag</h2>
        <HubBeitragFenster :klasse="klasse" :eintrag="null" kompakt @fertig="gespeichert(true)" @abbrechen="neuOffen = false" />
      </section>
    </template>

    <AppModal eingebettet v-model:offen="detailOffen" :titel="detail?.art === 'umfrage' ? 'Ergebnis der Umfrage' : 'Wer hat noch nicht bestätigt?'">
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

    <AppModal eingebettet v-model:offen="loeschOffen" titel="Beitrag löschen?">
      <p>«{{ loeschBeitrag?.text.slice(0, 80) }}» wird gelöscht, auch die Antworten dazu.</p>
      <div class="knoepfe">
        <AppButton text="Abbrechen" variante="sekundaer" @click="loeschOffen = false" />
        <AppButton text="Ja, löschen" variante="gefahr" @click="loeschen" />
      </div>
    </AppModal>
  </section>
</template>

<style scoped>
.aktuelles { display: grid; gap: var(--abstand-4); min-width: 0; }

.zeile {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-3);
}

.weitere-beitraege { margin-inline-start: auto; }
.aktionen { display: flex; align-items: center; flex-shrink: 0; gap: var(--abstand-1); }
.bearbeiten { width: 100%; }

.schreibbereich {
  display: grid;
  gap: var(--abstand-3);
  padding: var(--abstand-4);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
}

h2, p { margin: 0; }
h2 { font-size: var(--text-gross); }
.leise { color: var(--farbe-text-leise); }

.ergebnis {
  display: grid;
  gap: var(--abstand-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.ergebnis li { display: grid; }

.meldung, .knoepfe {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-2);
}

.meldung { color: var(--farbe-fehler); }
.knoepfe { justify-content: flex-end; }
</style>

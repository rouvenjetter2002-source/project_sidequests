<script setup lang="ts">
/* Neuen Beitrag schreiben oder einen ändern, mit Schülervorschau */
import { computed, onMounted, ref } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import AppSelect from '../ui/AppSelect.vue'
import AppToggle from '../ui/AppToggle.vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import AktuellesListe from '../schueler/AktuellesListe.vue'
import AuftragKarte from '../schueler/AuftragKarte.vue'
import HubAuftragFelder from './HubAuftragFelder.vue'
import {
  AKTUELLES_TEXT_MAX,
  GRUNDKURSE,
  PRUEFUNG_THEMEN_MAX,
  UMFRAGE_OPTIONEN_MAX,
  anzeigename,
  beitragFehler,
  hubAktuellesAendern,
  hubAktuellesErstellen,
  hubKlassenLaden,
  hubKurseLaden,
  hubMaterialWer,
  materialKlassenFehler,
  hubPruefungsThemenLaden,
  hubPassendLaden,
  hubSchuelerLaden,
  sterneVonThema,
  type KlassenSterne,
  optionenBereinigen,
  themaMaxStufe,
  type AktuellesArt,
  type AktuellesEingabe,
  type AktuellesEintrag,
  type AktuellesFuerKind,
  type Auftrag,
  type HubKlasse,
  type HubKurs,
  type HubSchueler,
  type PruefungsThema,
  hubAusgeblendetIn,
  themaKlassenFehler,
} from '../../api'
import type { KursFarbe } from '../../api/types'

const props = defineProps<{
  klasse: HubKlasse
  eintrag: AktuellesEintrag | null
  /** Vorausgefüllter neuer Beitrag, z. B. «Übung zuweisen» auf der Seite eines Schülers */
  entwurf?: AktuellesEingabe
  kompakt?: boolean
}>()
const emit = defineEmits<{ fertig: []; abbrechen: [] }>()

const e = props.eintrag
const start = e ?? props.entwurf
const art = ref<string>(start?.art ?? 'auftrag')
const ARTEN: { id: AktuellesArt; label: string }[] = [
  { id: 'auftrag', label: 'Auftrag' },
  { id: 'mitteilung', label: 'Mitteilung' },
  { id: 'pruefung', label: 'Prüfung' },
  { id: 'umfrage', label: 'Umfrage' },
  { id: 'termin', label: 'Termin' },
]
const text = ref(start?.text ?? '')
const datum = ref(e?.datum ?? '')
const bisherigesFach = e?.fachName && e.fachFarbe ? { name: e.fachName, farbe: e.fachFarbe } : null
const fachWahl = ref(bisherigesFach ? 'bisher' : '')
const sichtbarAb = ref(e?.sichtbarAb ?? '')
const sichtbarBis = ref(e?.sichtbarBis ?? '')
const angeheftet = ref(e?.angeheftet ?? false)
const bestaetigen = ref(e?.bestaetigen ?? false)
const optionen = ref<string[]>(e?.optionen ? [...e.optionen] : ['', ''])
const gewaehlt = ref<PruefungsThema[]>(start?.themen ? [...start.themen] : [])
const einzelne = ref(!!start?.empfaenger)
const empfaenger = ref<string[]>(start?.empfaenger ? [...start.empfaenger] : [])
const weitereKlassen = ref<string[]>([])
const auftrag = ref<Auftrag | null>(start?.auftrag ?? null)

const kurse = ref<HubKurs[]>([])
const themen = ref<(PruefungsThema & { kurs: string })[] | null>(null)
const sterne = ref<KlassenSterne | null>(null)
const themaSuche = ref('')
const gefundeneThemen = computed(() => {
  const suche = themaSuche.value.trim().toLowerCase()
  return themen.value?.filter((t) => `${t.name} ${t.kurs}`.toLowerCase().includes(suche)) ?? []
})
const schueler = ref<HubSchueler[]>([])
const andereKlassen = ref<HubKlasse[]>([])
const laeuft = ref(false)
const fehler = ref('')

const fachOptionen = computed(() => [
  ...GRUNDKURSE.map((g) => ({ wert: `g:${g.id}`, label: g.name })),
  ...kurse.value.map((k) => ({ wert: `k:${k.id}`, label: k.name })),
  ...(fachWahl.value === 'bisher' && bisherigesFach ? [{ wert: 'bisher', label: bisherigesFach.name }] : []),
])
function fachVon(wert: string): { name: string; farbe: KursFarbe } | null {
  if (wert === 'bisher') return bisherigesFach
  if (wert.startsWith('g:')) {
    const g = GRUNDKURSE.find((x) => x.id === wert.slice(2))
    return g ? { name: g.name, farbe: g.farbe } : null
  }
  const k = kurse.value.find((x) => x.id === wert.slice(2))
  return k ? { name: k.name, farbe: k.farbe } : null
}

onMounted(async () => {
  const [k, t, s, kl, p] = await Promise.all([
    hubKurseLaden().catch(() => [] as HubKurs[]),
    hubPruefungsThemenLaden(props.klasse.id).catch(() => []),
    hubSchuelerLaden(props.klasse.id).catch(() => [] as HubSchueler[]),
    hubKlassenLaden().catch(() => [] as HubKlasse[]),
    hubPassendLaden(props.klasse.id).catch(() => null),
  ])
  kurse.value = k
  themen.value = t
  sterne.value = p?.sterne ?? null
  schueler.value = s
  andereKlassen.value = kl.filter((x) => x.id !== props.klasse.id)
  if (fachWahl.value === 'bisher') {
    fachWahl.value = fachOptionen.value.find((o) => o.label === bisherigesFach?.name)?.wert ?? 'bisher'
  }
})

const hatDatum = computed(() => art.value === 'pruefung' || art.value === 'termin' || art.value === 'auftrag')
const TEXT_LABEL: Record<AktuellesArt, string> = { auftrag: '', mitteilung: 'Mitteilung', pruefung: 'Titel der Prüfung', umfrage: 'Frage', termin: 'Titel' }
const textLabel = computed(() => TEXT_LABEL[art.value as AktuellesArt])

const themaDa = (t: PruefungsThema) => gewaehlt.value.some((x) => x.thema === t.thema)
function themaUmschalten(t: PruefungsThema) {
  if (themaDa(t)) gewaehlt.value = gewaehlt.value.filter((x) => x.thema !== t.thema)
  else if (gewaehlt.value.length < PRUEFUNG_THEMEN_MAX) gewaehlt.value = [...gewaehlt.value, { fach: t.fach, thema: t.thema, name: t.name }]
}

const eingabe = computed<AktuellesEingabe>(() => {
  const fach = fachVon(fachWahl.value)
  return {
    art: art.value as AktuellesArt,
    text: text.value,
    datum: datum.value,
    fachName: fach?.name ?? null,
    fachFarbe: fach?.farbe ?? null,
    sichtbarAb: sichtbarAb.value || null,
    sichtbarBis: sichtbarBis.value || null,
    angeheftet: angeheftet.value,
    bestaetigen: bestaetigen.value,
    empfaenger: einzelne.value && !weitereKlassen.value.length ? empfaenger.value : null,
    themen: gewaehlt.value,
    optionen: optionen.value,
    auftrag: auftrag.value,
  }
})

/** Bis zu welchem Level man für die Prüfung kommen soll */
const zielOptionen = (t: PruefungsThema) => Array.from({ length: Math.max(t.bis ?? 1, Math.min(themaMaxStufe(t.thema), sterne.value ? sterneVonThema(sterne.value, t.thema) : 7)) }, (_, i) => ({ wert: String(i + 1), label: `bis Level ${i + 1}` }))
function zielSetzen(t: PruefungsThema, wert: string) {
  gewaehlt.value = gewaehlt.value.map((x) => (x.thema === t.thema ? { fach: x.fach, thema: x.thema, name: x.name, ...(wert ? { bis: Number(wert) } : {}) } : x))
}
/* Übungen zu einer Mitteilung gibt es nur noch bei alten Beiträgen: Neu ist das ein Auftrag */
const mitThemen = computed(() => art.value === 'pruefung' || (art.value === 'mitteilung' && !!start?.themen?.length))

/** So sieht es der Schüler (noch ohne eigenen Stand) */
const vorschau = computed<AktuellesFuerKind[]>(() => {
  const d = eingabe.value
  return [
    {
      id: 'vorschau', art: d.art, text: d.text.trim() || 'Dein Text', datum: hatDatum.value && d.datum ? d.datum : null,
      fachName: hatDatum.value ? (d.fachName ?? null) : null, fachFarbe: hatDatum.value ? (d.fachFarbe ?? null) : null,
      erstelltAm: e?.erstelltAm ?? new Date().toISOString(), klasse: props.klasse.name, gesehen: false, angeheftet: !!d.angeheftet,
      bestaetigen: (d.art === 'mitteilung' || d.art === 'pruefung') && !!d.bestaetigen, bestaetigt: false,
      optionen: d.art === 'umfrage' ? optionenBereinigen(optionen.value) : null, wahl: null,
      themen: d.art === 'pruefung' || d.art === 'mitteilung' ? gewaehlt.value.map((t) => ({ ...t, sterne: 0, max: themaMaxStufe(t.thema) })) : null,
    },
  ]
})

async function speichern() {
  if (laeuft.value) return
  fehler.value = beitragFehler(eingabe.value) ?? ''
  if (fehler.value) return
  laeuft.value = true
  try {
    const a = eingabe.value.auftrag
    if (!e && a?.bereich === 'lernen' && a.material && eingabe.value.art === 'auftrag') {
      const gewaehlteKlassen = [props.klasse, ...andereKlassen.value.filter((k) => weitereKlassen.value.includes(k.id))]
      fehler.value = materialKlassenFehler(gewaehlteKlassen, await hubMaterialWer(a.material)) ?? ''
      if (fehler.value) return
    }
    if (!e && a?.thema && !('material' in a && a.material) && eingabe.value.art === 'auftrag') {
      const gewaehlteKlassen = [props.klasse, ...andereKlassen.value.filter((k) => weitereKlassen.value.includes(k.id))]
      fehler.value = themaKlassenFehler(gewaehlteKlassen, await hubAusgeblendetIn(a.bereich, a.thema), a.bereich) ?? ''
      if (fehler.value) return
    }
    if (e) await hubAktuellesAendern(e.id, eingabe.value)
    else await hubAktuellesErstellen([props.klasse.id, ...weitereKlassen.value], eingabe.value)
    emit('fertig')
  } catch (x) {
    fehler.value = x instanceof Error ? x.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}
</script>

<template>
  <div class="beitrag" :class="{ 'beitrag--kompakt': kompakt }">
    <form class="formular" novalidate @submit.prevent="speichern">
      <AppPillGroup v-if="!eintrag && entwurf?.art !== 'auftrag'" v-model="art" :optionen="ARTEN" label="Art des Beitrags" />
      <HubAuftragFelder v-if="art === 'auftrag'" v-model="auftrag" :klasse-id="klasse.id" :themen="themen" :sterne="sterne" />
      <AppInput v-else v-model="text" :label="textLabel"
        :platzhalter="art === 'mitteilung' ? 'Zum Beispiel «Bringt morgen den Zirkel mit.»' : undefined"
        :zeilen="art === 'mitteilung' && !eintrag ? 4 : 2" :hinweis="`${[...text].length} von ${AKTUELLES_TEXT_MAX} Zeichen`" />

      <div v-if="hatDatum" class="zweier">
        <AppInput v-model="datum" typ="date" :label="art === 'auftrag' ? 'Bis wann?' : 'Datum'" pflicht />
        <AppSelect v-if="art !== 'auftrag'" v-model="fachWahl" label="Fach" platzhalter="Ohne Fach" :optionen="fachOptionen" />
      </div>

      <component :is="kompakt ? 'details' : 'div'" v-if="mitThemen" class="gruppe">
        <summary v-if="kompakt">Das kann man dazu üben <span v-if="gewaehlt.length">({{ gewaehlt.length }})</span></summary>
        <fieldset>
          <legend v-if="!kompakt">Das kann man dazu üben</legend>
          <p v-if="themen === null" class="leise">Themen werden geladen …</p>
          <p v-else-if="!themen.length" class="leise">Für diese Klasse ist noch kein Kurs mit Themen eingeschaltet.</p>
          <template v-else>
            <AppInput v-if="kompakt" v-model="themaSuche" typ="search" label="Thema oder Kurs suchen" />
            <p v-if="!gefundeneThemen.length" class="leise">Keine passenden Themen gefunden.</p>
            <div v-else class="wahl wahl--liste">
              <label v-for="t in gefundeneThemen" :key="`${t.fach}-${t.thema}`">
                <input type="checkbox" :checked="themaDa(t)" @change="themaUmschalten(t)" />
                <span>{{ t.name }} <small class="leise">{{ t.kurs }}</small></span>
              </label>
            </div>
            <template v-if="art === 'pruefung' && gewaehlt.length">
              <p class="leise">Was sollen die Kinder bis zur Prüfung schaffen? Dann siehst du, wer schon bereit ist.</p>
              <div class="zweier">
                <AppSelect v-for="t in gewaehlt" :key="t.thema" :label="t.name" platzhalter="Kein Ziel, nur üben" :optionen="zielOptionen(t)" :model-value="t.bis ? String(t.bis) : ''" @update:model-value="zielSetzen(t, $event)" />
              </div>
            </template>
          </template>
        </fieldset>
      </component>

      <fieldset v-if="art === 'umfrage'">
        <legend>Antworten zur Auswahl</legend>
        <AppInput v-for="(_, i) in optionen" :key="i" v-model="optionen[i]!" :label="`Antwort ${i + 1}`" autocomplete="off" />
        <AppButton v-if="optionen.length < UMFRAGE_OPTIONEN_MAX" text="Antwort hinzufügen" icon="plus" variante="sekundaer" groesse="klein" @click="optionen.push('')" />
      </fieldset>

      <AppToggle v-if="kompakt && !eintrag && art !== 'auftrag'" v-model="angeheftet" label="Oben anheften" />

      <component :is="kompakt ? 'details' : 'div'" class="gruppe gruppe--optionen" :open="kompakt && art === 'auftrag' ? true : undefined">
        <summary v-if="kompakt">{{ art === 'auftrag' ? 'Für wen und ab wann?' : 'Weitere Optionen' }}</summary>
        <fieldset>
          <legend>Für wen?</legend>
          <AppToggle v-if="!weitereKlassen.length" v-model="einzelne" label="Nur einzelne Schüler" />
          <div v-if="einzelne && !weitereKlassen.length" class="wahl">
            <label v-for="s in schueler" :key="s.id">
              <input v-model="empfaenger" type="checkbox" :value="s.id" />
              <span>{{ anzeigename(s) }}</span>
            </label>
          </div>
          <div v-if="!eintrag && !einzelne && andereKlassen.length" class="wahl">
            <span class="leise">Auch für:</span>
            <label v-for="k in andereKlassen" :key="k.id">
              <input v-model="weitereKlassen" type="checkbox" :value="k.id" />
              <span>{{ k.name }}</span>
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend>Wann und wie?</legend>
          <div class="zweier">
            <AppInput v-model="sichtbarAb" typ="date" label="Sichtbar ab (leer: sofort)" />
            <AppInput v-model="sichtbarBis" typ="date" :label="art === 'auftrag' ? 'Sichtbar bis (leer: bis du ihn beendest)' : hatDatum ? 'Sichtbar bis (leer: bis zum Datum)' : 'Sichtbar bis (leer: ohne Ende)'" />
          </div>
          <AppToggle v-if="(!kompakt || eintrag) && art !== 'auftrag'" v-model="angeheftet" label="Oben anheften" />
          <AppToggle v-if="art === 'mitteilung' || art === 'pruefung'" v-model="bestaetigen" label="Lesebestätigung verlangen" />
        </fieldset>
      </component>

      <p v-if="fehler" class="meldung" role="alert">{{ fehler }}</p>
      <div class="knoepfe">
        <AppButton text="Abbrechen" variante="sekundaer" :gesperrt="laeuft" @click="emit('abbrechen')" />
        <AppButton :text="laeuft ? 'Einen Moment …' : eintrag ? 'Änderung speichern' : art === 'auftrag' ? 'Auftrag geben' : 'Veröffentlichen'" typ="submit" :gesperrt="laeuft" />
      </div>
    </form>

    <aside v-if="!kompakt" class="vorschau">
      <h3>Schülervorschau</h3>
      <div data-thema="schueler" class="vorschau__flaeche">
        <AuftragKarte v-if="art === 'auftrag' && auftrag" :auftrag="auftrag" :datum="datum || null">
          <AppButton text="Los" gesperrt />
        </AuftragKarte>
        <p v-else-if="art === 'auftrag'" class="leise">Wähle links, was die Kinder machen sollen.</p>
        <AktuellesListe v-else :eintraege="vorschau" vorschau />
      </div>
    </aside>
  </div>
</template>

<style scoped>
.beitrag {
  display: grid;
  gap: var(--abstand-5);
}

@media (min-width: 800px) {
  .beitrag:not(.beitrag--kompakt) {
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
    align-items: start;
  }
  .vorschau {
    position: sticky;
    top: 0;
  }
}

.formular,
fieldset {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
}

.gruppe--optionen > fieldset + fieldset { margin-top: var(--abstand-3); }

summary {
  padding-block: var(--abstand-2);
  color: var(--farbe-akzent);
  font-weight: var(--gewicht-halbfett);
  cursor: pointer;
}

fieldset {
  margin: 0;
  padding: var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius);
}

legend {
  padding: 0 var(--abstand-2);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.zweier {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
  gap: var(--abstand-3);
}

.wahl {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2) var(--abstand-4);
  max-height: 30vh;
  overflow-y: auto;
}

.wahl--liste {
  flex-direction: column;
  flex-wrap: nowrap;
}

.wahl label {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
}

.wahl input {
  accent-color: var(--farbe-akzent);
}

h3,
p {
  margin: 0;
}

h3 {
  margin-bottom: var(--abstand-2);
  font-size: var(--text-normal);
}

.vorschau__flaeche {
  padding: var(--abstand-3);
  border-radius: var(--radius-gross);
  background: var(--farbe-seite);
}

.leise {
  color: var(--farbe-text-leise);
}

.meldung {
  color: var(--farbe-fehler);
}

.knoepfe {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--abstand-2);
}
</style>

<script setup lang="ts">
import { tausender } from '../../api/zahlAnzeige'
/* Verlauf eines Schülers: filtern, zusammengehörige Runden gebündelt, jede Runde mit ihren Aufgaben aufklappbar */
import { computed, onMounted, ref } from 'vue'
import { useAuffrischen } from '../../composables/auffrischen'
import AppModal from '../ui/AppModal.vue'
import AppSelect from '../ui/AppSelect.vue'
import AppToggle from '../ui/AppToggle.vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import AppButton from '../ui/AppButton.vue'
import HubAufgabeAnsehen from './HubAufgabeAnsehen.vue'
import HubRundenAufgaben from './HubRundenAufgaben.vue'
import {
  KIND_ZEITRAEUME,
  aktivitaetText,
  aufgabenZurRunde,
  dauerText,
  hubAktivitaetLaden,
  imZeitraum,
  rundenGruppieren,
  tagText,
  uhrzeit,
  type AktivitaetEintrag,
  type KindRundeVoll,
  type KindZeitraum,
  type ProtokollEintrag,
  type RundenGruppe,
} from '../../api'

const props = defineProps<{
  klasseId: string
  schuelerId: string
  runden: KindRundeVoll[]
  protokoll: ProtokollEintrag[]
  themaName: (thema: string) => string
  themen: Map<string, string>
}>()

const sonstiges = ref<AktivitaetEintrag[] | null>(null)
const fehler = ref('')
async function laden(leise = false) {
  try {
    const v = await hubAktivitaetLaden(props.klasseId, props.schuelerId, 500)
    /* Die Übungsrunden kommen aus «runden», Hinweis-Abzüge stehen unter «Coins» */
    sonstiges.value = v.filter((e) => e.art !== 'solo' && !(e.art === 'coins' && e.grund === 'hinweis'))
    fehler.value = ''
  } catch (e) {
    if (leise) return
    fehler.value = e instanceof Error ? e.message : 'Der Verlauf konnte nicht geladen werden.'
    sonstiges.value = []
  }
}
onMounted(() => laden())
useAuffrischen(() => laden(true))

const zeitraum = ref('alles')
const thema = ref('')
const stufe = ref('')
const art = ref('')
const mitCoins = ref(false)
const ARTEN = [
  { wert: '', label: 'Alles Geübte' },
  { wert: 'solo', label: 'Üben' },
  { wert: 'lektion', label: 'Lektionen' },
  { wert: 'duell', label: 'Duelle' },
]
const themenOptionen = computed(() => [{ wert: '', label: 'Alle Themen' }, ...[...new Set(props.runden.map((r) => r.thema))].map((t) => ({ wert: t, label: props.themaName(t) }))])
const stufenOptionen = computed(() => [{ wert: '', label: 'Alle Level' }, ...[...new Set(props.runden.flatMap((r) => (r.stufe ? [r.stufe] : [])))].sort((a, b) => a - b).map((s) => ({ wert: String(s), label: `Level ${s}` }))])

type Zeile = { zeit: string; schluessel: string } & ({ gruppe: RundenGruppe; eintrag: null } | { gruppe: null; eintrag: AktivitaetEintrag })

const zeilen = computed<Zeile[]>(() => {
  const drin = (zeit: string) => imZeitraum(zeit, zeitraum.value as KindZeitraum)
  const liste: Zeile[] = []
  if (art.value === '' || art.value === 'solo') {
    const passend = props.runden.filter((r) => drin(r.zeit) && (!thema.value || r.thema === thema.value) && (!stufe.value || String(r.stufe) === stufe.value))
    for (const g of rundenGruppieren(passend)) liste.push({ zeit: g.runden[0]!.zeit, schluessel: g.schluessel, gruppe: g, eintrag: null })
  }
  for (const [i, e] of (sonstiges.value ?? []).entries()) {
    const istCoins = e.art === 'coins'
    const passtArt = istCoins ? mitCoins.value : art.value === '' || (art.value === 'duell' ? e.art === 'duell' : art.value === 'lektion' && e.art !== 'duell')
    /* Level haben nur Übungsrunden, ein Thema auch nur sie */
    if (passtArt && drin(e.zeit) && !stufe.value && !thema.value) liste.push({ zeit: e.zeit, schluessel: `${i}|${e.zeit}`, gruppe: null, eintrag: e })
  }
  return liste.sort((a, b) => b.zeit.localeCompare(a.zeit))
})

const anzahl = ref(40)
const tage = computed(() => {
  const gruppen: { tag: string; zeilen: Zeile[] }[] = []
  for (const z of zeilen.value.slice(0, anzahl.value)) {
    const t = tagText(z.zeit)
    let g = gruppen[gruppen.length - 1]
    if (!g || g.tag !== t) gruppen.push((g = { tag: t, zeilen: [] }))
    g.zeilen.push(z)
  }
  return gruppen
})

const alleRunden = computed(() => props.runden.map((r) => ({ art: 'solo', thema: r.thema, zeit: r.zeit })))
const aufgabenDer = (r: KindRundeVoll) => aufgabenZurRunde(props.protokoll, { art: 'solo', thema: r.thema, lektion: null, zeit: r.zeit, sekunden: r.sekunden }, alleRunden.value)
const aufgabenVon = (e: AktivitaetEintrag) => aufgabenZurRunde(props.protokoll, e, [])
const titel = (g: RundenGruppe) => `${props.themaName(g.thema)}${g.stufe ? ` · Level ${g.stufe}` : ''}`

const offen = ref<ProtokollEintrag | null>(null)
const fensterOffen = computed({ get: () => offen.value !== null, set: (v) => { if (!v) offen.value = null } })
</script>

<template>
  <div class="verlauf">
    <AppPillGroup v-model="zeitraum" :optionen="KIND_ZEITRAEUME" label="Zeitraum" />
    <div class="filter">
      <AppSelect v-model="art" label="Art" :optionen="ARTEN" />
      <AppSelect v-model="thema" label="Thema" :optionen="themenOptionen" />
      <AppSelect v-model="stufe" label="Level" :optionen="stufenOptionen" />
      <AppToggle v-model="mitCoins" label="Coins und Shop zeigen" />
    </div>

    <p v-if="fehler" class="schlecht" role="alert">{{ fehler }}</p>
    <p v-if="sonstiges === null" class="leise">Wird geladen …</p>
    <p v-else-if="!zeilen.length" class="leise">Für diese Auswahl ist nichts da.</p>

    <section v-for="t in tage" :key="t.tag" class="karte">
      <h3>{{ t.tag }}</h3>
      <template v-for="z in t.zeilen" :key="z.schluessel">
        <details v-if="z.gruppe" class="eintrag">
          <summary>
            <span class="zeit">{{ uhrzeit(z.zeit) }}</span>
            <span class="text">{{ titel(z.gruppe) }}<template v-if="z.gruppe.runden.length > 1"> · {{ z.gruppe.runden.length }} Runden</template></span>
            <span v-if="z.gruppe.sterne" class="stern">★ {{ tausender(z.gruppe.sterne) }}</span>
            <span v-if="z.gruppe.sekunden" class="leise klein">{{ dauerText(z.gruppe.sekunden) }}</span>
            <strong>{{ z.gruppe.richtig }}/{{ z.gruppe.gesamt }}</strong>
          </summary>
          <div class="inhalt">
            <HubRundenAufgaben v-if="z.gruppe.runden.length === 1" :aufgaben="aufgabenDer(z.gruppe.runden[0]!)" @ansehen="offen = $event" />
            <details v-for="(r, i) in z.gruppe.runden.length > 1 ? z.gruppe.runden : []" :key="i" class="eintrag">
              <summary>
                <span class="zeit">{{ uhrzeit(r.zeit) }}</span>
                <span class="text">Runde {{ z.gruppe.runden.length - i }}</span>
                <span v-if="r.stern" class="stern">★</span>
                <span v-if="r.sekunden" class="leise klein">{{ dauerText(r.sekunden) }}</span>
                <strong>{{ r.richtig }}/{{ r.gesamt }}</strong>
              </summary>
              <div class="inhalt"><HubRundenAufgaben :aufgaben="aufgabenDer(r)" @ansehen="offen = $event" /></div>
            </details>
          </div>
        </details>

        <details v-else-if="z.eintrag && aufgabenVon(z.eintrag).length" class="eintrag">
          <summary>
            <span class="zeit">{{ uhrzeit(z.zeit) }}</span>
            <span class="text">{{ aktivitaetText(z.eintrag, themen).text }}</span>
            <strong>{{ aktivitaetText(z.eintrag, themen).wert }}</strong>
          </summary>
          <div class="inhalt"><HubRundenAufgaben :aufgaben="aufgabenVon(z.eintrag)" @ansehen="offen = $event" /></div>
        </details>

        <p v-else-if="z.eintrag" class="eintrag zeile">
          <span class="zeit">{{ uhrzeit(z.zeit) }}</span>
          <span class="text">{{ aktivitaetText(z.eintrag, themen).text }}</span>
          <strong>{{ aktivitaetText(z.eintrag, themen).wert }}</strong>
        </p>
      </template>
    </section>

    <AppButton v-if="zeilen.length > anzahl" text="Ältere zeigen" variante="sekundaer" @click="anzahl += 40" />

    <AppModal v-model:offen="fensterOffen" titel="So hat es der Schüler gesehen" breite="breit">
      <HubAufgabeAnsehen v-if="offen" :key="offen.id" :klasse-id="klasseId" :eintrag="offen" />
    </AppModal>
  </div>
</template>

<style scoped>
.verlauf {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
}

.filter {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--abstand-3);
}

.filter > * {
  min-width: 11rem;
}

p,
h3 {
  margin: 0;
}

h3 {
  margin-bottom: var(--abstand-2);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  text-transform: uppercase;
}

.karte {
  padding: var(--abstand-4) var(--abstand-5);
  border: var(--linie-duenn) solid var(--flaeche-rand);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}

.eintrag + .eintrag {
  border-top: var(--linie-duenn) solid var(--farbe-linie);
}

summary,
.zeile {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-3);
  padding: var(--abstand-2) 0;
}

summary {
  cursor: pointer;
}

summary::before,
.zeile::before {
  content: '›';
  width: 0.6em;
  color: var(--farbe-text-leise);
}

.zeile::before {
  visibility: hidden;
}

details[open] > summary::before {
  transform: rotate(90deg);
}

summary:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.zeit {
  width: var(--aktivitaet-zeit-breite);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-variant-numeric: tabular-nums;
}

.text {
  flex: 1;
  min-width: 10rem;
  overflow-wrap: anywhere;
}

strong {
  font-variant-numeric: tabular-nums;
}

.inhalt {
  padding: 0 0 var(--abstand-3) var(--abstand-5);
}

.stern {
  color: var(--farbe-muenze-dunkel);
}

.leise {
  color: var(--farbe-text-leise);
}

.klein {
  font-size: var(--text-klein);
}

.schlecht {
  color: var(--farbe-fehler);
}
</style>

<script setup lang="ts">
/* Reiter «Kurse» einer Klasse: welche Kurse und Themen sie sieht. Jedes Thema hat zwei Schalter: einen für «Lernen», einen für «Sidequests». */
import HubLaden from './HubLaden.vue'
import { computed, ref, watch } from 'vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import AppToggle from '../ui/AppToggle.vue'
import HubZweiSchalter from './HubZweiSchalter.vue'
import AppIcon from '../../icons/AppIcon.vue'
import {
  GRUNDKURSE, hubAusblendenSchalten, hubAusblendenViele, hubAusgeblendetKlasse, hubKlassenKurseLaden, hubKurseLaden, hubKursSchalten, hubThemenWahlLaden, spaltenKnopf,
  type HubKlasse, type HubKurs, type ThemaBereich, type ThemaWahl,
} from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()

const eigene = ref<HubKurs[]>([])
/** Eingeschaltete Kurse: Kennung des Grundkurses («mathe») oder des eigenen Kurses */
const an = ref(new Set<string>())
const aus = ref<Record<ThemaBereich, Set<string>>>({ lernen: new Set(), sidequests: new Set() })
const laedt = ref(true)
const fehler = ref('')
const speichert = ref(false)
const kurs = ref<string>('mathe')
const themen = ref<ThemaWahl[] | null>(null)

const kurse = computed(() => [...GRUNDKURSE.map((g) => ({ id: g.id as string, name: g.name as string })), ...eigene.value.map((k) => ({ id: k.id, name: k.name }))])
const optionen = computed(() => kurse.value.map((k) => ({ id: k.id, label: an.value.has(k.id) ? k.name : `${k.name} (aus)` })))
const gewaehlt = computed(() => kurse.value.find((k) => k.id === kurs.value) ?? kurse.value[0]!)

watch(
  () => props.klasse.id,
  async (id) => {
    laedt.value = true
    fehler.value = ''
    try {
      const [liste, schalter, weg] = await Promise.all([hubKurseLaden(), hubKlassenKurseLaden(id), hubAusgeblendetKlasse(id)])
      if (id !== props.klasse.id) return
      eigene.value = liste
      an.value = new Set([...schalter.grundkurse, ...schalter.kurse])
      aus.value = { lernen: weg.lernen, sidequests: weg.sidequests }
    } catch (e) {
      fehler.value = (e as Error).message
    } finally {
      laedt.value = false
    }
  },
  { immediate: true },
)
watch(
  kurs,
  async (id) => {
    themen.value = null
    try {
      const liste = await hubThemenWahlLaden(id)
      if (id === kurs.value) themen.value = liste
    } catch (e) {
      if (id === kurs.value) fehler.value = (e as Error).message
    }
  },
  { immediate: true },
)

/** Speichert und zeigt den neuen Stand erst, wenn er wirklich gespeichert ist */
async function speichern(tat: () => Promise<void>, danach: () => void) {
  if (speichert.value) return
  speichert.value = true
  fehler.value = ''
  try {
    await tat()
    danach()
  } catch (e) {
    fehler.value = (e as Error).message
  } finally {
    speichert.value = false
  }
}
const mit = (menge: Set<string>, ids: string[], drin: boolean) => {
  const neu = new Set(menge)
  for (const id of ids) if (drin) neu.add(id)
  else neu.delete(id)
  return neu
}
function kursSchalten(wert: boolean) {
  const id = gewaehlt.value.id
  const grund = GRUNDKURSE.find((g) => g.id === id)
  void speichern(() => hubKursSchalten(props.klasse.id, grund ? { grundkurs: grund.id } : { kursId: id }, wert), () => (an.value = mit(an.value, [id], wert)))
}
function themaSchalten(id: string, bereich: ThemaBereich, wert: boolean) {
  void speichern(() => hubAusblendenSchalten(props.klasse.id, bereich, id, !wert), () => (aus.value = { ...aus.value, [bereich]: mit(aus.value[bereich], [id], !wert) }))
}
const knopf = (bereich: ThemaBereich) => spaltenKnopf(themen.value ?? [], bereich, aus.value[bereich])
const knoepfe = computed(() => ({ lernen: knopf('lernen')?.text, sidequests: knopf('sidequests')?.text }))
function alleSchalten(bereich: ThemaBereich) {
  const k = knopf(bereich)
  if (k) void speichern(() => hubAusblendenViele(props.klasse.id, bereich, k.ids, k.ausblenden), () => (aus.value = { ...aus.value, [bereich]: mit(aus.value[bereich], k.ids, k.ausblenden) }))
}

const mitInhalt = computed(() => (themen.value ?? []).filter((t) => t.inhalt.lernen || t.inhalt.sidequests))
const leere = computed(() => (themen.value?.length ?? 0) - mitInhalt.value.length)
const zeilen = computed(() => mitInhalt.value.map((t) => ({
  id: t.id, name: t.name, zusatz: t.eigenes ? 'eigenes Thema' : undefined,
  lernen: t.inhalt.lernen ? !aus.value.lernen.has(t.id) : null,
  sidequests: t.inhalt.sidequests ? !aus.value.sidequests.has(t.id) : null,
})))
</script>

<template>
  <section class="kurse-reiter">
    <h2>Themen für {{ klasse.name }}</h2>
    <p class="leise">Schalte ein, was die Schüler sehen. «Lernen» und «Sidequests» sind unabhängig.</p>
    <p v-if="fehler" class="meldung" role="alert"><AppIcon name="warnung" :size="18" /> {{ fehler }}</p>
    <HubLaden v-if="laedt" text="Kurse werden geladen …" :anzahl="6" />
    <template v-else>
      <AppPillGroup v-model="kurs" :optionen="optionen" label="Kurs wählen" />
      <AppToggle :model-value="an.has(gewaehlt.id)" :label="`Die Klasse sieht den Kurs «${gewaehlt.name}»`" :gesperrt="speichert" @update:model-value="kursSchalten" />
      <p v-if="!an.has(gewaehlt.id)" class="leise">Der Kurs ist aus. Schalte ihn ein, um seine Themen zu wählen.</p>
      <p v-else-if="!themen" class="leise">Themen werden geladen …</p>
      <template v-else>
        <HubZweiSchalter v-if="zeilen.length" titel="Thema" :zeilen="zeilen" :knoepfe="knoepfe" :gesperrt="speichert" @schalten="themaSchalten" @alle="alleSchalten">
          <p v-if="leere" class="leise fuss">{{ leere === 1 ? '1 weiteres Thema hat' : `${leere} weitere Themen haben` }} noch keinen Inhalt.</p>
        </HubZweiSchalter>
        <p v-else class="leise">In diesem Kurs gibt es noch keine Themen mit Inhalt.</p>
      </template>
      <p class="leise">Eigene Themen und Material erstellst du unter <RouterLink to="/lehrperson/kurse">Kurse</RouterLink>. Ein neues Thema ist bei «Lernen» zuerst ausgeschaltet.</p>
    </template>
  </section>
</template>

<style scoped>
.kurse-reiter { display: flex; flex-direction: column; gap: var(--abstand-4); margin-top: var(--abstand-6); }
p, h2 { margin: 0; }
h2 { font-size: var(--text-titel); }
h2 + p { margin-top: calc(-1 * var(--abstand-3)); }
.leise { color: var(--farbe-text-leise); }
.fuss { padding: var(--abstand-3) var(--abstand-5); border-top: var(--linie-duenn) solid var(--farbe-linie); }
.meldung { display: flex; align-items: flex-start; gap: var(--abstand-2); color: var(--farbe-fehler); }
</style>

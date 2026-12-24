<script setup lang="ts">
/* Ein Schüler: «Übersicht» (Kennzahlen, Kurve, Themen, häufige Fehler), «Aufgaben», «Verlauf» und «Coins» */
import HubLaden from '../components/hub/HubLaden.vue'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuffrischen } from '../composables/auffrischen'
import AppTabs, { type Reiter } from '../components/ui/AppTabs.vue'
import AppModal from '../components/ui/AppModal.vue'
import AppButton from '../components/ui/AppButton.vue'
import HubAufgabenListe from '../components/hub/HubAufgabenListe.vue'
import HubKindUebersicht from '../components/hub/HubKindUebersicht.vue'
import HubKindVerlauf from '../components/hub/HubKindVerlauf.vue'
import HubKindCoins from '../components/hub/HubKindCoins.vue'
import HubBeitragFenster from '../components/hub/HubBeitragFenster.vue'
import AppIcon from '../icons/AppIcon.vue'
import { ansichtOeffnen } from '../composables/schuelerAnsicht'
import {
  anzeigename,
  api,
  anwesenheit,
  wannText,
  hubPraesenzLaden,
  hubKindRundenVoll,
  hubThemenStandLaden,
  hubThemenNamenLaden,
  hubKlassenLaden,
  hubCoinsLaden,
  hubEigeneGrundkursThemen,
  hubKurseLaden,
  hubSchuelerLaden,
  hubThemenLaden,
  hubZuletztAktivLaden,
  protokollLaden,
  GRUNDKURSE,
  type AktuellesEingabe,
  type HubKlasse,
  type HubSchueler,
  type KindRundeVoll,
  type Praesenz,
  type ProtokollEintrag,
  type ThemenStandZeile,
} from '../api'

const route = useRoute()
const router = useRouter()
const klasseId = computed(() => String(route.params.klasseId ?? ''))
const schuelerId = computed(() => String(route.params.schuelerId ?? ''))

const kinder = ref<HubSchueler[]>([])
const kind = computed(() => kinder.value.find((k) => k.id === schuelerId.value) ?? null)
const runden = ref<KindRundeVoll[]>([])
const stand = ref<ThemenStandZeile[]>([])
const protokoll = ref<ProtokollEintrag[]>([])
const coins = ref(0)
const zuletzt = ref<string | null>(null)
const kursNamen = ref(new Map<string, string>())
const themaNamen = ref(new Map<string, string>())
const laedt = ref(true)
const fehler = ref('')
const praesenz = ref<Praesenz | undefined>()
/* «Übung zuweisen»: muss vor dem Laden stehen, das sie beim Blättern zurücksetzt */
const zuweisen = ref<{ klasse: HubKlasse; entwurf: AktuellesEingabe } | null>(null)
const zugewiesen = ref('')

/* Reiter «Aufgaben»: was der Schüler nicht lösen konnte */
const nurAufgaben = computed(() => (route.query.art && route.query.thema ? { art: String(route.query.art), thema: String(route.query.thema) } : null))

/* Reiter: steht in der Adresse (?reiter=verlauf), damit ein Link direkt dorthin führen kann */
type KindReiter = 'uebersicht' | 'aufgaben' | 'verlauf' | 'coins'
const reiter = computed<KindReiter>(() => {
  const r = route.query.reiter
  return r === 'aufgaben' || r === 'verlauf' || r === 'coins' ? r : 'uebersicht'
})
const reiterListe: Reiter[] = [
  { id: 'uebersicht', label: 'Übersicht' },
  { id: 'aufgaben', label: 'Aufgaben' },
  { id: 'verlauf', label: 'Verlauf' },
  { id: 'coins', label: 'Coins' },
]
const reiterWaehlen = (id: string) => void router.replace({ query: { ...route.query, reiter: id === 'uebersicht' ? undefined : id } })

/** Namen zu den Kennungen (Grundkurse und eigene Kurse) */
async function namenLaden(faecher: string[]) {
  const kurse = new Map<string, string>(GRUNDKURSE.map((g) => [g.id as string, g.name]))
  const themen = await hubThemenNamenLaden(klasseId.value).catch(() => new Map<string, string>())
  const eigene = await hubKurseLaden()
  for (const k of eigene) kurse.set(k.id, k.name)
  /* Auch Kurse, die für die Klasse inzwischen ausgeschaltet sind */
  for (const fach of faecher) {
    const g = GRUNDKURSE.find((x) => x.id === fach)
    if (g) {
      for (const t of await api.getThemen(g.id)) themen.set(t.id, t.name)
      for (const t of await hubEigeneGrundkursThemen(g.id)) themen.set(t.id, t.name)
    } else if (eigene.some((k) => k.id === fach)) {
      for (const t of await hubThemenLaden(fach)) themen.set(t.id, t.name)
    }
  }
  return { kurse, themen }
}

watch(
  schuelerId,
  async (id) => {
    laedt.value = true
    fehler.value = ''
    zuweisen.value = null
    zugewiesen.value = ''
    try {
      const liste = await hubSchuelerLaden(klasseId.value)
      if (id !== schuelerId.value) return
      kinder.value = [...liste].sort((a, b) => anzeigename(a).localeCompare(anzeigename(b), 'de-CH'))
      if (!kind.value) return
      const [r, s, p, c, z, u] = await Promise.all([
        hubKindRundenVoll(id),
        hubThemenStandLaden([id]),
        protokollLaden([id]),
        hubCoinsLaden(),
        hubZuletztAktivLaden(),
        hubPraesenzLaden().catch(() => null),
      ])
      const namen = await namenLaden([...new Set([...r.map((x) => x.fach), ...p.map((x) => x.fach)])])
      /* Inzwischen weitergeblättert: diese Antwort gehört zum vorigen Schüler */
      if (id !== schuelerId.value) return
      runden.value = r
      stand.value = s
      protokoll.value = p
      coins.value = c.get(id) ?? 0
      zuletzt.value = z.get(id) ?? null
      praesenz.value = u?.get(id)
      kursNamen.value = namen.kurse
      themaNamen.value = namen.themen
    } catch (e) {
      if (id === schuelerId.value) fehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
    } finally {
      if (id === schuelerId.value) laedt.value = false
    }
  },
  { immediate: true },
)

/* Übt das Kind gerade, steht das Neue von selbst da. Der Reiter und die Filter bleiben, wie sie sind. */
useAuffrischen(async () => {
  const id = schuelerId.value
  if (laedt.value || !kind.value) return
  const [r, s, p, c, z, u] = await Promise.all([hubKindRundenVoll(id), hubThemenStandLaden([id]), protokollLaden([id]), hubCoinsLaden(), hubZuletztAktivLaden(), hubPraesenzLaden()])
  const neueThemen = r.some((x) => !themaNamen.value.has(x.thema)) ? await namenLaden([...new Set([...r.map((x) => x.fach), ...p.map((x) => x.fach)])]) : null
  if (id !== schuelerId.value) return
  runden.value = r
  stand.value = s
  protokoll.value = p
  coins.value = c.get(id) ?? 0
  zuletzt.value = z.get(id) ?? null
  praesenz.value = u.get(id)
  if (neueThemen) {
    kursNamen.value = neueThemen.kurse
    themaNamen.value = neueThemen.themen
  }
})

const kursName = (fach: string) => kursNamen.value.get(fach) ?? 'Gelöschter Kurs'
const themaName = (id: string) => themaNamen.value.get(id) ?? 'Gelöschtes Thema'
const online = computed(() => anwesenheit(praesenz.value) === 'online')

/* ---------- Zum nächsten Schüler ---------- */
const platz = computed(() => kinder.value.findIndex((k) => k.id === schuelerId.value))
function blaettern(schritt: number) {
  const n = kinder.value.length
  if (platz.value < 0 || n < 2) return
  const ziel = kinder.value[(platz.value + schritt + n) % n]!
  void router.replace({ path: `/lehrperson/klasse/${klasseId.value}/kind/${ziel.id}`, query: { reiter: route.query.reiter } })
}
function taste(e: KeyboardEvent) {
  if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
  /* In Feldern, Reitern, Auswahlen und offenen Fenstern haben die Pfeile ihre eigene Aufgabe */
  if ((e.target instanceof Element && e.target.closest('input, select, textarea, [role="tab"], [role="radio"], [role="menu"], [data-pfeiltasten]')) || document.querySelector('[role="dialog"]')) return
  e.preventDefault()
  blaettern(e.key === 'ArrowLeft' ? -1 : 1)
}
onMounted(() => window.addEventListener('keydown', taste))
onBeforeUnmount(() => window.removeEventListener('keydown', taste))

/* ---------- Übung über «Aktuelles» zuweisen ---------- */
const zuweisenOffen = computed({ get: () => zuweisen.value !== null, set: (v) => { if (!v) zuweisen.value = null } })
async function uebungZuweisen(ziel: { fach: string; thema: string; name: string }) {
  zugewiesen.value = ''
  const klasse = (await hubKlassenLaden().catch(() => [])).find((k) => k.id === klasseId.value)
  if (!klasse) {
    zugewiesen.value = 'Die Klasse konnte nicht geladen werden. Bitte versuche es nochmals.'
    return
  }
  zuweisen.value = {
    klasse,
    entwurf: { art: 'auftrag', text: '', auftrag: { bereich: 'sidequests', fach: ziel.fach, thema: ziel.thema, name: ziel.name, stufe: 1 }, empfaenger: [schuelerId.value] },
  }
}
function beitragFertig() {
  zuweisen.value = null
  zugewiesen.value = 'Der Auftrag steht jetzt unter «Aktuelles».'
}
</script>

<template>
  <section class="kind">
    <div class="leiste">
      <RouterLink :to="`/lehrperson/klasse/${klasseId}`" class="zurueck">
        <AppIcon name="winkel-links" :size="18" />
        Zur Klasse
      </RouterLink>
      <div v-if="kinder.length > 1 && platz >= 0" class="blaettern">
        <AppButton text="‹ Vorheriger" variante="sekundaer" groesse="klein" @click="blaettern(-1)" />
        <span class="leise">{{ platz + 1 }} von {{ kinder.length }}</span>
        <AppButton text="Nächster ›" variante="sekundaer" groesse="klein" @click="blaettern(1)" />
      </div>
    </div>

    <HubLaden v-if="laedt" text="Wird geladen …" />
    <p v-else-if="fehler" class="schlecht" role="alert">{{ fehler }}</p>
    <p v-else-if="!kind" class="leise">Diesen Schüler gibt es in der Klasse nicht.</p>

    <template v-else>
      <div class="kopfzeile">
        <h1>{{ anzeigename(kind) }}</h1>
        <span class="status" :class="{ 'status--online': online }">
          <span class="status__punkt" aria-hidden="true" />
          {{ online ? 'gerade online' : `zuletzt aktiv ${wannText(zuletzt)}` }}
        </span>
        <AppButton v-if="!kind.konto_bei" :text="`Als ${anzeigename(kind)} ansehen`" variante="sekundaer" groesse="klein" class="ansehen" @click="ansichtOeffnen(schuelerId, route.fullPath)" />
      </div>

      <AppTabs :reiter="reiterListe" :model-value="reiter" label="Bereiche des Schülers" art="felder" class="reiter" @update:model-value="reiterWaehlen" />
      <p v-if="zugewiesen" role="status">{{ zugewiesen }}</p>

      <HubAufgabenListe v-if="reiter === 'aufgaben'" :key="schuelerId" :klasse-id="klasseId" :eintraege="protokoll" :nur="nurAufgaben" @alle="router.replace({ query: { reiter: 'aufgaben' } })" />
      <HubKindVerlauf v-else-if="reiter === 'verlauf'" :key="`v-${schuelerId}`" :klasse-id="klasseId" :schueler-id="schuelerId" :runden="runden" :protokoll="protokoll" :thema-name="themaName" :themen="themaNamen" />
      <HubKindCoins v-else-if="reiter === 'coins'" :key="`c-${schuelerId}`" :schueler-id="schuelerId" :coins="coins" @geaendert="coins = $event" />
      <HubKindUebersicht
        v-else
        :key="`u-${schuelerId}`"
        :klasse-id="klasseId"
        :schueler-id="schuelerId"
        :runden="runden"
        :stand="stand"
        :protokoll="protokoll"
        :coins="coins"
        :kurs-name="kursName"
        :thema-name="themaName"
        @zuweisen="uebungZuweisen"
      />
    </template>

    <AppModal v-model:offen="zuweisenOffen" titel="Neuer Auftrag" breite="breit">
      <HubBeitragFenster v-if="zuweisen" :klasse="zuweisen.klasse" :eintrag="null" :entwurf="zuweisen.entwurf" @fertig="beitragFertig" @abbrechen="zuweisen = null" />
    </AppModal>
  </section>
</template>

<style scoped>
.kind {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--abstand-4);
}

.leiste {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-3);
}

.blaettern {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
}

h1 {
  margin: 0;
  font-size: var(--text-seite);
  line-height: var(--zeilenhoehe-eng);
}

p {
  margin: 0;
}

.leise {
  color: var(--farbe-text-leise);
}

.schlecht {
  color: var(--farbe-fehler);
}
</style>

<style scoped>
.kopfzeile {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--abstand-2) var(--abstand-4);
}

.status {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.status__punkt {
  width: var(--punkt-groesse);
  height: var(--punkt-groesse);
  border-radius: var(--radius-rund);
  border: var(--linie-duenn) solid var(--farbe-text-leise);
}

.status--online {
  color: var(--farbe-ok);
}

.status--online .status__punkt {
  border-color: transparent;
  background: var(--farbe-ok);
  box-shadow: 0 0 0 var(--linie-mittel) var(--aktivitaet-online-ring);
}

.reiter {
  align-self: flex-start;
}
</style>

<script setup lang="ts">
/* Ein Kind: Reiter «Übersicht» (Sterne pro Thema, häufige Fehler, letzte Runden), «Verlauf» (alles, nach Tagen) und «Coins» */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppTabs, { type Reiter } from '../components/ui/AppTabs.vue'
import AppInput from '../components/ui/AppInput.vue'
import AppButton from '../components/ui/AppButton.vue'
import HubAufgabenListe from '../components/hub/HubAufgabenListe.vue'
import HubVerlaufListe from '../components/hub/HubVerlaufListe.vue'
import AppIcon from '../icons/AppIcon.vue'
import AppLeer from '../components/ui/AppLeer.vue'
import AppMuenze from '../components/ui/AppMuenze.vue'
import {
  anzeigename,
  api,
  buchungText,
  coinsBetrag,
  hubAktivitaetLaden,
  hubAktivitaetUebersichtLaden,
  hubCoinsGeben,
  hubCoinsVerlauf,
  hubThemenNamenLaden,
  istOnline,
  wannText,
  type AktivitaetEintrag,
  type CoinsBuchung,
  GRUNDKURSE,
  haeufigeFehler,
  hubCoinsLaden,
  hubEigeneGrundkursThemen,
  hubKindRunden,
  hubKurseLaden,
  hubSchuelerLaden,
  hubThemenLaden,
  hubZuletztAktivLaden,
  themenAusRunden,
  protokollLaden,
  type ProtokollEintrag,
  vorTagenText,
  type HubSchueler,
  type KindRunde,
} from '../api'

const route = useRoute()
const router = useRouter()
const klasseId = computed(() => String(route.params.klasseId ?? ''))
const schuelerId = computed(() => String(route.params.schuelerId ?? ''))

const kind = ref<HubSchueler | null>(null)
const runden = ref<KindRunde[]>([])
const coins = ref(0)
const zuletzt = ref<string | null>(null)
const kursNamen = ref(new Map<string, string>())
const themaNamen = ref(new Map<string, string>())
const laedt = ref(true)
const fehler = ref('')
const onlineAm = ref<string | null>(null)

/* Reiter «Aufgaben»: was das Kind nicht lösen konnte */
const nurAufgaben = computed(() => (route.query.art && route.query.thema ? { art: String(route.query.art), thema: String(route.query.thema) } : null))
const aufgaben = ref<ProtokollEintrag[] | null>(null)
const aufgabenFehler = ref('')
async function aufgabenLaden() {
  aufgabenFehler.value = ''
  try {
    aufgaben.value = await protokollLaden([schuelerId.value])
  } catch (e) {
    aufgabenFehler.value = e instanceof Error ? e.message : 'Die Aufgaben konnten nicht geladen werden.'
  }
}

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

/* Verlauf: alles ausser kleinen Hinweis-Abzügen (die stehen unter «Coins») */
const verlauf = ref<AktivitaetEintrag[] | null>(null)
const verlaufFehler = ref('')
const alleThemen = ref(new Map<string, string>())
async function verlaufLaden() {
  verlaufFehler.value = ''
  try {
    const [v, t] = await Promise.all([hubAktivitaetLaden(klasseId.value, schuelerId.value, 300), hubThemenNamenLaden(klasseId.value).catch(() => new Map<string, string>())])
    verlauf.value = v.filter((e) => !(e.art === 'coins' && e.grund === 'hinweis'))
    alleThemen.value = t
  } catch (e) {
    verlaufFehler.value = e instanceof Error ? e.message : 'Der Verlauf konnte nicht geladen werden.'
  }
}

/* Coins: alle Buchungen und Coins geben */
const buchungen = ref<CoinsBuchung[] | null>(null)
const betrag = ref('')
const coinsFehler = ref('')
const coinsMeldung = ref('')
const coinsLaeuft = ref(false)
async function buchungenLaden() {
  try {
    buchungen.value = await hubCoinsVerlauf(schuelerId.value, 100)
  } catch (e) {
    coinsFehler.value = e instanceof Error ? e.message : 'Der Verlauf konnte nicht geladen werden.'
  }
}
async function coinsGeben() {
  if (coinsLaeuft.value) return
  coinsMeldung.value = ''
  const zahl = coinsBetrag(betrag.value)
  if (typeof zahl === 'string') {
    coinsFehler.value = zahl
    return
  }
  coinsFehler.value = ''
  coinsLaeuft.value = true
  try {
    coins.value = await hubCoinsGeben(schuelerId.value, zahl)
    coinsMeldung.value = zahl >= 0 ? `${zahl.toLocaleString('de-CH')} Coins gegeben.` : `${(-zahl).toLocaleString('de-CH')} Coins abgezogen.`
    betrag.value = ''
    void buchungenLaden()
    verlauf.value = null
  } catch (e) {
    coinsFehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    coinsLaeuft.value = false
  }
}

watch(
  [reiter, schuelerId],
  ([r]) => {
    if (r === 'aufgaben' && aufgaben.value === null) void aufgabenLaden()
    if (r === 'verlauf' && verlauf.value === null) void verlaufLaden()
    if (r === 'coins' && buchungen.value === null) void buchungenLaden()
  },
  { immediate: true },
)

/** Namen zu den Kennungen in den Runden (Grundkurse und eigene Kurse) */
async function namenLaden(faecher: string[]) {
  const kurse = new Map<string, string>(GRUNDKURSE.map((g) => [g.id as string, g.name]))
  const themen = new Map<string, string>()
  const eigene = await hubKurseLaden()
  for (const k of eigene) kurse.set(k.id, k.name)
  for (const fach of faecher) {
    const g = GRUNDKURSE.find((x) => x.id === fach)
    if (g) {
      for (const t of await api.getThemen(g.id)) themen.set(t.id, t.name)
      for (const t of await hubEigeneGrundkursThemen(g.id)) themen.set(t.id, t.name)
    } else if (eigene.some((k) => k.id === fach)) {
      for (const t of await hubThemenLaden(fach)) themen.set(t.id, t.name)
    }
  }
  kursNamen.value = kurse
  themaNamen.value = themen
}

watch(
  schuelerId,
  async (id) => {
    laedt.value = true
    fehler.value = ''
    aufgaben.value = null
    verlauf.value = null
    buchungen.value = null
    coinsMeldung.value = ''
    coinsFehler.value = ''
    if (reiter.value === 'verlauf') void verlaufLaden()
    if (reiter.value === 'coins') void buchungenLaden()
    try {
      const kinder = await hubSchuelerLaden(klasseId.value)
      kind.value = kinder.find((k) => k.id === id) ?? null
      if (!kind.value) return
      const [r, c, z, u] = await Promise.all([
        hubKindRunden(id),
        hubCoinsLaden(),
        hubZuletztAktivLaden(),
        hubAktivitaetUebersichtLaden(klasseId.value).catch(() => []),
      ])
      onlineAm.value = u.find((x) => x.schuelerId === id)?.onlineAm ?? null
      await namenLaden([...new Set(r.map((x) => x.fach))])
      runden.value = r
      coins.value = c.get(id) ?? 0
      zuletzt.value = z.get(id) ?? null
    } catch (e) {
      fehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
    } finally {
      laedt.value = false
    }
  },
  { immediate: true },
)

const themen = computed(() => themenAusRunden(runden.value))
const sterne = computed(() => themen.value.filter((t) => t.sterne > 0).length)
const fehlerListe = computed(() => haeufigeFehler(runden.value))
const kursName = (fach: string) => kursNamen.value.get(fach) ?? 'Gelöschter Kurs'
const themaName = (id: string) => themaNamen.value.get(id) ?? 'Gelöschtes Thema'
const klartext = (t: string) => t.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2')
const datum = (iso: string) => new Date(iso).toLocaleDateString('de-CH')
const online = computed(() => istOnline(onlineAm.value))
</script>

<template>
  <section class="kind">
    <RouterLink :to="`/lehrperson/klasse/${klasseId}`" class="zurueck">
      <AppIcon name="winkel-links" :size="18" />
      Zur Klasse
    </RouterLink>

    <p v-if="laedt" class="leise">Wird geladen …</p>
    <p v-else-if="fehler" class="schlecht" role="alert">{{ fehler }}</p>
    <p v-else-if="!kind" class="leise">Diesen Schüler gibt es in der Klasse nicht.</p>

    <template v-else>
      <div class="kopfzeile">
        <h1>{{ anzeigename(kind) }}</h1>
        <span class="status" :class="{ 'status--online': online }">
          <span class="status__punkt" aria-hidden="true" />
          {{ online ? 'gerade online' : `zuletzt aktiv ${wannText(zuletzt)}` }}
        </span>
      </div>

      <div class="zahlen">
        <div class="karte zahl">
          <span class="zahl__zeichen zahl__zeichen--stern"><AppIcon name="stern" :size="22" /></span>
          <span><strong>{{ sterne }}</strong><span class="leise">Themen mit Stern</span></span>
        </div>
        <div class="karte zahl">
          <span class="zahl__zeichen"><AppIcon name="verlauf" :size="22" /></span>
          <span><strong>{{ runden.length >= 100 ? '100+' : runden.length }}</strong><span class="leise">Runden</span></span>
        </div>
        <div class="karte zahl">
          <span class="zahl__zeichen zahl__zeichen--muenze"><AppMuenze :size="24" /></span>
          <span><strong>{{ coins }}</strong><span class="leise">Coins</span></span>
        </div>
        <div class="karte zahl">
          <span class="zahl__zeichen"><AppIcon name="uhr" :size="22" /></span>
          <span><strong>{{ online ? 'jetzt' : vorTagenText(zuletzt) }}</strong><span class="leise">Zuletzt aktiv</span></span>
        </div>
      </div>

      <AppTabs :reiter="reiterListe" :model-value="reiter" label="Bereiche des Schülers" art="felder" class="reiter" @update:model-value="reiterWaehlen" />

      <template v-if="reiter === 'aufgaben'">
        <p v-if="aufgabenFehler" class="schlecht" role="alert">{{ aufgabenFehler }}</p>
        <p v-else-if="aufgaben === null" class="leise">Wird geladen …</p>
        <HubAufgabenListe v-else :eintraege="aufgaben" :nur="nurAufgaben" @alle="router.replace({ query: { reiter: 'aufgaben' } })" />
      </template>

      <template v-else-if="reiter === 'verlauf'">
        <div class="karte">
          <p v-if="verlaufFehler" class="schlecht" role="alert">{{ verlaufFehler }}</p>
          <p v-else-if="verlauf === null" class="leise">Wird geladen …</p>
          <AppLeer v-else-if="verlauf.length === 0" icon="verlauf" titel="Noch nichts passiert" text="Sobald der Schüler übt, ein Duell spielt oder Coins bekommt, steht es hier." />
          <HubVerlaufListe v-else :eintraege="verlauf" :themen="alleThemen" />
        </div>
      </template>

      <template v-else-if="reiter === 'coins'">
        <div class="karte coins">
          <p class="kontostand"><AppMuenze :size="28" /> <strong>{{ coins.toLocaleString('de-CH') }}</strong> Coins</p>
          <form class="geben" novalidate @submit.prevent="coinsGeben">
            <AppInput v-model="betrag" label="Coins geben" hinweis="Mit Minus abziehen, zum Beispiel -20" :fehler="coinsFehler || undefined" />
            <AppButton :text="coinsLaeuft ? 'Einen Moment …' : 'Geben'" typ="submit" :gesperrt="coinsLaeuft" />
          </form>
          <p v-if="coinsMeldung" class="gut" role="status">{{ coinsMeldung }}</p>
        </div>
        <div class="karte">
          <h2>Alle Buchungen</h2>
          <p v-if="buchungen === null" class="leise">Wird geladen …</p>
          <p v-else-if="buchungen.length === 0" class="leise">Noch keine Buchungen.</p>
          <ul v-else>
            <li v-for="(b, i) in buchungen" :key="i">
              <span class="text">
                <span class="titel">{{ buchungText(b) }}</span>
                <span class="leise klein">{{ datum(b.zeit) }}</span>
              </span>
              <strong :class="b.betrag >= 0 ? 'plus' : 'minus'">{{ b.betrag >= 0 ? '+' : '−' }}{{ Math.abs(b.betrag).toLocaleString('de-CH') }}</strong>
            </li>
          </ul>
        </div>
      </template>

      <AppLeer v-else-if="!runden.length" icon="uhr" titel="Noch keine Runden" text="Sobald der Schüler im Modus «Üben» übt, siehst du hier seine Sterne, Runden und häufigen Fehler." />

      <template v-else>
        <div class="karte">
          <h2>Themen</h2>
          <ul>
            <li v-for="t in themen" :key="`${t.fach}|${t.thema}`">
              <span class="stern" :class="{ 'stern--da': t.sterne > 0 }" :title="t.sterne > 0 ? 'Stern erreicht' : 'Noch kein Stern'"><AppIcon name="stern" :size="22" /></span>
              <span class="text">
                <span class="titel">{{ themaName(t.thema) }}</span>
                <span class="leise klein">{{ kursName(t.fach) }}</span>
              </span>
              <span class="leise klein">{{ t.runden === 1 ? '1 Runde' : `${t.runden} Runden` }} · {{ vorTagenText(t.letzte) }}</span>
            </li>
          </ul>
        </div>

        <div class="karte">
          <h2>Häufige Fehler</h2>
          <p v-if="!fehlerListe.length" class="leise">Keine falschen Antworten.</p>
          <ul v-else>
            <li v-for="f in fehlerListe" :key="f.frage">
              <span class="text">{{ klartext(f.frage) }}</span>
              <span class="leise klein">{{ f.mal }}× falsch</span>
            </li>
          </ul>
        </div>

        <div class="karte">
          <h2>Letzte Runden</h2>
          <ul>
            <li v-for="(r, i) in runden.slice(0, 10)" :key="i">
              <span class="text">
                <span class="titel">{{ themaName(r.thema) }}</span>
                <span class="leise klein">{{ datum(r.zeit) }}</span>
              </span>
              <span>{{ r.richtig }} von {{ r.gesamt }} richtig</span>
              <span class="stern" :class="{ 'stern--da': r.stern }" :title="r.stern ? 'Mit Stern' : 'Ohne Stern'"><AppIcon name="stern" :size="18" /></span>
            </li>
          </ul>
        </div>
      </template>
    </template>
  </section>
</template>

<style scoped src="./hub-editor.css"></style>

<style scoped>
.kind {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--abstand-4);
}

.zurueck {
  align-self: flex-start;
}

h1 {
  margin: 0 0 var(--abstand-2);
  font-size: var(--text-seite);
  line-height: var(--zeilenhoehe-eng);
}

.zahlen {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  gap: var(--abstand-3);
}

.zahl {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
}

.zahl strong {
  display: block;
  font-size: var(--text-titel);
  letter-spacing: var(--buchstaben-titel);
}

.zahl .leise {
  font-size: var(--text-klein);
}

.zahl__zeichen {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--hoehe-bedienelement);
  height: var(--hoehe-bedienelement);
  border-radius: var(--radius);
  background: var(--farbe-akzent-sanft);
  color: var(--farbe-akzent);
}

.zahl__zeichen--stern {
  background: var(--farbe-warn-sanft);
  color: var(--farbe-warn);
}

.zahl__zeichen--muenze {
  background: var(--farbe-muenze-sanft);
}

.karte {
  padding: var(--abstand-4) var(--abstand-5);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-gross);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}

h2 {
  margin: 0 0 var(--abstand-3);
  font-size: var(--text-gross);
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

li {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  padding: var(--abstand-2) 0;
}

li + li {
  border-top: var(--linie-duenn) solid var(--farbe-linie);
}

.text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  overflow-wrap: anywhere;
}

.titel {
  font-weight: var(--gewicht-halbfett);
}

.klein {
  font-size: var(--text-klein);
}

.schlecht {
  color: var(--farbe-fehler);
}

.stern {
  display: inline-flex;
  flex: none;
  color: var(--farbe-linie);
}

.stern--da {
  color: var(--farbe-muenze-dunkel);
}

.stern--da :deep(svg) {
  fill: var(--farbe-muenze-dunkel);
}
</style>

<style scoped>
.kopfzeile {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--abstand-2) var(--abstand-4);
}

.kopfzeile h1 {
  margin: 0;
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

.coins {
  display: grid;
  gap: var(--abstand-3);
}

.kontostand {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  margin: 0;
  font-size: var(--text-gross);
}

.kontostand strong {
  font-size: var(--text-titel);
}

.geben {
  display: flex;
  align-items: flex-start;
  gap: var(--abstand-3);
  max-width: var(--formular-breite);
}

.geben > :first-child {
  flex: 1;
}

.geben > :last-child {
  margin-top: calc(var(--text-klein) * 1.5 + var(--abstand-1));
}

.gut {
  margin: 0;
  color: var(--farbe-ok);
}

.plus {
  color: var(--farbe-ok);
}

.minus {
  color: var(--farbe-text-leise);
}
</style>

<script setup lang="ts">
/* Ein Kind: Sterne pro Thema, letzte Runden, häufige Fehler */
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '../icons/AppIcon.vue'
import AppLeer from '../components/ui/AppLeer.vue'
import AppMuenze from '../components/ui/AppMuenze.vue'
import {
  anzeigename,
  api,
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
  vorTagenText,
  type HubSchueler,
  type KindRunde,
} from '../api'

const route = useRoute()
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
    try {
      const kinder = await hubSchuelerLaden(klasseId.value)
      kind.value = kinder.find((k) => k.id === id) ?? null
      if (!kind.value) return
      const [r, c, z] = await Promise.all([hubKindRunden(id), hubCoinsLaden(), hubZuletztAktivLaden()])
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
</script>

<template>
  <section class="kind">
    <RouterLink :to="`/lehrperson/klasse/${klasseId}`" class="zurueck">
      <AppIcon name="winkel-links" :size="18" />
      Zur Klasse
    </RouterLink>

    <p v-if="laedt" class="leise">Wird geladen …</p>
    <p v-else-if="fehler" class="schlecht" role="alert">{{ fehler }}</p>
    <p v-else-if="!kind" class="leise">Dieses Kind gibt es in der Klasse nicht.</p>

    <template v-else>
      <h1>{{ anzeigename(kind) }}</h1>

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
          <span><strong>{{ vorTagenText(zuletzt) }}</strong><span class="leise">Zuletzt aktiv</span></span>
        </div>
      </div>

      <AppLeer v-if="!runden.length" icon="uhr" titel="Noch keine Runden" text="Sobald das Kind im Solo-Modus übt, siehst du hier seine Sterne, Runden und häufigen Fehler." />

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

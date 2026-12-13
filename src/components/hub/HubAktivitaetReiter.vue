<script setup lang="ts">
/* Reiter «Aktivität»: wer gerade online ist, Zahlen von heute und die letzte Tätigkeit jedes Kindes */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../../icons/AppIcon.vue'
import AppLeer from '../ui/AppLeer.vue'
import type { IconName } from '../../icons/icons'
import {
  aktivitaetText,
  anzeigename,
  hubAktivitaetUebersichtLaden,
  hubLektionenStandLaden,
  hubSchuelerLaden,
  hubSoloStandLaden,
  hubThemenNamenLaden,
  istOnline,
  kinderMitHilfe,
  uhrzeit,
  wannText,
  type AktivitaetKind,
  type AktivitaetSymbol,
  type HubKlasse,
  type HubSchueler,
} from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()
const router = useRouter()

const kinder = ref<HubSchueler[]>([])
const stand = ref<AktivitaetKind[]>([])
const themen = ref<Map<string, string>>(new Map())
const hilfe = ref<Set<string>>(new Set())
const laedt = ref(true)
const fehler = ref('')
const jetzt = ref(new Date())
/** Das letzte stille Aktualisieren hat nicht geklappt (die Anzeige ist dann veraltet) */
const veraltet = ref(false)
const nurHilfe = ref(false)

async function laden(leise = false) {
  const id = props.klasse.id
  if (!leise) {
    laedt.value = true
    fehler.value = ''
  }
  try {
    const [k, a, s, l] = await Promise.all([hubSchuelerLaden(id), hubAktivitaetUebersichtLaden(id), hubSoloStandLaden(id), hubLektionenStandLaden(id)])
    if (id !== props.klasse.id) return
    kinder.value = k
    stand.value = a
    hilfe.value = kinderMitHilfe(s, l)
    jetzt.value = new Date()
    veraltet.value = false
  } catch (e) {
    veraltet.value = leise
    if (!leise) fehler.value = e instanceof Error ? e.message : 'Die Aktivität konnte nicht geladen werden.'
  } finally {
    laedt.value = false
  }
}

watch(
  () => props.klasse.id,
  (id) => {
    nurHilfe.value = false
    void laden()
    void hubThemenNamenLaden(id).then((m) => (themen.value = m)).catch(() => undefined)
  },
  { immediate: true },
)

/* Von selbst aktuell: alle 30 Sekunden leise neu laden */
let uhr = 0
onMounted(() => {
  uhr = window.setInterval(() => {
    if (!document.hidden) void laden(true)
  }, 30_000)
})
onBeforeUnmount(() => window.clearInterval(uhr))

const heuteBeginn = computed(() => new Date(jetzt.value.getFullYear(), jetzt.value.getMonth(), jetzt.value.getDate()).getTime())
const istHeute = (iso: string | null) => !!iso && new Date(iso).getTime() >= heuteBeginn.value

interface Zeile {
  kind: HubSchueler
  a: AktivitaetKind | undefined
  online: boolean
  heute: boolean
}
const zeilen = computed<Zeile[]>(() => {
  const nach = new Map(stand.value.map((a) => [a.schuelerId, a]))
  return kinder.value
    .map((kind) => {
      const a = nach.get(kind.id)
      const online = istOnline(a?.onlineAm ?? null, jetzt.value)
      const heute = online || istHeute(a?.letzte?.zeit ?? null) || istHeute(a?.zuletztAktiv ?? null)
      return { kind, a, online, heute }
    })
    .sort((x, y) => {
      if (x.online !== y.online) return x.online ? -1 : 1
      const tx = x.a?.letzte?.zeit ?? x.a?.zuletztAktiv ?? ''
      const ty = y.a?.letzte?.zeit ?? y.a?.zuletztAktiv ?? ''
      if (tx !== ty) return tx < ty ? 1 : -1
      return x.kind.vorname.localeCompare(y.kind.vorname, 'de-CH')
    })
})
const sichtbar = computed(() => (nurHilfe.value ? zeilen.value.filter((z) => hilfe.value.has(z.kind.id)) : zeilen.value))
const online = computed(() => zeilen.value.filter((z) => z.online))

const zahlen = computed(() => ({
  aktiv: zeilen.value.filter((z) => z.heute).length,
  runden: stand.value.reduce((n, a) => n + a.heuteRunden, 0),
  duell: stand.value.filter((a) => a.heuteDuelle > 0).length,
  hilfe: zeilen.value.filter((z) => hilfe.value.has(z.kind.id)).length,
}))

const SYMBOL: Record<AktivitaetSymbol, IconName> = {
  solo: 'abspielen',
  stern: 'stern',
  lektion: 'buch',
  haken: 'haken',
  duell: 'personen',
  coins: 'muenze',
  shop: 'tasche',
}

const zumKind = (id: string) => void router.push(`/lehrperson/klasse/${props.klasse.id}/kind/${id}`)
</script>

<template>
  <section class="aktivitaet">
    <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
    <p v-else-if="laedt" class="laden">Aktivität wird geladen …</p>
    <AppLeer v-else-if="kinder.length === 0" icon="personen" titel="Noch keine Kinder" text="Sobald Kinder in der Klasse sind, siehst du hier, was sie machen." />

    <template v-else>
      <div class="oben">
        <div class="karte online">
          <h2 class="titel">
            <span class="punkt punkt--online punkt--pulsiert" aria-hidden="true" />
            Gerade online
            <span class="titel__zahl">{{ online.length }}</span>
          </h2>
          <ul v-if="online.length" class="online__liste">
            <li v-for="z in online" :key="z.kind.id">
              <button type="button" class="online__kind" :title="`Seite von ${anzeigename(z.kind)} öffnen`" @click="zumKind(z.kind.id)">
                <span class="punkt punkt--online" aria-hidden="true" />{{ anzeigename(z.kind) }}
              </button>
            </li>
          </ul>
          <p v-else class="leise">Gerade ist niemand online.</p>
        </div>

        <ul class="zahlen" aria-label="Heute">
          <li class="karte zahl">
            <span class="zahl__wert">{{ zahlen.aktiv }}</span>
            <span class="zahl__text">heute aktiv</span>
          </li>
          <li class="karte zahl">
            <span class="zahl__wert">{{ zahlen.runden }}</span>
            <span class="zahl__text">{{ zahlen.runden === 1 ? 'Übungsrunde' : 'Übungsrunden' }} heute</span>
          </li>
          <li class="karte zahl">
            <span class="zahl__wert">{{ zahlen.duell }}</span>
            <span class="zahl__text">{{ zahlen.duell === 1 ? 'Kind' : 'Kinder' }} im Duell heute</span>
          </li>
          <li class="zahl-li">
            <button
              type="button"
              class="karte zahl zahl--knopf"
              :class="{ 'zahl--hilfe': zahlen.hilfe > 0, 'zahl--an': nurHilfe }"
              :aria-pressed="nurHilfe"
              :disabled="zahlen.hilfe === 0"
              :title="zahlen.hilfe > 0 ? (nurHilfe ? 'Wieder alle zeigen' : 'Nur diese Kinder zeigen') : 'Niemand hatte zuletzt unter 50 %'"
              @click="nurHilfe = !nurHilfe"
            >
              <span class="zahl__wert">{{ zahlen.hilfe }}</span>
              <span class="zahl__text">zuletzt unter 50 %</span>
            </button>
          </li>
        </ul>
      </div>

      <div class="karte liste">
        <div class="liste__kopf">
          <h2 class="titel">{{ nurHilfe ? 'Zuletzt unter 50 %' : 'Letzte Tätigkeit' }}</h2>
          <button v-if="nurHilfe" type="button" class="textknopf" @click="nurHilfe = false">Alle zeigen</button>
          <span v-else-if="veraltet" class="klein fehler" role="alert">Aktualisieren hat nicht geklappt. Stand {{ uhrzeit(jetzt.toISOString()) }}</span>
          <span v-else class="leise klein">Stand {{ uhrzeit(jetzt.toISOString()) }}</span>
        </div>
        <ul class="zeilen">
          <li v-for="z in sichtbar" :key="z.kind.id">
            <button type="button" class="zeile" :title="`Seite von ${anzeigename(z.kind)} öffnen`" @click="zumKind(z.kind.id)">
              <span
                class="punkt"
                :class="z.online ? 'punkt--online' : z.heute ? 'punkt--heute' : 'punkt--weg'"
                :aria-label="z.online ? 'online' : z.heute ? 'heute da gewesen' : 'nicht online'"
              />
              <span class="zeile__name">
                {{ anzeigename(z.kind) }}
                <span v-if="hilfe.has(z.kind.id)" class="hilfe-marke" title="Letzte Übungsrunde oder Lernkontrolle unter 50 %">unter 50 %</span>
              </span>
              <template v-if="z.a?.letzte">
                <span class="zeile__was">
                  <span class="symbol" aria-hidden="true"><AppIcon :name="SYMBOL[aktivitaetText(z.a.letzte, themen).symbol]" :size="16" /></span>
                  <span class="zeile__text">{{ aktivitaetText(z.a.letzte, themen).text }}</span>
                </span>
                <span class="wert" :class="`wert--${aktivitaetText(z.a.letzte, themen).ton}`">{{ aktivitaetText(z.a.letzte, themen).wert }}</span>
              </template>
              <template v-else>
                <span class="zeile__was leise">Noch nichts gemacht</span>
                <span />
              </template>
              <span class="zeile__wann">{{ z.online ? 'online' : wannText(z.a?.letzte?.zeit ?? z.a?.zuletztAktiv ?? null, jetzt) }}</span>
              <span class="pfeil" aria-hidden="true"><AppIcon name="winkel-rechts" :size="16" /></span>
            </button>
          </li>
        </ul>
      </div>
    </template>
  </section>
</template>

<style scoped>
.aktivitaet {
  display: grid;
  gap: var(--abstand-4);
}

.karte {
  border-radius: var(--radius-gross);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}

.oben {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: var(--abstand-4);
  align-items: stretch;
}

.titel {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  margin: 0;
  font-size: var(--text-normal);
  font-weight: var(--gewicht-halbfett);
}

.titel__zahl {
  min-width: var(--aktivitaet-marke);
  padding: 0 var(--abstand-2);
  border-radius: var(--radius-rund);
  background: var(--farbe-akzent-sanft);
  color: var(--farbe-akzent);
  font-size: var(--text-klein);
  text-align: center;
}

.online {
  padding: var(--abstand-4);
  display: grid;
  align-content: start;
  gap: var(--abstand-3);
}

.online__liste {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.online__kind {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  padding: var(--abstand-1) var(--abstand-3);
  border-radius: var(--radius-rund);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  background: var(--farbe-feld);
  color: var(--farbe-text);
  font: inherit;
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  cursor: pointer;
  transition: background var(--dauer-kurz);
}

.online__kind:hover {
  background: var(--farbe-zeile-hover);
}

.zahlen {
  display: grid;
  grid-template-columns: repeat(4, var(--aktivitaet-zahl-breite));
  gap: var(--abstand-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.zahl-li {
  display: grid;
}

.zahl {
  display: grid;
  grid-template-rows: auto 1fr;
  align-content: start;
  justify-items: start;
  gap: var(--abstand-1);
  padding: var(--abstand-3) var(--abstand-4);
}

.zahl__wert {
  font-size: var(--text-titel);
  font-weight: var(--gewicht-fett);
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.zahl__text {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  line-height: var(--zeilenhoehe-eng);
  text-align: left;
}

.zahl--knopf {
  width: 100%;
  font: inherit;
  color: var(--farbe-text);
  cursor: pointer;
  transition: border-color var(--dauer-kurz), background var(--dauer-kurz);
}

.zahl--knopf:disabled {
  cursor: default;
}

.zahl--hilfe .zahl__wert {
  color: var(--farbe-fehler);
}

.zahl--hilfe:hover,
.zahl--an {
  border-color: var(--farbe-fehler);
}

.zahl--an {
  background: var(--farbe-fehler-sanft);
}

.liste {
  padding: var(--abstand-2) 0 var(--abstand-2);
}

.liste__kopf {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-3);
  padding: var(--abstand-3) var(--abstand-4) var(--abstand-3);
  border-bottom: var(--linie-duenn) solid var(--farbe-rand-sanft);
}

.zeilen {
  margin: 0;
  padding: var(--abstand-1) var(--abstand-2);
  list-style: none;
}

.zeile {
  display: grid;
  grid-template-columns: var(--punkt-groesse) var(--aktivitaet-name-breite) minmax(0, 1fr) var(--aktivitaet-wert-breite) var(--aktivitaet-wann-breite) auto;
  align-items: center;
  gap: var(--abstand-3);
  width: 100%;
  min-height: var(--hoehe-bedienelement);
  padding: var(--abstand-2) var(--abstand-3);
  border: 0;
  border-radius: var(--radius);
  background: transparent;
  color: var(--farbe-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background var(--dauer-kurz);
}

.zeile:hover {
  background: var(--farbe-zeile-hover);
}

.zeile:hover .pfeil {
  color: var(--farbe-text);
}

.zeile__name {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  min-width: 0;
  font-weight: var(--gewicht-halbfett);
  white-space: nowrap;
}

.hilfe-marke {
  padding: 0 var(--abstand-2);
  border-radius: var(--radius-rund);
  background: var(--farbe-fehler-sanft);
  color: var(--farbe-fehler);
  font-size: var(--raster-text-klein);
  font-weight: var(--gewicht-halbfett);
}

.zeile__was {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  min-width: 0;
}

.zeile__text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.symbol {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: var(--aktivitaet-symbol);
  height: var(--aktivitaet-symbol);
  border-radius: var(--radius-klein);
  background: var(--farbe-feld);
  color: var(--farbe-text-leise);
}

.wert {
  justify-self: end;
  min-width: var(--aktivitaet-wert-min);
  padding: var(--abstand-1) var(--abstand-2);
  border-radius: var(--radius-klein);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-fett);
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.wert:empty {
  display: none;
}

.wert--gut {
  background: var(--raster-gut);
  color: var(--raster-gut-text);
}

.wert--mittel {
  background: var(--raster-mittel);
  color: var(--raster-mittel-text);
}

.wert--hilfe {
  background: var(--raster-hilfe);
  color: var(--raster-hilfe-text);
}

.wert--neutral {
  border: var(--linie-duenn) solid var(--raster-neutral-rand);
  color: var(--raster-neutral-text);
}

.wert--plus {
  color: var(--farbe-ok);
}

.wert--minus {
  color: var(--farbe-text-leise);
}

.zeile__wann {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  text-align: right;
  white-space: nowrap;
}

.pfeil {
  display: inline-grid;
  color: var(--farbe-text-leise);
  transition: color var(--dauer-kurz);
}

.punkt {
  display: inline-block;
  flex: none;
  width: var(--punkt-groesse);
  height: var(--punkt-groesse);
  border-radius: var(--radius-rund);
}

.punkt--online {
  background: var(--farbe-ok);
  box-shadow: 0 0 0 var(--linie-mittel) var(--aktivitaet-online-ring);
}

.punkt--pulsiert {
  animation: pulsieren 2s ease-in-out infinite;
}

@keyframes pulsieren {
  50% {
    box-shadow: 0 0 0 var(--abstand-1) transparent;
  }
}

@media (prefers-reduced-motion: reduce) {
  .punkt--pulsiert {
    animation: none;
  }
}

.punkt--heute {
  background: var(--farbe-text-leise);
}

.punkt--weg {
  border: var(--linie-duenn) solid var(--farbe-text-leise);
  opacity: 0.5;
}

.leise {
  margin: 0;
  color: var(--farbe-text-leise);
}

.klein {
  font-size: var(--text-klein);
}

.textknopf {
  padding: 0;
  border: 0;
  background: none;
  color: var(--farbe-akzent);
  font: inherit;
  font-size: var(--text-klein);
  text-decoration: underline;
  cursor: pointer;
}

.laden,
.fehler {
  margin: 0;
  color: var(--farbe-text-leise);
}

.fehler {
  color: var(--farbe-fehler);
}

@media (max-width: 900px) {
  .oben {
    grid-template-columns: minmax(0, 1fr);
  }

  .zahlen {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .zeile {
    grid-template-columns: var(--punkt-groesse) minmax(0, 1fr) auto auto;
  }

  .zeile__was,
  .pfeil {
    display: none;
  }
}
</style>

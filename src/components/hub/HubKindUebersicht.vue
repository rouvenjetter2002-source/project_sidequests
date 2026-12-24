<script setup lang="ts">
import { tausender } from '../../api/zahlAnzeige'
/* Übersicht eines Schülers: vier Kennzahlen, Trefferquote als Kurve, Themen und häufige Fehler nach Lernziel */
import { computed, ref } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppModal from '../ui/AppModal.vue'
import AppSelect from '../ui/AppSelect.vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import AppIcon from '../../icons/AppIcon.vue'
import AppMuenze from '../ui/AppMuenze.vue'
import HubAufgabeAnsehen from './HubAufgabeAnsehen.vue'
import HubTrefferKurve, { type KurvenPunkt } from './HubTrefferKurve.vue'
import {
  KIND_ZEITRAEUME,
  dauerText,
  fehlerNachLernziel,
  imZeitraum,
  lernzeitSekunden,
  lernzieleVomThema,
  richtigeAntwort,
  standVon,
  themaMaxStufe,
  trefferquote,
  vorTagenText,
  type KindRundeVoll,
  type KindZeitraum,
  type LernzielFehler,
  type ProtokollEintrag,
  type ThemenStandZeile,
} from '../../api'

const props = defineProps<{
  klasseId: string
  schuelerId: string
  runden: KindRundeVoll[]
  stand: ThemenStandZeile[]
  protokoll: ProtokollEintrag[]
  coins: number
  kursName: (fach: string) => string
  themaName: (thema: string) => string
}>()
const emit = defineEmits<{ zuweisen: [ziel: { fach: string; thema: string; name: string }] }>()

const zeitraum = ref('woche')
const imBlick = computed(() => props.runden.filter((r) => imZeitraum(r.zeit, zeitraum.value as KindZeitraum)))
const quote = computed(() => trefferquote(imBlick.value))
/* «Gesamt» zählt die Sterne aus dem Stand (auch von früher), sonst die Sterne der Runden im Zeitraum */
const sterne = computed(() => (zeitraum.value === 'alles' ? props.stand.reduce((s, z) => s + z.sterne + (z.bonus ?? 0), 0) : imBlick.value.filter((r) => r.stern).length))
const lernzeit = computed(() => lernzeitSekunden(imBlick.value))
const ohneDauer = computed(() => imBlick.value.some((r) => r.sekunden === null))

/* ---------- Kurve ---------- */
const themaWahl = ref('')
const stufeWahl = ref('')
const themenOptionen = computed(() => [{ wert: '', label: 'Alle Themen' }, ...[...new Set(props.runden.map((r) => r.thema))].map((t) => ({ wert: t, label: props.themaName(t) }))])
const stufenOptionen = computed(() => [{ wert: '', label: 'Alle Level' }, ...[...new Set(props.runden.flatMap((r) => (r.stufe ? [r.stufe] : [])))].sort((a, b) => a - b).map((s) => ({ wert: String(s), label: `Level ${s}` }))])
const tag = (iso: string) => new Date(iso).toLocaleDateString('de-CH', { day: 'numeric', month: 'numeric' })
const punkte = computed<KurvenPunkt[]>(() =>
  imBlick.value
    .filter((r) => (!themaWahl.value || r.thema === themaWahl.value) && (!stufeWahl.value || String(r.stufe) === stufeWahl.value))
    .slice()
    .reverse()
    .map((r) => ({
      wert: Math.round((r.richtig * 100) / r.gesamt),
      datum: tag(r.zeit),
      titel: `${props.themaName(r.thema)}${r.stufe ? `, Level ${r.stufe}` : ''}`,
      detail: `${r.richtig} von ${r.gesamt} richtig · ${tag(r.zeit)}`,
    })),
)

/* ---------- Themen ---------- */
const themen = computed(() => {
  const ids = [...new Set([...props.runden.map((r) => r.thema), ...props.stand.map((z) => z.thema)])]
  return ids
    .map((id) => {
      const alle = props.runden.filter((r) => r.thema === id)
      const z = props.stand.find((x) => x.thema === id)
      const s = standVon(props.stand, props.schuelerId, id)
      const letzte = alle[0]?.zeit ?? z?.zuletzt ?? null
      return {
        id,
        fach: alle[0]?.fach ?? '',
        name: props.themaName(id),
        stufe: Math.min(s.stufe, themaMaxStufe(id)),
        sterne: (z?.sterne ?? 0) + (z?.bonus ?? 0),
        quote: trefferquote(imBlick.value.filter((r) => r.thema === id)),
        runden: imBlick.value.filter((r) => r.thema === id).length,
        letzte,
        /* Nur was der Schüler schon erreicht hat (bis zum aktuellen Level) und wo es Fehler gab */
        ziele: lernzieleVomThema(id).filter((ziel) => ziel.stufe <= Math.min(s.stufe, themaMaxStufe(id)) || fehler.value.some((f) => f.thema === id && f.name === ziel.name)),
      }
    })
    .sort((a, b) => (b.letzte ?? '').localeCompare(a.letzte ?? ''))
})

/* ---------- Häufige Fehler ---------- */
const fehler = computed(() => fehlerNachLernziel(props.runden, props.protokoll))
const alleFehler = ref(false)
const fehlerGezeigt = computed(() => (alleFehler.value ? fehler.value : fehler.value.slice(0, 6)))
const zielFehler = (thema: string, name: string) => fehler.value.find((f) => f.thema === thema && f.name === name)
const ENTWICKLUNG = { besser: '↑ wird besser', gleich: '→ gleich geblieben', schlechter: '↓ wird schwieriger' }
const fehlerText = (f: LernzielFehler) => (f.runden ? `${f.fehler} Fehler in ${f.runden === 1 ? '1 Runde' : `${f.runden} Runden`}` : `${f.aufgaben.length} gemerkte Aufgaben`)

const offen = ref<ProtokollEintrag | null>(null)
const fensterOffen = computed({ get: () => offen.value !== null, set: (v) => { if (!v) offen.value = null } })
const klartext = (t: string) => t.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2')
</script>

<template>
  <div class="uebersicht">
    <AppPillGroup v-model="zeitraum" :optionen="KIND_ZEITRAEUME" label="Zeitraum" />

    <div class="zahlen">
      <div class="karte zahl">
        <span class="zahl__zeichen zahl__zeichen--stern"><AppIcon name="stern" :size="22" /></span>
        <span><strong>{{ tausender(sterne) }}</strong><span class="leise klein">Sterne</span></span>
      </div>
      <div class="karte zahl">
        <span class="zahl__zeichen zahl__zeichen--muenze"><AppMuenze :size="24" /></span>
        <span><strong>{{ tausender(coins) }}</strong><span class="leise klein">Coins (Kontostand)</span></span>
      </div>
      <div class="karte zahl">
        <span class="zahl__zeichen"><AppIcon name="uhr" :size="22" /></span>
        <span><strong>{{ dauerText(lernzeit) }}</strong><span class="leise klein">aktive Lernzeit</span></span>
      </div>
      <div class="karte zahl">
        <span class="zahl__zeichen"><AppIcon name="haken" :size="22" /></span>
        <span><strong>{{ quote === null ? '–' : `${quote}%` }}</strong><span class="leise klein">Trefferquote</span></span>
      </div>
    </div>
    <p v-if="ohneDauer" class="leise klein">Ältere Runden haben noch keine Dauer und kein Level. Beides wird erst seit Kurzem gemerkt.</p>

    <div class="karte">
      <div class="kartenkopf">
        <h2>Trefferquote pro Runde</h2>
        <div class="filter">
          <AppSelect v-model="themaWahl" label="Thema" :optionen="themenOptionen" />
          <AppSelect v-model="stufeWahl" label="Level" :optionen="stufenOptionen" />
        </div>
      </div>
      <p v-if="!punkte.length" class="leise">Für diese Auswahl gibt es keine Runden.</p>
      <template v-else>
        <HubTrefferKurve :punkte="punkte" />
        <details class="tabelle">
          <summary>Als Tabelle zeigen</summary>
          <table>
            <thead>
              <tr><th>Runde</th><th>Ergebnis</th></tr>
            </thead>
            <tbody>
              <tr v-for="(p, i) in punkte" :key="i"><td>{{ p.titel }}</td><td>{{ p.wert }}% ({{ p.detail }})</td></tr>
            </tbody>
          </table>
        </details>
      </template>
    </div>

    <div class="karte">
      <h2>Themen</h2>
      <p v-if="!themen.length" class="leise">Noch keine Themen geübt.</p>
      <details v-for="t in themen" :key="t.id" class="thema">
        <summary>
          <span class="text">
            <span class="titel">{{ t.name }}</span>
            <span class="leise klein">{{ kursName(t.fach) }} · {{ t.letzte ? vorTagenText(t.letzte) : 'noch nie' }}</span>
          </span>
          <span class="marke">Level {{ t.stufe }}</span>
          <span class="marke marke--stern"><AppIcon name="stern" :size="16" /> {{ tausender(t.sterne) }}</span>
          <span class="marke">{{ t.quote === null ? '–' : `${t.quote}%` }}</span>
        </summary>
        <div class="thema__inhalt">
          <p class="leise klein">Trefferquote aus {{ t.runden === 1 ? '1 Runde' : `${t.runden} Runden` }} im gewählten Zeitraum.</p>
          <p v-if="t.ziele.length" class="titel klein">Lernziele bis Level {{ t.stufe }}</p>
          <ul v-if="t.ziele.length">
            <li v-for="z in t.ziele" :key="z.id">
              <span class="text">{{ z.name }}</span>
              <span class="leise klein">{{ zielFehler(t.id, z.name) ? fehlerText(zielFehler(t.id, z.name)!) : 'keine Fehler gemerkt' }}</span>
            </li>
          </ul>
          <AppButton text="Übung zuweisen" variante="sekundaer" groesse="klein" @click="emit('zuweisen', { fach: t.fach, thema: t.id, name: t.name })" />
        </div>
      </details>
    </div>

    <div class="karte">
      <h2>Häufige Fehler</h2>
      <p v-if="!fehler.length" class="leise">Keine falschen Antworten.</p>
      <details v-for="f in fehlerGezeigt" :key="f.schluessel" class="thema">
        <summary>
          <span class="text">
            <span class="titel">{{ f.name }}</span>
            <span class="leise klein">{{ themaName(f.thema) }} · {{ fehlerText(f) }}</span>
          </span>
          <span v-if="f.entwicklung" class="marke" :class="`marke--${f.entwicklung}`">{{ ENTWICKLUNG[f.entwicklung] }}</span>
        </summary>
        <div class="thema__inhalt">
          <p v-if="!f.aufgaben.length" class="leise klein">Zu diesen Fehlern sind keine Aufgaben gespeichert.</p>
          <ul v-else>
            <li v-for="a in f.aufgaben.slice(0, 10)" :key="a.id">
              <button type="button" class="aufgabe" @click="offen = a">
                <span class="titel">{{ klartext(a.aufgabe.frage) }}</span>
                <span class="leise klein">Antwort: {{ klartext(a.versuche[0]?.text ?? '') || 'keine' }} · Richtig: {{ richtigeAntwort(a) }}</span>
              </button>
            </li>
          </ul>
          <AppButton text="Übung zuweisen" variante="sekundaer" groesse="klein" @click="emit('zuweisen', { fach: f.fach, thema: f.thema, name: themaName(f.thema) })" />
        </div>
      </details>
      <AppButton v-if="!alleFehler && fehler.length > 6" :text="`Alle ${fehler.length} zeigen`" variante="sekundaer" groesse="klein" @click="alleFehler = true" />
    </div>

    <AppModal v-model:offen="fensterOffen" titel="So hat es der Schüler gesehen" breite="breit">
      <HubAufgabeAnsehen v-if="offen" :key="offen.id" :klasse-id="klasseId" :eintrag="offen" />
    </AppModal>
  </div>
</template>

<style scoped>
.uebersicht {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
}

h2,
p,
ul {
  margin: 0;
}

h2 {
  margin-bottom: var(--abstand-3);
  font-size: var(--text-gross);
}

ul {
  padding: 0;
  list-style: none;
}

.zahlen {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
  gap: var(--abstand-3);
}

.karte {
  padding: var(--abstand-4) var(--abstand-5);
  border: var(--linie-duenn) solid var(--flaeche-rand);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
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

.kartenkopf {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--abstand-3);
}

.filter {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-3);
}

.filter > * {
  min-width: 11rem;
}

.tabelle {
  margin-top: var(--abstand-2);
  font-size: var(--text-klein);
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: var(--abstand-1) var(--abstand-2);
  border-top: var(--linie-duenn) solid var(--farbe-linie);
  text-align: left;
}

summary {
  cursor: pointer;
}

.thema {
  border-top: var(--linie-duenn) solid var(--farbe-linie);
}

.thema > summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-3);
  padding: var(--abstand-2) 0;
}

.thema > summary::before {
  content: '›';
  color: var(--farbe-text-leise);
  transition: transform 0.15s;
}

.thema[open] > summary::before {
  transform: rotate(90deg);
}

.thema__inhalt {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--abstand-2);
  padding: 0 0 var(--abstand-3) var(--abstand-5);
}

.thema__inhalt ul {
  align-self: stretch;
}

li {
  display: flex;
  gap: var(--abstand-3);
  padding: var(--abstand-1) 0;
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

.marke {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-1);
  font-size: var(--text-klein);
  font-variant-numeric: tabular-nums;
}

.marke--stern {
  color: var(--farbe-muenze-dunkel);
}

.marke--besser {
  color: var(--farbe-ok);
}

.marke--schlechter {
  color: var(--farbe-fehler);
}

.aufgabe {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;
}

.aufgabe:focus-visible,
summary:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.leise {
  color: var(--farbe-text-leise);
}

.klein {
  font-size: var(--text-klein);
}
</style>

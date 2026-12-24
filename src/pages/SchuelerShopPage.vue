<script setup lang="ts">
import { tausender } from '../api/zahlAnzeige'
/* Shop: Gegenstände mit Coins kaufen. Nach dem Kauf gibt es eine grosse Feier. */
import { computed, inject, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { api, imShopAusgeblendet, KATALOG, KATEGORIEN, preisVon, shopPreiseLaden, type Gegenstand, type Kategorie, type Seltenheit } from '../api'
import { lehrpersonModus, startKey, testSchuelerId } from '../composables/testSchueler'
import { alsGesehenMarkieren } from '../composables/gesehen'
import HeldKarte from '../components/schueler/HeldKarte.vue'
import GegenstandBild from '../components/schueler/GegenstandBild.vue'
import KaufFeier from '../components/schueler/KaufFeier.vue'
import KaufFenster from '../components/schueler/KaufFenster.vue'
import MuenzeSymbol from '../components/schueler/MuenzeSymbol.vue'
import EffektProbe from '../components/schueler/EffektProbe.vue'
import SoundProbe from '../components/schueler/SoundProbe.vue'

const start = inject(startKey)

/* Im Shop gibt es diese Bereiche */
const BEREICHE: Kategorie[] = ['figur', 'fortschritt', 'hintergrund', 'rahmen', 'namen', 'effekt', 'emote', 'sound']
const tabs = KATEGORIEN.filter((k) => BEREICHE.includes(k.id))
const SELTENHEIT: Record<Seltenheit, string> = { gewoehnlich: 'Gewöhnlich', selten: 'Selten', episch: 'Episch', legendaer: 'Legendär' }
const FILTER = (Object.keys(SELTENHEIT) as Seltenheit[]).map((id) => ({ id, name: SELTENHEIT[id] }))
const WORT: Partial<Record<Kategorie, string>> = { figur: 'Figuren', fortschritt: 'Fortschrittsbalken', hintergrund: 'Hintergründen', rahmen: 'Rahmen', namen: 'Namen', effekt: 'Effekten', emote: 'Emotes', sound: 'Sounds' }

const route = useRoute()
const tab = ref<Kategorie>('figur')
const filter = ref<Seltenheit | 'alle'>('alle')
/* Alle, nur die eigenen oder nur die, die man noch nicht hat */
const BESITZ_FILTER = [{ id: 'alle', name: 'Alle' }, { id: 'meine', name: 'Meine' }, { id: 'offen', name: 'Noch offen' }] as const
const besitzFilter = ref<'alle' | 'meine' | 'offen'>('alle')
const besitz = ref<Set<string>>(new Set())
const ausgeruestet = ref<Record<string, string>>({})
const kaufen = ref<Gegenstand | null>(null)
const feier = ref<Gegenstand | null>(null)
const beschaeftigt = ref(false)
const meldung = ref('')

/** Was die Klasse im Shop sieht. Was ein Kind schon hat, bleibt immer sichtbar. */
const sichtbar = ref(KATALOG)
async function laden() {
  const [stand] = await Promise.all([api.getGarderobe(testSchuelerId.value), shopPreiseLaden()])
  besitz.value = new Set(stand.besitz)
  ausgeruestet.value = { ...stand.ausruestung }
  sichtbar.value = KATALOG.filter((g) => stand.besitz.includes(g.id) || !imShopAusgeblendet(testSchuelerId.value, g.id))
  /* Aus dem Profil: «Im Shop ansehen» öffnet gleich den richtigen Bereich und den Gegenstand */
  const wunsch = typeof route.query.ansehen === 'string' ? sichtbar.value.find((g) => g.id === route.query.ansehen) : undefined
  if (wunsch && tabs.some((k) => k.id === wunsch.kategorie)) {
    tab.value = wunsch.kategorie
    kaufen.value = wunsch
  }
}
onMounted(laden)
watch(testSchuelerId, laden)

const info = computed(() => tabs.find((k) => k.id === tab.value))
const waren = computed(() =>
  sichtbar.value.filter(
    (g) =>
      g.kategorie === tab.value &&
      (filter.value === 'alle' || g.seltenheit === filter.value) &&
      (besitzFilter.value === 'alle' || (besitzFilter.value === 'meine') === besitz.value.has(g.id)),
  ).sort((a, b) => (preisVon(a) ?? Infinity) - (preisVon(b) ?? Infinity)),
)
const imBesitz = computed(() => KATALOG.filter((g) => g.kategorie === tab.value && besitz.value.has(g.id)).length)
const insgesamt = computed(() => sichtbar.value.filter((g) => g.kategorie === tab.value).length)
const zahl = (n: number) => tausender(n)
/** Preis oder «–», solange er nicht geladen ist */
const preisText = (n: number | null) => (n === null ? '–' : zahl(n))
/** Reichen die Coins? Sonst ist der Preis-Knopf ruhig statt türkis. */
const reicht = (g: Gegenstand) => lehrpersonModus.value || (start?.value?.schueler.coins ?? 0) >= (preisVon(g) ?? Infinity)
const hochFormat = computed(() => tab.value === 'figur' || tab.value === 'rahmen')

const zaehlerText = computed(() => {
  const g = feier.value
  if (!g) return ''
  const gesamt = sichtbar.value.filter((x) => x.kategorie === g.kategorie).length
  const habe = KATALOG.filter((x) => x.kategorie === g.kategorie && besitz.value.has(x.id)).length
  return `${habe} von ${gesamt} ${WORT[g.kategorie] ?? ''} gesammelt`
})

async function neuLaden() {
  if (start) start.value = await api.getSchuelerStart(testSchuelerId.value)
  await laden()
}

async function jetztKaufen() {
  const g = kaufen.value
  if (!g || beschaeftigt.value) return
  beschaeftigt.value = true
  meldung.value = ''
  const r = await api.kaufeGegenstand(testSchuelerId.value, g.id, lehrpersonModus.value)
  beschaeftigt.value = false
  if (!r) {
    meldung.value = 'Das hat nicht geklappt: Entweder reichen die Coins nicht oder du hast es schon.'
    kaufen.value = null
    return
  }
  kaufen.value = null
  await neuLaden()
  feier.value = g
}

async function ausruesten(g: Gegenstand) {
  const neu = await api.ruesteAus(testSchuelerId.value, g.kategorie, g.id)
  if (!neu) return
  alsGesehenMarkieren(g.id)
  await neuLaden()
}
async function zuruecksetzen() {
  await api.setzeAusruestungZurueck(testSchuelerId.value)
  await neuLaden()
}
async function ausruestenAusFenster() {
  const g = kaufen.value
  kaufen.value = null
  if (g) await ausruesten(g)
}
async function feierAusruesten() {
  const g = feier.value
  feier.value = null
  if (g && g.kategorie !== 'emote') await ausruesten(g)
}
</script>

<template>
  <section v-if="start" class="shop">
    <HeldKarte :start="start" />
    <div class="titelzeile">
      <h1>Shop</h1>
      <div class="reiter" role="tablist" aria-label="Bereiche des Shops">
        <button v-for="k in tabs" :id="`shop-${k.id}`" :key="k.id" type="button" role="tab" class="reiter__eintrag" :class="{ 'reiter__eintrag--aktiv': tab === k.id }" :aria-selected="tab === k.id" @click="tab = k.id">{{ k.name }}</button>
      </div>
    </div>

    <div role="tabpanel" :aria-labelledby="`shop-${tab}`" class="feld">
      <div class="filterzeile">
        <div class="wahl" role="group" aria-label="Nach Besitz filtern">
          <button v-for="f in BESITZ_FILTER" :key="f.id" type="button" class="wahl__knopf" :class="{ 'wahl__knopf--aktiv': besitzFilter === f.id }" :aria-pressed="besitzFilter === f.id" @click="besitzFilter = f.id">{{ f.name }}</button>
        </div>
        <!-- Nochmals antippen zeigt wieder alle -->
        <div class="filter" role="group" aria-label="Nach Seltenheit filtern">
          <button v-for="f in FILTER" :key="f.id" type="button" class="chip" :class="[`chip--${f.id}`, { 'chip--aktiv': filter === f.id }]" :aria-pressed="filter === f.id" @click="filter = filter === f.id ? 'alle' : f.id"><span class="punkt" />{{ f.name }}</button>
        </div>
        <span class="zaehler">{{ imBesitz }} von {{ insgesamt }} im Besitz</span>
      </div>

      <p v-if="meldung" class="meldung" role="alert">{{ meldung }}</p>

      <ul v-if="waren.length" class="karten" :class="{ 'karten--hoch': hochFormat, 'karten--breit': tab === 'hintergrund' || tab === 'fortschritt' }">
        <li v-for="g in waren" :key="g.id" class="ware" :class="`ware--${g.seltenheit}`">
          <div class="ware__bild ware__bild--klick" role="button" tabindex="0" :aria-label="`${g.name} ansehen`" @click="kaufen = g" @keydown.enter="kaufen = g"><GegenstandBild :id="g.id" /></div>
          <div class="ware__text">
            <strong>{{ g.name }}</strong>
            <span class="seltenheit" :class="`seltenheit--${g.seltenheit}`">{{ SELTENHEIT[g.seltenheit] }}</span>
          </div>
          <SoundProbe v-if="g.kategorie === 'sound' && g.quelle !== 'basis'" :id="g.id" class="ware__probe" />
          <EffektProbe v-if="g.kategorie === 'effekt' && g.quelle !== 'basis'" :id="g.id" class="ware__probe" />
          <button v-if="!besitz.has(g.id)" type="button" class="knopf" :class="{ 'knopf--rand': !reicht(g) }" :aria-label="`${g.name} kaufen`" @click="kaufen = g"><MuenzeSymbol :size="26" />{{ lehrpersonModus ? 'Gratis' : preisText(preisVon(g)) }}</button>
          <span v-else-if="ausgeruestet[g.kategorie] === g.id" class="knopf knopf--rand knopf--aktiv"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>Ausgerüstet</span>
          <button v-else-if="g.kategorie !== 'emote'" type="button" class="knopf knopf--rand" @click="ausruesten(g)">Ausrüsten</button>
          <span v-else class="knopf knopf--besitz">Im Besitz</span>
        </li>
      </ul>
      <p v-else class="leer">{{ filter === 'alle' && besitzFilter === 'alle' ? 'Bald mehr.' : 'Hier ist nichts mit dieser Auswahl.' }}</p>
      <button type="button" class="zurueck" @click="zuruecksetzen">Alles auf Basis zurücksetzen</button>
      <p v-if="info && waren.length" class="leer">{{ info.name }} kaufst du mit Coins. Coins verdienst du beim Üben.<template v-if="tab === 'emote'"> Im Live-Quiz schickst du sie auf die Tafel.</template></p>
    </div>

    <KaufFenster v-if="kaufen" :gegenstand="kaufen" :start="start" :gratis="lehrpersonModus" :beschaeftigt="beschaeftigt" :im-besitz="besitz.has(kaufen.id)" :ausgeruestet="ausgeruestet[kaufen.kategorie] === kaufen.id" @zu="kaufen = null" @kaufen="jetztKaufen" @ausruesten="ausruestenAusFenster" />
    <KaufFeier v-if="feier" :seltenheit="feier.seltenheit" :pille="SELTENHEIT[feier.seltenheit]" :name="feier.name" :text="zaehlerText" :knopf="feier.kategorie === 'emote' ? 'Weiter' : 'Jetzt ausrüsten'" :form="['hintergrund', 'fortschritt', 'namen'].includes(feier.kategorie) ? 'breit' : feier.kategorie === 'rahmen' ? 'rahmen' : feier.kategorie === 'figur' ? 'hoch' : 'quadrat'" @zu="feier = null" @weiter="feierAusruesten">
      <GegenstandBild :id="feier.id" lebt />
    </KaufFeier>
  </section>
</template>

<style scoped>
.shop { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.titelzeile { display: flex; align-items: flex-end; gap: 28px; border-bottom: 1px solid var(--sammlung-rand); flex-wrap: wrap; }
.titelzeile h1 { margin: 0 0 12px; font-size: 34px; font-weight: 800; }
.reiter { display: flex; gap: 2px; overflow-x: auto; scrollbar-width: none; min-width: 0; }
.reiter::-webkit-scrollbar { display: none; }
.reiter__eintrag { flex: none; padding: 14px 16px; border: 0; border-bottom: 3px solid transparent; margin-bottom: -1px; background: none; color: var(--farbe-text-leise); font: inherit; font-weight: 600; cursor: pointer; }
.reiter__eintrag:hover { color: var(--farbe-text); }
.reiter__eintrag--aktiv { color: var(--farbe-text); border-bottom-color: var(--farbe-akzent); }
.reiter__eintrag:focus-visible, .chip:focus-visible, .knopf:focus-visible { outline: 2px solid var(--farbe-fokus); outline-offset: 2px; }
.feld { display: flex; flex-direction: column; gap: 16px; }
.filterzeile { display: flex; align-items: center; gap: 12px 22px; flex-wrap: wrap; }
.wahl { display: flex; gap: 4px; padding: 4px; border-radius: var(--stein-radius); background: var(--quest-rille); }
.wahl__knopf { padding: 8px 18px; border: 0; border-radius: 6px; background: none; color: var(--farbe-text-leise); font: inherit; font-size: 15px; font-weight: 700; white-space: nowrap; cursor: pointer; }
.wahl__knopf--aktiv { background: var(--farbe-text-hell); color: var(--farbe-seite); }
.wahl__knopf:focus-visible { outline: 2px solid var(--farbe-fokus); outline-offset: 2px; }
.filter { display: flex; gap: 8px; flex-wrap: wrap; }
.chip { display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px; border-radius: 8px; border: 0; background: var(--stein-ruhig); box-shadow: 0 3px 0 var(--stein-ruhig-kante); color: var(--farbe-text); font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.chip--aktiv { background: var(--farbe-text-hell); color: var(--farbe-seite); }
.punkt { width: 9px; height: 9px; border-radius: 50%; background: var(--seltenheit-gewoehnlich); }
.chip--selten .punkt { background: var(--seltenheit-selten); }
.chip--episch .punkt { background: var(--seltenheit-episch); }
.chip--legendaer .punkt { background: var(--seltenheit-legendaer); }
.zaehler { margin-left: auto; color: var(--farbe-text-leise); font-weight: 600; font-size: 14px; }
.meldung { margin: 0; color: var(--aufg-falsch-2); font-weight: 600; }
.karten { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 16px; }
.ware { display: flex; flex-direction: column; border-radius: var(--stein-radius); overflow: hidden; background: var(--sammlung-karte); border: 0; border-top: 4px solid var(--seltenheit-gewoehnlich); box-shadow: var(--karte-schatten); transition: transform 180ms ease, box-shadow 180ms ease; }
.ware:hover { transform: translateY(-3px); }
.ware--selten { border-top-color: var(--seltenheit-selten); }
.ware--episch { border-top-color: var(--seltenheit-episch); }
.ware--legendaer { border-top-color: var(--seltenheit-legendaer); }
.ware__bild--klick { cursor: pointer; }
.ware__bild { position: relative; aspect-ratio: 4 / 3; overflow: hidden; }
.ware__bild :deep(.bild) { position: absolute; inset: 0; }
.karten--hoch .ware__bild { aspect-ratio: 3 / 4; }
.karten--breit { grid-template-columns: repeat(auto-fill, minmax(420px, 1fr)); }
.karten--breit .ware__bild { aspect-ratio: 3 / 1; }
.ware__text { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 12px 12px 12px; text-align: center; }
.ware__text strong { font-size: 22px; }
.seltenheit { font-size: 14px; font-weight: 700; color: var(--seltenheit-gewoehnlich); }
.seltenheit--selten { color: var(--seltenheit-selten); }
.seltenheit--episch { color: var(--seltenheit-episch); }
.seltenheit--legendaer { color: var(--seltenheit-legendaer); }
.zurueck { align-self: center; margin: 4px 0; padding: 10px 18px; border-radius: var(--stein-radius); border: 0; background: var(--knopf-kopf-flaeche); box-shadow: var(--knopf-kopf-schatten); color: var(--farbe-text-hell); font: inherit; font-weight: 700; cursor: pointer; }
.knopf { margin: 0 16px 16px; min-height: 50px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: 0; border-radius: var(--stein-radius); background: var(--aufg-knopf-flaeche); color: var(--aufg-knopf-text); font: inherit; font-size: 18px; font-weight: 800; cursor: pointer; box-shadow: var(--aufg-knopf-schatten); }
.ware__probe { margin: 6px 16px; }
.knopf:active { transform: translateY(2px); box-shadow: 0 2px 0 var(--sammlung-knopf-kante); }
.knopf--rand { background: var(--knopf-kopf-flaeche); color: var(--farbe-text-hell); box-shadow: var(--knopf-kopf-schatten); }
.knopf--aktiv { background: none; box-shadow: inset 0 0 0 2px var(--sammlung-aktiv); color: var(--sammlung-aktiv); cursor: default; }
.knopf--besitz { background: none; box-shadow: none; color: var(--farbe-text-leise); cursor: default; }
.leer { margin: 0; text-align: center; color: var(--farbe-text-leise); }
@media (max-width: 760px) {
  .karten, .karten--breit { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .karten--breit { grid-template-columns: 1fr; }
  .titelzeile { gap: 0; }
  .titelzeile h1 { font-size: 28px; margin-bottom: 4px; }
}
@media (max-width: 760px) {
  /* Auf dem Handy: alle Reiter sind sichtbar (3 pro Zeile), nichts wird seitlich geschoben */
  .reiter { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; overflow: visible; border-bottom: 0; padding: 4px 0 12px; }
  .reiter__eintrag { margin: 0; padding: 11px 6px; border: 0; border-radius: 8px; text-align: center; font-size: 15px; background: var(--sammlung-karte); touch-action: manipulation; }
  .reiter__eintrag--aktiv { border-color: var(--farbe-akzent); box-shadow: inset 0 0 0 1px var(--farbe-akzent); }
  .titelzeile { border-bottom: 0; }
  .reiter { grid-template-columns: repeat(4, minmax(0, 1fr)); width: 100%; gap: 6px; }
  .reiter__eintrag { min-width: 0; padding: 11px 0; font-size: 12px; }
  .wahl { width: 100%; }
  .wahl__knopf { flex: 1; padding: 9px 4px; }
  .filter { width: 100%; gap: 6px; flex-wrap: nowrap; justify-content: space-between; }
  .chip { gap: 4px; padding: 9px 7px; font-size: 12px; }
  .zaehler { display: none; }
}
</style>

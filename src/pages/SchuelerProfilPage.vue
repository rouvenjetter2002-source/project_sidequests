<script setup lang="ts">
/* Profil = Sammlung (Garderobe): oben die Vorschau, darunter Reiter mit allem, was man ausrüsten kann. */
import { computed, inject, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { hintergrundBilder } from '../assets/design'
import { api, darstellung, KATALOG, KATEGORIEN, type Ausruestung, type Gegenstand, type Kategorie, type Seltenheit } from '../api'
import { startKey, testSchuelerId } from '../composables/testSchueler'
import { alsGesehenMarkieren, gesehen, gesehenLaden } from '../composables/gesehen'
import { kindKey } from '../composables/angemeldetesKind'
import PasswortAendern from '../components/schueler/PasswortAendern.vue'
import AbzeichenMedaille from '../components/schueler/AbzeichenMedaille.vue'
import GegenstandBild from '../components/schueler/GegenstandBild.vue'
import HeldKarte from '../components/schueler/HeldKarte.vue'
import RaengeAuswahl from '../components/schueler/RaengeAuswahl.vue'
import LeerFeld from '../components/schueler/LeerFeld.vue'
import KaufFenster from '../components/schueler/KaufFenster.vue'

const start = inject(startKey)
/** Nur echte, angemeldete Kinder können ihr Passwort ändern (nicht die Beispiel-Kinder) */
const kind = inject(kindKey, ref(null))

const gespeichert = ref<Ausruestung | null>(null)
/** Was gerade angeprobiert wird (noch nicht gespeichert) */
const anprobe = ref<Ausruestung | null>(null)
const besitz = ref<Set<string>>(new Set())
const tab = ref<Kategorie>('figur')
const filter = ref<Seltenheit | 'alle'>('alle')

async function laden() {
  const stand = await api.getGarderobe(testSchuelerId.value)
  gespeichert.value = stand.ausruestung
  anprobe.value = { ...stand.ausruestung }
  besitz.value = new Set(stand.besitz)
  gesehenLaden(String(testSchuelerId.value), KATALOG.filter((g) => g.quelle === 'basis').map((g) => g.id))
}
onMounted(laden)
watch(testSchuelerId, laden)

/** Startseite und Aufgabenseite lesen die Ausrüstung beim Laden der Startdaten */
async function startNeuLaden() {
  if (start) start.value = await api.getSchuelerStart(testSchuelerId.value)
}

const look = computed(() => (anprobe.value ? darstellung(anprobe.value) : null))
/** Beim Anprobieren zeigt die Karte den gewählten Rahmen; wurde nie einer gewählt, bleibt der Rahmen des Kindes */
const rahmenAnprobe = () => {
  const r = anprobe.value?.rahmen
  if (!r || (r === 'rahmen-keiner' && gespeichert.value?.rahmen === r)) return start?.value?.schueler.rahmen ?? null
  return r.replace('rahmen-', '')
}
const vorschauStart = computed(() => {
  if (!start?.value || !look.value) return null
  return { ...start.value, schueler: { ...start.value.schueler, figur: look.value.figur, hintergrund: look.value.hintergrund, rahmen: rahmenAnprobe() } }
})

const geaendert = computed(() => !!anprobe.value && !!gespeichert.value && KATEGORIEN.some((k) => anprobe.value![k.id] !== gespeichert.value![k.id]))
const istBasis = computed(() => !!gespeichert.value && KATEGORIEN.every((k) => gespeichert.value![k.id] === BASIS(k.id)))
const BASIS = (k: Kategorie) => KATALOG.find((g) => g.kategorie === k && g.quelle === 'basis')?.id ?? ''

/** Hintergründe ohne Bilddatei werden (noch) nicht gezeigt */
const hatBild = (g: Gegenstand) => g.kategorie !== 'hintergrund' || g.quelle === 'basis' || !!hintergrundBilder[g.id.slice('hintergrund-'.length)]

const gegenstaende = computed(() => {
  const liste = KATALOG.filter((g) => hatBild(g) && g.kategorie === tab.value && (filter.value === 'alle' || g.seltenheit === filter.value))
  /* Basis zuerst */
  return [...liste].sort((a, b) => Number(b.quelle === 'basis') - Number(a.quelle === 'basis'))
})
const tabInfo = computed(() => KATEGORIEN.find((k) => k.id === tab.value)!)
const zaehlung = (k: Kategorie) => {
  const alle = KATALOG.filter((g) => hatBild(g) && g.kategorie === k)
  return { besitz: alle.filter((g) => besitz.value.has(g.id)).length, alle: alle.length }
}
const zaehlerTab = computed(() => zaehlung(tab.value))

const SELTENHEIT: Record<Seltenheit, string> = { gewoehnlich: 'Gewöhnlich', selten: 'Selten', episch: 'Episch', legendaer: 'Legendär' }
const FILTER: { id: Seltenheit | 'alle'; name: string }[] = [{ id: 'alle', name: 'Alle' }, ...(Object.keys(SELTENHEIT) as Seltenheit[]).map((id) => ({ id, name: SELTENHEIT[id] }))]
const markeText = (g: Gegenstand) => SELTENHEIT[g.seltenheit]
const router = useRouter()
const imShopAnsehen = (g: Gegenstand) => router.push({ path: '/schueler/shop', query: { ansehen: g.id } })
const gesperrtText = (g: Gegenstand) => (g.quelle === 'lootbox' ? 'In Loot-Box' : 'Im Shop')

/** Klick auf ein Bild: Vorschau-Fenster wie im Shop, nur ohne «Kaufen» */
const ansehen = ref<Gegenstand | null>(null)
watch(tab, () => (ansehen.value = null))
async function ausruestenAusFenster() {
  const g = ansehen.value
  ansehen.value = null
  if (g) await ausruesten(g)
}

/** «Neu»-Pünktchen: besessen, aber noch nie angeklickt */
const istNeu = (g: Gegenstand) => g.kategorie !== 'abzeichen' && besitz.value.has(g.id) && !gesehen.value.has(g.id)
const neuInBereich = (k: Kategorie) => KATALOG.some((g) => g.kategorie === k && istNeu(g))

function klickBild(g: Gegenstand) {
  alsGesehenMarkieren(g.id)
  ansehen.value = g
}
/** Rang-Schild für die Karte wählen (nur Ränge, die man besitzt, sind anklickbar) */
async function rangWaehlen(id: string) {
  const neu = await api.ruesteAus(testSchuelerId.value, 'rang', id)
  if (!neu || !anprobe.value) return
  gespeichert.value = neu
  anprobe.value = { ...anprobe.value, rang: id }
  await startNeuLaden()
}
async function ausruesten(g: Gegenstand) {
  alsGesehenMarkieren(g.id)
  const neu = await api.ruesteAus(testSchuelerId.value, g.kategorie, g.id)
  if (!neu || !anprobe.value) return
  gespeichert.value = neu
  anprobe.value = { ...anprobe.value, [g.kategorie]: g.id }
  await startNeuLaden()
}
async function alleAusruesten() {
  if (!anprobe.value || !gespeichert.value) return
  let stand: Ausruestung | null = gespeichert.value
  for (const k of KATEGORIEN) {
    if (anprobe.value[k.id] !== gespeichert.value[k.id]) stand = (await api.ruesteAus(testSchuelerId.value, k.id, anprobe.value[k.id])) ?? stand
  }
  gespeichert.value = stand
  await startNeuLaden()
}
function verwerfen() {
  if (gespeichert.value) anprobe.value = { ...gespeichert.value }
}
async function zuruecksetzen() {
  const basis = await api.setzeAusruestungZurueck(testSchuelerId.value)
  gespeichert.value = basis
  anprobe.value = { ...basis }
  await startNeuLaden()
}
</script>

<template>
  <template v-if="vorschauStart && look">
    <HeldKarte :start="vorschauStart" />

    <section class="abschnitt abschnitt--sammlung" aria-labelledby="sammlung-titel">
      <div class="titelzeile">
        <h2 id="sammlung-titel">Sammlung</h2>
        <div class="reiter" role="tablist" aria-label="Bereiche der Sammlung">
          <button v-for="k in KATEGORIEN" :id="`reiter-${k.id}`" :key="k.id" type="button" role="tab" class="reiter__eintrag" :class="{ 'reiter__eintrag--aktiv': tab === k.id }" :aria-selected="tab === k.id" @click="tab = k.id">
            {{ k.name }}<span v-if="neuInBereich(k.id)" class="neu-punkt" role="img" aria-label="Neu" />
          </button>
        </div>
      </div>

      <div class="sammlung">
      <div role="tabpanel" :aria-labelledby="`reiter-${tab}`" class="feld">
        <RaengeAuswahl v-if="tab === 'rang'" :gewaehlt="gespeichert?.rang ?? 'rang-standard'" @waehle="rangWaehlen" />
        <template v-else-if="tab === 'abzeichen'">
          <LeerFeld v-if="!start?.abzeichen.length" icon="abzeichen" text="Noch keine Abzeichen" />
          <div v-else class="abzeichen"><AbzeichenMedaille v-for="a in start.abzeichen" :key="a.id" :abzeichen="a" /></div>
        </template>
        <template v-else>
          <div class="filterzeile">
            <div class="filter" role="group" aria-label="Nach Seltenheit filtern">
              <button v-for="f in FILTER" :key="f.id" type="button" class="chip" :class="[`chip--${f.id}`, { 'chip--aktiv': filter === f.id }]" :aria-pressed="filter === f.id" @click="filter = f.id">
                <span v-if="f.id !== 'alle'" class="punkt" />{{ f.name }}
              </button>
            </div>
            <span class="zaehler">{{ zaehlerTab.besitz }} von {{ zaehlerTab.alle }} im Besitz</span>
          </div>

          <p v-if="tab === 'fortschritt'" class="hinweis">Klicke auf «Weg» oder «Leiste», dann siehst du die Aufgabenseite mit deiner Figur und deinem Hintergrund.</p>
          <ul class="karten" :class="{ 'karten--hoch': tab === 'figur', 'karten--breit': tab === 'hintergrund' || tab === 'fortschritt' }">
            <li v-for="g in gegenstaende" :key="g.id" class="gegenstand" :class="[`gegenstand--${g.seltenheit}`, { 'gegenstand--anprobe': anprobe?.[g.kategorie] === g.id, 'gegenstand--gesperrt': !besitz.has(g.id) }]">
              <button type="button" class="gegenstand__bild" :aria-label="`${g.name} ansehen`" @click="klickBild(g)">
                <GegenstandBild :id="g.id" />
                <span v-if="istNeu(g)" class="neu-marke">Neu</span>
                <span v-if="!besitz.has(g.id)" class="schloss" aria-hidden="true">
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor" fill-opacity="0.25" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
                </span>
              </button>
              <div class="gegenstand__text">
                <strong>{{ g.name }}</strong>
                <span class="seltenheit" :class="`seltenheit--${g.seltenheit}`">{{ markeText(g) }}</span>
              </div>
              <button v-if="!besitz.has(g.id) && g.quelle !== 'lootbox'" type="button" class="knopf knopf--shop" @click="imShopAnsehen(g)">Im Shop ansehen</button>
              <span v-else-if="!besitz.has(g.id)" class="knopf knopf--rand">{{ gesperrtText(g) }}</span>
              <span v-else-if="gespeichert?.[g.kategorie] === g.id" class="knopf knopf--rand knopf--aktiv"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>Ausgerüstet</span>
              <button v-else type="button" class="knopf" @click="ausruesten(g)">Ausrüsten</button>
            </li>
          </ul>
          <p v-if="gegenstaende.length === 0" class="leer">Hier ist nichts in dieser Seltenheit.</p>
          <p v-else class="leer">{{ tabInfo.leerText }}</p>
        </template>
      </div>
      </div>

      <button type="button" class="link zurueck" :disabled="istBasis && !geaendert" @click="zuruecksetzen">Alles auf Basis zurücksetzen</button>
    </section>

    <PasswortAendern v-if="kind" class="abschnitt" />

    <KaufFenster v-if="ansehen && start" :gegenstand="ansehen" :start="start" :gratis="false" :beschaeftigt="false" nur-ansehen :im-besitz="besitz.has(ansehen.id)" :ausgeruestet="gespeichert?.[ansehen.kategorie] === ansehen.id" @zu="ansehen = null" @ausruesten="ausruestenAusFenster" @im-shop="imShopAnsehen(ansehen)" />

    <div v-if="geaendert" class="anprobe" role="status">
      <span>Du probierst gerade etwas an. Es ist noch nicht gespeichert.</span>
      <span class="anprobe__knoepfe">
        <button type="button" class="knopf knopf--leise" @click="verwerfen">Zurück</button>
        <button type="button" class="knopf" @click="alleAusruesten">Ausrüsten</button>
      </span>
    </div>
  </template>
</template>

<style scoped>
.abschnitt { display: flex; flex-direction: column; gap: 12px; min-width: 0; flex: 0 0 auto; }
h2 { margin: 0; font-size: var(--text-abschnitt); letter-spacing: 0; font-weight: 700; }
.kopfzeile { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.zaehler { color: var(--farbe-text-leise); font-size: var(--text-alle-kurse); font-weight: 600; }
.link { border: 0; padding: 0; background: none; font: inherit; font-size: var(--text-alle-kurse); font-weight: 600; color: var(--farbe-text-leise); cursor: pointer; }
.link:hover:not(:disabled) { color: var(--farbe-text-hell); }
.link:disabled { opacity: 0.45; cursor: default; }

.titelzeile { display: flex; align-items: center; gap: 36px; min-width: 0; border-bottom: 1px solid var(--sammlung-rand); }
.titelzeile h2 { flex: none; padding-bottom: 2px; }
.reiter { display: flex; gap: 2px; overflow-x: auto; scrollbar-width: none; min-width: 0; }
.reiter::-webkit-scrollbar { display: none; }
.reiter__eintrag { flex: none; padding: 14px 16px; border: 0; border-bottom: 3px solid transparent; margin-bottom: -1px; background: none; color: var(--farbe-text-leise); font: inherit; font-weight: 600; cursor: pointer; }
.neu-punkt { display: inline-block; width: 8px; height: 8px; margin-left: 6px; vertical-align: super; border-radius: 50%; background: var(--sammlung-neu); box-shadow: 0 0 6px var(--sammlung-neu); }
.neu-marke { position: absolute; top: 8px; right: 8px; z-index: 2; padding: 2px 8px; border-radius: 999px; background: var(--sammlung-neu); color: var(--sammlung-neu-text); font-size: 12px; font-weight: 800; letter-spacing: 0.02em; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.45); }
.reiter__eintrag:hover { color: var(--farbe-text); }
.reiter__eintrag--aktiv { color: var(--farbe-text); border-bottom-color: var(--farbe-akzent); }
.reiter__eintrag:focus-visible, .gegenstand__bild:focus-visible, .knopf:focus-visible, .link:focus-visible, .chip:focus-visible { outline: 2px solid var(--farbe-fokus); outline-offset: 2px; }

.sammlung { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
.feld { display: flex; flex-direction: column; gap: 16px; }
.filterzeile { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.filter { display: flex; gap: 8px; flex-wrap: wrap; }
.chip { display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px; border-radius: 999px; border: 1px solid var(--sammlung-rand); background: var(--sammlung-bild-flaeche); color: var(--farbe-text); font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.chip--aktiv { background: var(--farbe-text-hell); color: var(--farbe-seite); border-color: var(--farbe-text-hell); }
.punkt { width: 9px; height: 9px; border-radius: 50%; background: var(--seltenheit-gewoehnlich); }
.chip--selten .punkt { background: var(--seltenheit-selten); }
.chip--episch .punkt { background: var(--seltenheit-episch); }
.chip--legendaer .punkt { background: var(--seltenheit-legendaer); }

.karten { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 16px; }
.gegenstand { display: flex; flex-direction: column; border-radius: var(--radius-karte); overflow: hidden; background: var(--sammlung-karte); border: 1px solid var(--sammlung-rand); border-top: 3px solid var(--seltenheit-gewoehnlich); box-shadow: var(--karte-schatten); }
.gegenstand--selten { border-top-color: var(--seltenheit-selten); }
.gegenstand--episch { border-top-color: var(--seltenheit-episch); }
.gegenstand--legendaer { border-top-color: var(--seltenheit-legendaer); }
.gegenstand--anprobe { outline: 2px solid var(--sammlung-anprobe); outline-offset: -2px; }
.gegenstand--gesperrt .gegenstand__bild :deep(.bild) { opacity: 0.45; }
.schloss { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); display: flex; align-items: center; justify-content: center; width: 64px; height: 64px; border-radius: 50%; background: rgba(8, 12, 22, 0.78); border: 2px solid var(--farbe-text-leise); color: var(--farbe-text); pointer-events: none; }
.gegenstand__bild :deep(.bild) { position: absolute; inset: 0; }
.gegenstand__bild { position: relative; overflow: hidden; display: block; aspect-ratio: 4 / 3; width: 100%; padding: 0; border: 0; cursor: pointer; background: none; }
.karten--hoch .gegenstand__bild { aspect-ratio: 3 / 4; }
/* Hintergründe sind Querformat (3 : 1) und werden ganz gezeigt, zwei nebeneinander */
.karten--breit { grid-template-columns: repeat(auto-fill, minmax(420px, 1fr)); }
.karten--breit .gegenstand__bild { aspect-ratio: 3 / 1; }
.gegenstand__bild:disabled { cursor: default; }
.gegenstand__text { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 14px 12px 8px; text-align: center; }
.gegenstand__text strong { font-size: 20px; }
.seltenheit { font-size: 13px; font-weight: 700; color: var(--seltenheit-gewoehnlich); }
.seltenheit--selten { color: var(--seltenheit-selten); }
.seltenheit--episch { color: var(--seltenheit-episch); }
.seltenheit--legendaer { color: var(--seltenheit-legendaer); }
.gegenstand > .knopf { margin: 6px 14px 14px; }

.knopf { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 11px 16px; border-radius: var(--radius-klein); border: 0; background: linear-gradient(180deg, var(--farbe-akzent), var(--farbe-akzent-dunkel)); box-shadow: 0 3px 0 var(--sammlung-knopf-kante); color: var(--farbe-auf-akzent); font: inherit; font-weight: 700; font-size: 15px; cursor: pointer; }
.knopf:active { transform: translateY(2px); box-shadow: 0 1px 0 var(--sammlung-knopf-kante); }
.knopf--leise { background: none; box-shadow: none; border: 1px solid var(--sammlung-rand); color: var(--farbe-text-leise); }
.knopf--rand { background: none; box-shadow: none; border: 1px solid var(--sammlung-rand); color: var(--farbe-text-leise); cursor: default; }
.knopf--rand:active { transform: none; }
.knopf--shop { background: color-mix(in srgb, var(--farbe-akzent) 14%, transparent); border: 1px solid var(--farbe-akzent); box-shadow: 0 3px 0 color-mix(in srgb, var(--farbe-akzent) 35%, transparent); color: var(--farbe-akzent); transition: background 0.15s, transform 0.1s; }
.knopf--shop:hover { background: color-mix(in srgb, var(--farbe-akzent) 26%, transparent); }
.knopf--shop:active { transform: translateY(2px); box-shadow: 0 1px 0 color-mix(in srgb, var(--farbe-akzent) 35%, transparent); }
.knopf--aktiv { border-color: var(--farbe-akzent); color: var(--farbe-akzent); }
.zurueck { align-self: flex-start; margin-top: 4px; }
.leer { margin: 0; color: var(--farbe-text-leise); font-size: 14px; }
.abzeichen { display: flex; flex-wrap: wrap; gap: 16px; }

/* Beim Anprobieren bleibt der Streifen unten sichtbar */
.anprobe { position: sticky; bottom: 16px; z-index: 5; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 12px 16px; border-radius: var(--radius-karte); border: 1px solid var(--sammlung-anprobe); background: var(--karte-flaeche); box-shadow: var(--karte-schatten); font-size: 15px; }
.anprobe__knoepfe { display: flex; gap: 8px; }

@media (max-width: 760px) {
  .titelzeile { flex-direction: column; align-items: stretch; gap: 0; border-bottom: 0; }
  .reiter { border-bottom: 1px solid var(--sammlung-rand); }
  .karten { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .karten--breit { grid-template-columns: minmax(0, 1fr); }
  .gegenstand__text strong { font-size: 17px; }
  .anprobe { bottom: calc(var(--hoehe-menue-handy) + 12px); }
}
.hinweis { margin: 0; color: var(--farbe-text-leise); font-size: 15px; }
.fenster { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(0, 0, 0, 0.7); }
.fenster__box { display: flex; flex-direction: column; gap: 12px; box-sizing: border-box; width: min(1200px, 100%); max-height: 100%; overflow: auto; padding: 16px; border-radius: var(--radius-karte); border: 1px solid var(--sammlung-rand); background: var(--karte-flaeche); box-shadow: var(--karte-schatten); }
.fenster__kopf { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
@media (max-width: 760px) {
  /* Auf dem Handy: alle Reiter sind sichtbar (3 pro Zeile), nichts wird seitlich geschoben */
  .reiter { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; overflow: visible; border-bottom: 0; padding: 4px 0 12px; }
  .reiter__eintrag { margin: 0; padding: 11px 6px; border: 1px solid var(--sammlung-rand); border-radius: var(--radius-rund); text-align: center; font-size: 15px; background: var(--sammlung-karte); touch-action: manipulation; }
  .reiter__eintrag--aktiv { border-color: var(--farbe-akzent); box-shadow: inset 0 0 0 1px var(--farbe-akzent); }
  .titelzeile { border-bottom: 0; }
}
</style>

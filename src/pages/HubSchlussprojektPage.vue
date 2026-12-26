<script setup lang="ts">
/*
  Lehrer-Hub: «Schlussprojekt» im eigenen Kurs. Projektanmeldungen und Standortbestimmungen prüfen,
  Kriterienraster ausfüllen und sehen, welches Material es braucht. Die Datenbank gibt das nur der Lehrperson dieses Kurses.
*/
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import {
  anmeldungPapier, blattText, blattWahl, KRITERIEN_ANZAHL, PLAN_TEXTE, projektBeurteilen, projektEntscheiden, projektHub, projektSchalten, RASTER_MAX, punkteAnzahl, punkteTotal,
  rasterFuerBlatt, standortPapier, type KriteriumId, type ProjektBlattArt, type ProjektHub, type ProjektPerson, type ProjektPunkte,
} from '../api'
import HubLaden from '../components/hub/HubLaden.vue'
import AppButton from '../components/ui/AppButton.vue'
import AppPillGroup from '../components/ui/AppPillGroup.vue'
import AppIcon from '../icons/AppIcon.vue'
import PuDruck from '../components/schlussprojekt/PuDruck.vue'
import PuPapier from '../components/schlussprojekt/PuPapier.vue'
import PuRaster from '../components/schlussprojekt/PuRaster.vue'
import { useAuffrischen } from '../composables/auffrischen'
import { alsSchuelerAnsehen } from '../composables/testSchueler'
import { farbKlasse, farbStil } from '../api'

const route = useRoute()
const router = useRouter()
const kursId = computed(() => String(route.params.kursId ?? ''))
type Ansicht = 'anmeldung' | 'standort' | 'beurteilung' | 'material'
const ansicht = computed(() => (route.params.ansicht || 'anmeldung') as Ansicht)
const REITER: { id: Ansicht; titel: string }[] = [{ id: 'anmeldung', titel: 'Projektanmeldungen' }, { id: 'standort', titel: 'Standortbestimmungen' }, { id: 'beurteilung', titel: 'Beurteilungen' }, { id: 'material', titel: 'Material' }]
const titel = computed(() => REITER.find((r) => r.id === ansicht.value)!.titel)
const pfad = (a: Ansicht) => `/lehrperson/kurse/${kursId.value}/schlussprojekt${a === 'anmeldung' ? '' : `/${a}`}`

const hub = ref<ProjektHub | null>(null)
const geladen = ref(false)
const ladeFehler = ref('')
/** Fehler bei einem Knopf */
const fehler = ref('')
const laeuft = ref(false)

async function laden(leise = false) {
  try {
    const neu = await projektHub(kursId.value)
    if (leise && (laeuft.value || offen.value)) return
    hub.value = neu
    ladeFehler.value = ''
  } catch (e) {
    if (!leise) ladeFehler.value = e instanceof Error ? e.message : 'Das konnte nicht geladen werden.'
  }
  geladen.value = true
}
watch(kursId, () => { hub.value = null; geladen.value = false; void laden() }, { immediate: true })
useAuffrischen(() => laden(true), 30_000)

async function tun(was: () => Promise<unknown>): Promise<boolean> {
  if (laeuft.value) return false
  laeuft.value = true
  fehler.value = ''
  try {
    await was()
    const neu = await projektHub(kursId.value)
    if (neu) hub.value = neu
    return true
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
    return false
  } finally {
    laeuft.value = false
  }
}

/* ---------- Wer ist offen? Steht in der Adresse, damit «Zurück» im Browser stimmt ---------- */
const personId = computed(() => (typeof route.query.wer === 'string' ? route.query.wer : ''))
const person = computed(() => hub.value?.personen.find((p) => p.id === personId.value))
const oeffnen = (p: ProjektPerson) => router.push({ path: pfad(ansicht.value), query: { ...route.query, wer: p.id } })
const nr = computed<1 | 2>(() => (route.query.nr === '2' ? 2 : 1))
const nrWaehlen = (n: 1 | 2) => router.replace({ path: pfad('standort'), query: n === 2 ? { nr: '2' } : {} })
const alle = () => router.push({ path: pfad(ansicht.value), query: ansicht.value === 'standort' && nr.value === 2 ? { nr: '2' } : {} })
const wer = (p: ProjektPerson) => [p.name, p.klasse].filter(Boolean).join(', ')
const vorname = (p: ProjektPerson) => (p.test ? 'dir (Test)' : p.name.split(' ').slice(0, -1).join(' ') || p.name)
const mehrereKlassen = computed(() => new Set(hub.value?.personen.filter((p) => !p.test).map((p) => p.klasse)).size > 1)

/* ---------- Anmeldungen und Standortbestimmungen ---------- */
const art = computed<ProjektBlattArt>(() => (ansicht.value === 'standort' ? (nr.value === 2 ? 'standort2' : 'standort1') : 'anmeldung'))
const istStandort = computed(() => ansicht.value === 'standort')
const frei = computed(() => (nr.value === 2 ? hub.value?.standort2 : hub.value?.standort1) ?? false)
const blatt = computed(() => person.value?.blaetter[art.value])
interface Stand { text: string; art: '' | 'ok' | 'warn' | 'nein' }
function blattStand(p: ProjektPerson): Stand {
  const s = p.blaetter[art.value]?.stand ?? 'entwurf'
  if (s === 'eingereicht') return { text: 'Zu prüfen', art: 'warn' }
  if (s === 'genehmigt') return { text: istStandort.value ? 'In Ordnung' : 'Genehmigt', art: 'ok' }
  if (s === 'zurueck') return { text: istStandort.value ? 'Zurückgegeben' : 'Nicht genehmigt', art: 'nein' }
  return { text: istStandort.value && !frei.value ? 'Gesperrt' : 'Noch nicht eingereicht', art: '' }
}
const wartet = (a: ProjektBlattArt) => hub.value?.personen.filter((p) => p.blaetter[a]?.stand === 'eingereicht').length ?? 0
const unterzeile = computed(() => {
  if (ansicht.value === 'beurteilung') return 'Tippe einen Namen an und fülle das Raster aus'
  const n = wartet(art.value)
  if (istStandort.value) return n ? `${n} ${n === 1 ? 'wartet' : 'warten'} auf dich` : frei.value ? 'Nichts zu prüfen' : 'Zuerst freigeben, dann können die Schüler schreiben'
  return n === 0 ? 'Nichts zu prüfen' : n === 1 ? '1 Anmeldung wartet auf dich' : `${n} Anmeldungen warten auf dich`
})
const projektTitel = (p: ProjektPerson) => blattText(p.blaetter.anmeldung, 'titel')
const papier = computed(() => {
  const p = person.value, b = blatt.value
  if (!p || !b) return null
  return istStandort.value ? { art: `${nr.value}. Standortbestimmung`, titel: 'Hier stehe ich heute', wer: wer(p), teile: standortPapier(b) } : { art: 'Projektanmeldung', titel: projektTitel(p), wer: wer(p), teile: anmeldungPapier(b) }
})
const kriterium = ref('')
const kommentar = ref('')
watch(() => `${ansicht.value}/${nr.value}/${personId.value}/${hub.value ? 1 : 0}`, () => {
  fehler.value = ''
  kriterium.value = blatt.value?.kriterium ?? ''
  kommentar.value = blatt.value?.stand === 'eingereicht' ? (blatt.value.rueckmeldung ?? '') : ''
}, { immediate: true })
function entscheiden(stand: 'genehmigt' | 'zurueck') {
  if (stand === 'genehmigt' && !istStandort.value && !kriterium.value.trim()) return void (fehler.value = 'Schreib noch dein Kriterium für das Produkt.')
  if (stand === 'zurueck' && !kommentar.value.trim()) return void (fehler.value = 'Schreib in die Rückmeldung, was noch fehlt.')
  void tun(() => projektEntscheiden(kursId.value, personId.value, art.value, stand, kommentar.value, kriterium.value))
}
async function neuEntscheiden() {
  const alt = blatt.value?.rueckmeldung ?? ''
  if (await tun(() => projektEntscheiden(kursId.value, personId.value, art.value, 'eingereicht'))) kommentar.value = alt
}

/* ---------- Beurteilung: Punkte antippen, wird von selbst gesichert ---------- */
const punkte = ref<ProjektPunkte>({})
const rueckmeldung = ref('')
const offen = ref(false)
const status = ref('')
let uhr: ReturnType<typeof setTimeout> | undefined
/** Für wen die Punkte im Moment im Raster stehen */
let punkteVon = ''
const freigegeben = computed(() => person.value?.beurteilung?.freigegeben ?? false)
const kannBeurteilen = (p: ProjektPerson) => p.blaetter.anmeldung?.stand === 'genehmigt'
const raster = computed(() => (person.value ? rasterFuerBlatt(person.value.blaetter.anmeldung, person.value.test ? 'dir (Test)' : vorname(person.value)) : []))
watch(() => (ansicht.value === 'beurteilung' && hub.value ? personId.value : ''), (id) => {
  if (id === punkteVon) return
  if (offen.value) void sichern()
  punkteVon = id
  punkte.value = { ...(person.value?.beurteilung?.punkte ?? {}) }
  rueckmeldung.value = person.value?.beurteilung?.rueckmeldung ?? ''
  status.value = ''
}, { immediate: true })
let sicherung: Promise<boolean> = Promise.resolve(true)
/** Immer nacheinander, damit ein älterer Stand nie einen neueren überholt */
const sichern = () => (sicherung = sicherung.then(jetztSichern))
async function jetztSichern(): Promise<boolean> {
  clearTimeout(uhr)
  if (!offen.value || !punkteVon) return true
  const [id, p, r] = [punkteVon, { ...punkte.value }, rueckmeldung.value]
  offen.value = false
  try {
    await projektBeurteilen(kursId.value, id, p, r, false)
    const x = hub.value?.personen.find((y) => y.id === id)
    if (x) x.beurteilung = { punkte: p, rueckmeldung: r, freigegeben: false }
    if (id === punkteVon && !offen.value) status.value = 'Gespeichert'
    return true
  } catch (e) {
    if (id === punkteVon) {
      offen.value = true
      status.value = ''
      fehler.value = e instanceof Error ? e.message : 'Nicht gespeichert.'
      uhr = setTimeout(sichern, 5000)
    }
    return false
  }
}
function geaendert() {
  offen.value = true
  fehler.value = ''
  status.value = 'Wird gespeichert …'
  clearTimeout(uhr)
  uhr = setTimeout(sichern, 700)
}
function punkt(id: KriteriumId, wert: number) {
  const p = { ...punkte.value }
  if (p[id] === wert) delete p[id]
  else p[id] = wert
  punkte.value = p
  geaendert()
}
async function beurteilungFreigeben() {
  const n = KRITERIEN_ANZAHL - punkteAnzahl(punkte.value)
  if (n) return void (fehler.value = n === 1 ? 'Bei einem Kriterium fehlen noch die Punkte.' : `Bei ${n} Kriterien fehlen noch die Punkte.`)
  clearTimeout(uhr)
  offen.value = false
  await sicherung
  if (await tun(() => projektBeurteilen(kursId.value, personId.value, punkte.value, rueckmeldung.value, true))) status.value = ''
  else offen.value = true
}
const zurueckziehen = () => tun(() => projektBeurteilen(kursId.value, personId.value, punkte.value, rueckmeldung.value, false))
function beurteilungStand(p: ProjektPerson): Stand {
  if (!p.beurteilung) return { text: 'Offen', art: '' }
  if (p.beurteilung.freigegeben) return { text: 'Freigegeben', art: 'ok' }
  const n = punkteAnzahl(p.beurteilung.punkte)
  return n === 0 ? { text: 'Offen', art: '' } : { text: n === KRITERIEN_ANZAHL ? 'Bereit' : `${n} von ${KRITERIEN_ANZAHL} ausgefüllt`, art: 'warn' }
}
const verlassen = (e: BeforeUnloadEvent) => { if (offen.value) { void sichern(); e.preventDefault() } }
window.addEventListener('beforeunload', verlassen)
onBeforeUnmount(() => { window.removeEventListener('beforeunload', verlassen); clearTimeout(uhr) })
onBeforeRouteLeave(async () => { await sichern() })

/* ---------- Listen ---------- */
const zeilen = computed(() =>
  (hub.value?.personen ?? []).map((p) => {
    const beurteilt = ansicht.value === 'beurteilung'
    const leer = beurteilt ? !kannBeurteilen(p) && !p.beurteilung : (p.blaetter[art.value]?.stand ?? 'entwurf') === 'entwurf'
    const text = beurteilt && !kannBeurteilen(p) ? 'Projektanmeldung noch nicht genehmigt' : projektTitel(p) || 'Noch keine Anmeldung'
    return { p, leer, text, stand: beurteilt ? beurteilungStand(p) : blattStand(p) }
  }),
)
const material = computed(() =>
  (hub.value?.personen ?? []).map((p) => ({
    p,
    praes: blattWahl(p.blaetter.praesentation),
    ausst: [...blattWahl(p.blaetter.ausstellung), ...PLAN_TEXTE.filter((t) => blattText(p.blaetter.ausstellung, t.feld).trim()).map((t) => `${t.kurz}: ${blattText(p.blaetter.ausstellung, t.feld).trim()}`)],
  })),
)
</script>

<template>
  <section class="pu ps" :class="hub && farbKlasse(hub.kurs.farbe)" :style="hub ? farbStil(hub.kurs.farbe) : undefined">
    <RouterLink v-if="!person" :to="`/lehrperson/kurse/${kursId}`" class="zurueck"><AppIcon name="winkel-links" :size="18" />{{ hub?.kurs.name ?? 'Kurs' }}</RouterLink>
    <button v-else type="button" class="zurueck" @click="alle"><AppIcon name="winkel-links" :size="18" />Alle {{ titel }}</button>

    <HubLaden v-if="!geladen" text="Wird geladen …" />
    <p v-else-if="ladeFehler" class="meldung" role="alert"><AppIcon name="warnung" :size="18" />{{ ladeFehler }}</p>
    <p v-else-if="!hub" class="leise">Diese Seite gibt es nicht.</p>

    <!-- Übersicht -->
    <template v-else-if="!person">
      <div class="oben">
        <h1>Schlussprojekt</h1>
        <AppButton text="Als Schüler ansehen" icon="auge" variante="sekundaer" @click="alsSchuelerAnsehen(`/schueler/schlussprojekt/${kursId}`)" />
      </div>
      <div class="karte schalter">
        <div><strong>{{ hub.schuelerAn ? 'Für deine Schüler sichtbar' : 'Nur du siehst das Schlussprojekt' }}</strong><span>{{ hub.schuelerAn ? 'Alle Klassen mit diesem Kurs sehen es bei «Lernen».' : 'Schalte es ein, wenn deine Schüler damit arbeiten sollen.' }}</span></div>
        <AppButton :text="hub.schuelerAn ? 'Wieder ausblenden' : 'Für Schüler einschalten'" :variante="hub.schuelerAn ? 'sekundaer' : 'primaer'" :gesperrt="laeuft" @click="tun(() => projektSchalten(kursId, 'schueler', !hub!.schuelerAn))" />
      </div>

      <nav class="reiter" aria-label="Unterlagen"><RouterLink v-for="r in REITER" :key="r.id" :to="pfad(r.id)" :class="{ 'reiter--an': r.id === ansicht }" :aria-current="r.id === ansicht ? 'page' : undefined">{{ r.titel }}</RouterLink></nav>

      <div class="listenkopf"><h2>{{ titel }}</h2><p>{{ ansicht === 'material' ? 'Das brauchen die Schüler für die Präsentation und die Ausstellung' : unterzeile }}</p></div>
      <template v-if="istStandort">
        <AppPillGroup :model-value="String(nr)" :optionen="[{ id: '1', label: '1. Standortbestimmung' }, { id: '2', label: '2. Standortbestimmung' }]" label="Welche Standortbestimmung?" @update:model-value="nrWaehlen($event === '2' ? 2 : 1)" />
        <div class="karte schalter">
          <div><strong>{{ frei ? 'Freigegeben' : 'Noch nicht freigegeben' }}</strong><span>{{ frei ? `Die Schüler können die ${nr}. Standortbestimmung ausfüllen.` : 'Die Schüler können noch nichts schreiben.' }}</span></div>
          <AppButton :text="frei ? 'Wieder sperren' : 'Freigeben'" :variante="frei ? 'sekundaer' : 'primaer'" :gesperrt="laeuft" @click="tun(() => projektSchalten(kursId, nr === 2 ? 'standort2' : 'standort1', !frei))" />
        </div>
      </template>
      <p v-if="fehler" class="meldung" role="alert"><AppIcon name="warnung" :size="18" />{{ fehler }}</p>

      <p v-if="!hub.personen.length" class="karte leise">Noch niemand. Hier stehen die Schüler der Klassen, die diesen Kurs haben. Probierst du selbst etwas aus, erscheint «Test (du)».</p>
      <div v-else-if="ansicht === 'material'" class="karte liste">
        <div class="mat mat--kopf"><span>Name</span><span>Präsentation</span><span>Ausstellung</span></div>
        <div v-for="m in material" :key="m.p.id" class="mat">
          <strong>{{ m.p.name }}<small v-if="mehrereKlassen && m.p.klasse">{{ m.p.klasse }}</small></strong>
          <span :class="{ leise: !m.praes.length }"><b class="handy">Präsentation: </b>{{ m.praes.join(', ') || 'Nichts gewählt' }}</span>
          <span :class="{ leise: !m.ausst.length }"><b class="handy">Ausstellung:<br /></b>{{ m.ausst.join('\n') || 'Nichts gewählt' }}</span>
        </div>
      </div>
      <div v-else class="karte liste">
        <div class="zeile zeile--kopf"><span>Name</span><span>Projekt</span><span>Stand</span></div>
        <button v-for="z in zeilen" :key="z.p.id" type="button" class="zeile" :disabled="z.leer" @click="oeffnen(z.p)">
          <strong>{{ z.p.name }}<small v-if="mehrereKlassen && z.p.klasse">{{ z.p.klasse }}</small></strong>
          <span :class="{ leise: z.leer }">{{ z.text }}</span>
          <span class="schild" :class="z.stand.art && `schild--${z.stand.art}`">{{ z.stand.text }}</span>
        </button>
      </div>
    </template>

    <!-- Kriterienraster eines Kindes -->
    <template v-else-if="ansicht === 'beurteilung'">
      <div class="listenkopf"><div class="namen"><h1>{{ person.name }}</h1><span class="schild" :class="beurteilungStand(person).art && `schild--${beurteilungStand(person).art}`">{{ beurteilungStand(person).text }}</span></div><p>{{ projektTitel(person) }}</p></div>
      <PuRaster :raster="raster" :punkte="punkte" :tippen="!freigegeben" @punkt="punkt" />
      <div class="pu-total"><span>Total</span><span>{{ punkteTotal(punkte) }} von {{ RASTER_MAX }} Punkten</span></div>
      <div class="karte entscheid">
        <template v-if="!freigegeben">
          <label class="pu-marke">Rückmeldung (freiwillig)<textarea v-model="rueckmeldung" class="pu-feld" rows="4" maxlength="2000" @input="geaendert" /></label>
          <div class="knoepfe">
            <AppButton :text="`Für ${vorname(person)} freigeben`" :gesperrt="laeuft" @click="beurteilungFreigeben" />
            <PuDruck ruhig :farbe="hub.kurs.farbe"><PuPapier art="Beurteilung" :titel="projektTitel(person)" :wer="wer(person)" :teile="[]" /><PuRaster class="druckraster" :raster="raster" :punkte="punkte" /><div class="pu-total"><span>Total</span><span>{{ punkteTotal(punkte) }} von {{ RASTER_MAX }} Punkten</span></div><PuPapier v-if="rueckmeldung.trim()" titel="Rückmeldung" class="druckraster" :teile="[{ titel: '', text: rueckmeldung }]" /></PuDruck>
            <span class="leise" role="status">{{ status || 'Vorher siehst nur du die Punkte.' }}</span>
          </div>
        </template>
        <template v-else>
          <p class="vor">{{ person.test ? 'Du siehst' : `${vorname(person)} sieht` }} die Beurteilung jetzt.<template v-if="rueckmeldung.trim()"><br /><br />Rückmeldung: {{ rueckmeldung }}</template></p>
          <div class="knoepfe">
            <AppButton text="Zurückziehen und ändern" variante="sekundaer" :gesperrt="laeuft" @click="zurueckziehen" />
            <PuDruck ruhig :farbe="hub.kurs.farbe"><PuPapier art="Beurteilung" :titel="projektTitel(person)" :wer="wer(person)" :teile="[]" /><PuRaster class="druckraster" :raster="raster" :punkte="punkte" /><div class="pu-total"><span>Total</span><span>{{ punkteTotal(punkte) }} von {{ RASTER_MAX }} Punkten</span></div><PuPapier v-if="rueckmeldung.trim()" titel="Rückmeldung" class="druckraster" :teile="[{ titel: '', text: rueckmeldung }]" /></PuDruck>
          </div>
        </template>
        <p v-if="fehler" class="hinweis" role="alert">{{ fehler }}</p>
      </div>
    </template>

    <!-- Anmeldung oder Standortbestimmung eines Kindes -->
    <template v-else>
      <div class="namen"><h1>{{ person.name }}</h1><span class="schild" :class="blattStand(person).art && `schild--${blattStand(person).art}`">{{ blattStand(person).text }}</span></div>
      <p v-if="!blatt || blatt.stand === 'entwurf'" class="leise">Hier ist noch nichts eingereicht.</p>
      <div v-else class="pu-blatt-neben">
        <PuPapier v-if="papier" v-bind="papier" />
        <aside class="karte entscheid haftet">
          <h2>Entscheid</h2>
          <template v-if="blatt.stand === 'eingereicht'">
            <label v-if="!istStandort" class="pu-marke">Dein Kriterium für das Produkt<span class="pu-hilfe">Zum Beispiel: Die Farbe ist gleichmässig aufgetragen.</span><textarea v-model="kriterium" class="pu-feld" rows="3" maxlength="500" @input="fehler = ''" /></label>
            <label class="pu-marke">Rückmeldung<textarea v-model="kommentar" class="pu-feld" rows="5" maxlength="2000" @input="fehler = ''" /></label>
            <div class="knoepfe">
              <AppButton :text="istStandort ? 'In Ordnung' : 'Genehmigen'" :gesperrt="laeuft" @click="entscheiden('genehmigt')" />
              <AppButton :text="istStandort ? 'Zurückgeben' : 'Nicht genehmigen'" variante="gefahr" :gesperrt="laeuft" @click="entscheiden('zurueck')" />
            </div>
          </template>
          <template v-else>
            <p class="vor">{{ blatt.rueckmeldung || 'Du hast keine Rückmeldung geschrieben.' }}</p>
            <div class="knoepfe"><AppButton text="Entscheid ändern" variante="sekundaer" :gesperrt="laeuft" @click="neuEntscheiden" /></div>
          </template>
          <p v-if="fehler" class="hinweis" role="alert">{{ fehler }}</p>
        </aside>
      </div>
    </template>
  </section>
</template>

<style scoped src="./hub-editor.css"></style>

<style scoped>
.ps { display: flex; flex-direction: column; gap: 20px; }
.ps h1 { font-size: 32px; line-height: 1.2; }
.ps .meldung { margin: 0; }
button.zurueck { align-self: flex-start; padding: 0; border: 0; background: none; font: inherit; font-weight: var(--gewicht-halbfett); cursor: pointer; }
.oben { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 20px; }
.karte { box-sizing: border-box; border-radius: var(--radius-flaeche); background: var(--flaeche-verlauf); box-shadow: var(--schatten-flaeche); }
p.karte { padding: 20px; line-height: 1.45; }
.schalter { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px 20px; padding: 18px 20px; }
.schalter > div { display: flex; flex-direction: column; gap: 4px; }
.schalter strong { font-size: 19px; }
.schalter span { font-size: 16px; line-height: 1.4; color: var(--farbe-text-leise); }
.reiter { display: flex; flex-wrap: wrap; gap: 8px; }
.reiter a { display: inline-flex; align-items: center; min-height: 44px; box-sizing: border-box; padding: 0 16px; border: 1px solid var(--farbe-rand); border-radius: 9px; color: var(--farbe-text-leise); font-size: 17px; font-weight: 700; text-decoration: none; }
.reiter a:hover { color: var(--farbe-text); }
.reiter .reiter--an { border-color: var(--farbe-akzent); background: var(--farbe-akzent-sanft); color: var(--farbe-akzent); }
.listenkopf { display: flex; flex-direction: column; gap: 6px; }
.listenkopf p { font-size: 17px; color: var(--farbe-text-leise); }
.namen { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; }
.liste { display: block; overflow: hidden; }
.zeile, .mat { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr) 210px; gap: 6px 16px; align-items: center; width: 100%; min-height: 60px; box-sizing: border-box; padding: 12px 20px; border: 0; border-top: 1px solid var(--farbe-linie); background: none; color: var(--farbe-text); font: inherit; font-size: 17px; line-height: 1.4; text-align: left; }
button.zeile:not(:disabled) { cursor: pointer; }
button.zeile:not(:disabled):hover { background: var(--farbe-linie); }
button.zeile:focus-visible { outline: var(--fokus-rahmen); outline-offset: -3px; }
.zeile--kopf, .mat--kopf { min-height: 0; border-top: 0; color: var(--farbe-text-leise); font-size: 15px; font-weight: 600; }
.zeile small, .mat small { display: block; font-size: 15px; font-weight: 400; color: var(--farbe-text-leise); }
.mat { grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr) minmax(0, 1.2fr); align-items: start; }
.mat span { white-space: pre-line; overflow-wrap: anywhere; }
.handy { display: none; font-weight: 600; }
.schild { justify-self: start; display: inline-flex; align-items: center; min-height: 30px; padding: 0 12px; border-radius: 8px; background: var(--pu-ruhig-1); color: var(--farbe-text-leise); font-size: 15px; font-weight: 700; white-space: nowrap; }
.schild--ok { background: var(--pu-stand-ok); color: var(--pu-an); }
.schild--warn { background: var(--farbe-warn); color: var(--farbe-auf-signal); }
.schild--nein { background: var(--pu-stand-nein); color: var(--pu-stand-nein-text); }
.entscheid { display: flex; flex-direction: column; gap: 18px; padding: 22px; }
.entscheid h2 { font-size: 22px; }
.haftet { position: sticky; top: 20px; }
.knoepfe { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-start; gap: 12px 16px; }
.hinweis { font-weight: 600; line-height: 1.4; color: var(--farbe-warn); }
.vor { font-size: 18px; line-height: 1.45; white-space: pre-line; }
.druckraster { margin-top: 16px; }
@media (max-width: 760px) {
  .ps h1 { font-size: 26px; }
  .zeile, .mat { grid-template-columns: minmax(0, 1fr); }
  .zeile--kopf, .mat--kopf { display: none; }
  .handy { display: inline; }
  .haftet { position: static; }
}
</style>

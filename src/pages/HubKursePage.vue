<script setup lang="ts">
/* Neuer Lehrer-Hub: «Kurse» – die 4 Grundkurse (fest) und die eigenen Kurse der Lehrperson */
import HubLaden from '../components/hub/HubLaden.vue'
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppAufklapp from '../components/ui/AppAufklapp.vue'
import AppButton from '../components/ui/AppButton.vue'
import AppInput from '../components/ui/AppInput.vue'
import AppModal from '../components/ui/AppModal.vue'
import FarbWaehler from '../components/ui/FarbWaehler.vue'
import HubThemaSichtbarkeit from '../components/hub/HubThemaSichtbarkeit.vue'
import AppIcon from '../icons/AppIcon.vue'
import {
  type ThemaWahl,
  api,
  EIGENE_KURSFARBEN,
  hubBegleitkursHolen,
  kursDateiLesen,
  kursImportieren,
  hubEigeneGrundkursThemen,
  festerInhalt,
  GRUNDKURSE,
  hubKursAendern,
  hubKurseLaden,
  hubKursErstellen,
  hubKursLoeschen,
  kursnameFehler,
  KURSNAME_MAX,
  type GrundkursId,
  type KursFarbWert,
  type HubKurs,
  type Thema,
  farbPunkt,
  farbHex,
  hexBereinigen,
  hubGrundkursFarbenLaden,
  hubGrundkursFarbeSetzen,
} from '../api'

/* ---------- Grundkurse mit ihren Themen ---------- */
const themen = ref<Record<string, Thema[]>>({})

async function themenLaden() {
  const listen = await Promise.all(GRUNDKURSE.map((g) => api.getThemen(g.id)))
  themen.value = Object.fromEntries(GRUNDKURSE.map((g, i) => [g.id, listen[i] ?? []]))
}

function themenText(anzahl: number): string {
  if (anzahl === 0) return 'Noch keine Themen'
  return anzahl === 1 ? '1 Thema' : `${anzahl} Themen`
}

/** Grundkurs, dessen Themen gerade im Fenster gezeigt werden */
const gezeigt = ref<(typeof GRUNDKURSE)[number] | null>(null)
const router = useRouter()
/** Eigene Themen der Lehrperson im gezeigten Grundkurs */
const eigeneThemen = ref<{ id: string; name: string; anzahlAufgaben: number }[]>([])
const eigeneLaden = ref(false)
const eigeneFehler = ref('')
watch(gezeigt, async (g) => {
  eigeneThemen.value = []
  eigeneFehler.value = ''
  if (!g) return
  eigeneLaden.value = true
  try {
    eigeneThemen.value = await hubEigeneGrundkursThemen(g.id)
  } catch (e) {
    eigeneFehler.value = e instanceof Error ? e.message : 'Das konnte nicht geladen werden.'
  } finally {
    eigeneLaden.value = false
  }
})
/** Öffnet die Themenseite der eigenen Themen dieses Grundkurses (der Begleit-Kurs wird bei Bedarf angelegt) */
async function eigeneOeffnen() {
  if (!gezeigt.value) return
  eigeneFehler.value = ''
  try {
    const id = await hubBegleitkursHolen(gezeigt.value.id)
    await router.push(`/lehrperson/kurse/${id}`)
  } catch (e) {
    eigeneFehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  }
}
const themenOffen = computed({
  get: () => gezeigt.value !== null,
  set: (offen) => {
    if (!offen) gezeigt.value = null
  },
})

/* ---------- Eigene Kurse ---------- */
const kurse = ref<HubKurs[]>([])
const laedt = ref(true)
const ladeFehler = ref('')

async function laden() {
  ladeFehler.value = ''
  try {
    kurse.value = await hubKurseLaden()
  } catch (e) {
    ladeFehler.value = e instanceof Error ? e.message : 'Die Kurse konnten nicht geladen werden.'
  } finally {
    laedt.value = false
  }
}

onMounted(() => {
  laden()
  themenLaden()
})

/* ---------- Fenster: neuer Kurs oder Kurs bearbeiten ---------- */
const fensterOffen = ref(false)
/** null = neuer Kurs, sonst der Kurs, der bearbeitet wird */
const bearbeitet = ref<HubKurs | null>(null)
const name = ref('')
/** Farbe des Kurses im Fenster: ein Name aus der Liste oder ein HEX-Code */
const farbe = ref<KursFarbWert>('tuerkis')
/** Der Farbwähler arbeitet mit HEX; so lange er nicht benutzt wird, bleibt der Farbname erhalten */
const farbeHex = computed({
  get: () => farbHex(farbe.value),
  set: (v: string) => { const h = hexBereinigen(v); if (h && h !== farbHex(farbe.value)) farbe.value = h },
})
const versucht = ref(false)
const fehler = ref('')
const laeuft = ref(false)
const loeschenFragen = ref(false)

const nameFehler = computed(() => (versucht.value ? (kursnameFehler(name.value) ?? undefined) : undefined))
const fensterTitel = computed(() => (loeschenFragen.value ? 'Kurs löschen?' : bearbeitet.value ? 'Kurs bearbeiten' : 'Neuer Kurs'))

/** Für einen neuen Kurs: die erste Farbe, die noch kein eigener Kurs hat */
function freieFarbe(): KursFarbWert {
  const benutzt = new Set(kurse.value.map((k) => k.farbe))
  return EIGENE_KURSFARBEN.find((f) => !benutzt.has(f.id))?.id ?? 'tuerkis'
}

function oeffneNeu() {
  bearbeitet.value = null
  name.value = ''
  farbe.value = freieFarbe()
  zuruecksetzen()
  fensterOffen.value = true
}

function oeffneBearbeiten(kurs: HubKurs) {
  bearbeitet.value = kurs
  name.value = kurs.name
  farbe.value = kurs.farbe
  zuruecksetzen()
  fensterOffen.value = true
}

function zuruecksetzen() {
  versucht.value = false
  fehler.value = ''
  loeschenFragen.value = false
}

async function speichern() {
  versucht.value = true
  fehler.value = ''
  if (kursnameFehler(name.value) || laeuft.value) return
  laeuft.value = true
  try {
    if (bearbeitet.value) await hubKursAendern(bearbeitet.value.id, name.value, farbe.value)
    else await hubKursErstellen(name.value, farbe.value)
    fensterOffen.value = false
    await laden()
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}

async function loeschen() {
  if (!bearbeitet.value || laeuft.value) return
  laeuft.value = true
  fehler.value = ''
  try {
    await hubKursLoeschen(bearbeitet.value.id)
    fensterOffen.value = false
    await laden()
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}

/** Farbe als CSS-Variable für die Kachel (nur Design-Tokens) */
function farbStil(f: string) {
  return { '--kurs-farbe': farbPunkt(f) }
}
/* ---------- Farben der Grundkurse (gelten für alle Klassen dieser Lehrperson) ---------- */
const grundFarben = ref<Partial<Record<GrundkursId, `#${string}`>>>({})
const grundFarbeHex = ref('#2FB8A8')
const grundFarbeFehler = ref('')
const grundFarbeLaeuft = ref(false)
const grundFarbeGeaendert = computed(() => !!gezeigt.value && grundFarbeHex.value !== (grundFarben.value[gezeigt.value.id] ?? farbHex(gezeigt.value.farbe)))
watch(gezeigt, (g) => {
  grundFarbeFehler.value = ''
  if (g) grundFarbeHex.value = grundFarben.value[g.id] ?? farbHex(g.farbe)
})
onMounted(() => { hubGrundkursFarbenLaden().then((k) => (grundFarben.value = k)).catch(() => undefined) })
async function grundFarbeSpeichern(neu: string | null) {
  if (!gezeigt.value || grundFarbeLaeuft.value) return
  const id = gezeigt.value.id
  const hex = neu === null ? null : hexBereinigen(neu)
  if (neu !== null && !hex) return
  grundFarbeLaeuft.value = true
  grundFarbeFehler.value = ''
  try {
    await hubGrundkursFarbeSetzen(id, hex)
    const kopie = { ...grundFarben.value }
    if (hex) kopie[id] = hex
    else delete kopie[id]
    grundFarben.value = kopie
    grundFarbeHex.value = hex ?? farbHex(gezeigt.value.farbe)
  } catch (e) {
    grundFarbeFehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    grundFarbeLaeuft.value = false
  }
}

/* Für welche Klassen sichtbar? (Fenster) */
const sichtbarFuer = ref<{ id: string; titel: string; inhalt: ThemaWahl['inhalt'] } | null>(null)
const sichtbarOffen = computed({ get: () => sichtbarFuer.value !== null, set: (v) => { if (!v) sichtbarFuer.value = null } })

/* ---------- Kurs aus einer Datei laden ---------- */
const dateiFeld = ref<HTMLInputElement | null>(null)
const importiert = ref(false)
const importMeldung = ref('')

async function importieren(ereignis: Event) {
  const feld = ereignis.target as HTMLInputElement
  const datei = feld.files?.[0]
  feld.value = ''
  if (!datei || importiert.value) return
  importiert.value = true
  importMeldung.value = 'Der Kurs wird geladen. Bitte warte und lass die Seite offen.'
  try {
    const e = await kursImportieren(kursDateiLesen(await datei.text()))
    importMeldung.value = `«${e.kurs.name}» ist da: ${e.aufgaben} Aufgaben.${e.ausgelassen ? ` ${e.ausgelassen} Aufgaben konnten nicht übernommen werden.` : ''}`
    await laden()
  } catch (e) {
    importMeldung.value = e instanceof Error ? e.message : 'Das hat nicht geklappt.'
  } finally {
    importiert.value = false
  }
}
</script>

<template>
  <section class="kurse">
    <h1>Kurse</h1>

    <h2>Grundkurse</h2>
    <div class="raster">
      <button v-for="g in GRUNDKURSE" :key="g.id" type="button" class="kachel kachel--knopf" :style="farbStil(grundFarben[g.id] ?? g.farbe)" @click="gezeigt = g">
        <span class="kachel__name">{{ g.name }}</span>
        <span class="kachel__anzahl">{{ themenText(themen[g.id]?.length ?? 0) }}</span>
      </button>
    </div>

    <div class="meine-kopf">
      <h2>Meine Kurse</h2>
      <AppButton :text="importiert ? 'Einen Moment …' : 'Kurs aus Datei laden'" icon="hochladen" variante="sekundaer" groesse="klein" :gesperrt="importiert" @click="dateiFeld?.click()" />
      <input ref="dateiFeld" type="file" accept=".json,application/json" class="nur-vorlesen" tabindex="-1" aria-label="Kurs-Datei wählen" @change="importieren" />
    </div>
    <p v-if="importMeldung" role="status">{{ importMeldung }}</p>
    <HubLaden v-if="laedt" text="Kurse werden geladen …" art="karten" :anzahl="4" />
    <p v-else-if="ladeFehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ ladeFehler }}
    </p>
    <div v-else class="raster">
      <article v-for="kurs in kurse" :key="kurs.id" class="kachel" :style="farbStil(kurs.farbe)">
        <RouterLink :to="`/lehrperson/kurse/${kurs.id}`" class="kachel__link">
          <span class="kachel__name">{{ kurs.name }}</span>
        </RouterLink>
        <span class="kachel__anzahl">Themen und Aufgaben bearbeiten</span>
        <button type="button" class="kachel__stift" :aria-label="`Kurs ${kurs.name} bearbeiten`" :title="`Kurs ${kurs.name} bearbeiten`" @click="oeffneBearbeiten(kurs)">
          <AppIcon name="stift" :size="18" />
        </button>
      </article>

      <button type="button" class="kachel kachel--neu" @click="oeffneNeu">
        <AppIcon name="plus" :size="28" />
        <span>Neuer Kurs</span>
      </button>
    </div>

    <!-- Themen eines Grundkurses -->
    <AppModal v-model:offen="themenOffen" :titel="gezeigt ? `Themen in ${gezeigt.name}` : ''">
      <div v-if="gezeigt" class="fenster-inhalt">
        <ol v-if="themen[gezeigt.id]?.length" class="themen">
          <li v-for="t in themen[gezeigt.id]" :key="t.id" class="themen__zeile">
            <span class="themen__name">{{ t.name }}</span>
            <AppButton text="Material" groesse="klein" variante="sekundaer" @click="$router.push(`/lehrperson/kurse/${gezeigt.id}/material/${t.id}`)" />
            <AppButton :text="`Sichtbarkeit von ${t.name}`" icon="auge" nur-icon groesse="klein" variante="sekundaer" @click="sichtbarFuer = { id: t.id, titel: `Wer sieht «${t.name}»?`, inhalt: { ...festerInhalt(t.id), lernen: true } }" />
          </li>
        </ol>
        <p v-else class="leise">Dieser Kurs hat noch keine Themen.</p>
        <h3 class="themen__titel">Meine Themen</h3>
        <p v-if="eigeneLaden" class="leise">Wird geladen …</p>
        <ul v-else-if="eigeneThemen.length" class="themen">
          <li v-for="t in eigeneThemen" :key="t.id" class="themen__zeile">
            <span>{{ t.name }}</span>
            <span class="leise">{{ t.anzahlAufgaben === 1 ? '1 Aufgabe' : `${t.anzahlAufgaben} Aufgaben` }}</span>
          </li>
        </ul>
        <p v-else class="leise">Du hast hier noch keine eigenen Themen. Sie sehen nur deine Klassen.</p>
        <p v-if="eigeneFehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ eigeneFehler }}
        </p>
        <AppAufklapp :titel="`Farbe von ${gezeigt.name} ändern`" :ebene="2">
          <div class="farbblock">
            <p class="leise">Diese Farbe sehen deine Schüler. Jeder Schüler kann sie bei sich selbst nochmals ändern.</p>
            <FarbWaehler v-model="grundFarbeHex" :label="`Farbe von ${gezeigt.name}`" class="kurs-farbwahl" />
            <p v-if="grundFarbeFehler" class="meldung" role="alert">
              <AppIcon name="warnung" :size="18" />
              {{ grundFarbeFehler }}
            </p>
            <div class="knoepfe">
              <AppButton text="Standardfarbe" variante="sekundaer" :gesperrt="grundFarbeLaeuft || !grundFarben[gezeigt.id]" @click="grundFarbeSpeichern(null)" />
              <AppButton :text="grundFarbeLaeuft ? 'Einen Moment …' : 'Farbe speichern'" :gesperrt="grundFarbeLaeuft || !grundFarbeGeaendert" @click="grundFarbeSpeichern(grundFarbeHex)" />
            </div>
          </div>
        </AppAufklapp>
        <div class="knoepfe">
          <AppButton text="Eigene Themen bearbeiten" icon="plus" @click="eigeneOeffnen" />
          <AppButton text="Schliessen" variante="sekundaer" @click="gezeigt = null" />
        </div>
      </div>
    </AppModal>

    <AppModal v-model:offen="sichtbarOffen" :titel="sichtbarFuer?.titel ?? ''">
      <div v-if="sichtbarFuer" class="fenster-inhalt">
        <p class="leise">«Lernen» und «Sidequests» sind unabhängig. Was aus ist, sehen die Schüler der Klasse dort nicht.</p>
        <HubThemaSichtbarkeit :key="sichtbarFuer.id" :thema-id="sichtbarFuer.id" :inhalt="sichtbarFuer.inhalt" />
        <div class="knoepfe">
          <AppButton text="Fertig" @click="sichtbarFuer = null" />
        </div>
      </div>
    </AppModal>

    <!-- Neuer Kurs / Kurs bearbeiten -->
    <AppModal v-model:offen="fensterOffen" :titel="fensterTitel">
      <div v-if="loeschenFragen && bearbeitet" class="fenster-inhalt">
        <p>
          Möchtest du den Kurs <strong>{{ bearbeitet.name }}</strong> wirklich löschen? Er verschwindet auch aus allen
          Klassen. Das kann man nicht rückgängig machen.
        </p>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <div class="knoepfe">
          <AppButton text="Abbrechen" variante="sekundaer" @click="loeschenFragen = false" />
          <AppButton :text="laeuft ? 'Einen Moment …' : 'Ja, löschen'" variante="gefahr" :gesperrt="laeuft" @click="loeschen" />
        </div>
      </div>

      <form v-else class="fenster-inhalt" novalidate @submit.prevent="speichern">
        <AppInput
          v-model="name"
          label="Name des Kurses"
          platzhalter="zum Beispiel Geografie"
          :hinweis="`Höchstens ${KURSNAME_MAX} Zeichen`"
          pflicht
          :fehler="nameFehler"
        />
        <fieldset class="farben">
          <legend>Farbe</legend>
          <label v-for="f in EIGENE_KURSFARBEN" :key="f.id" class="farbe" :style="farbStil(f.id)" :title="f.name">
            <input v-model="farbe" type="radio" name="kursfarbe" :value="f.id" class="farbe__wahl" />
            <span class="farbe__punkt" aria-hidden="true" />
            <span class="farbe__name">{{ f.name }}</span>
          </label>
        </fieldset>
        <FarbWaehler v-model="farbeHex" label="Eigene Farbe wählen" class="kurs-farbwahl" />
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <div class="knoepfe">
          <AppButton v-if="bearbeitet" text="Kurs löschen" variante="gefahr" class="knoepfe__links" @click="loeschenFragen = true; fehler = ''" />
          <AppButton text="Abbrechen" variante="sekundaer" @click="fensterOffen = false" />
          <AppButton :text="laeuft ? 'Einen Moment …' : bearbeitet ? 'Speichern' : 'Erstellen'" typ="submit" :gesperrt="laeuft" />
        </div>
      </form>
    </AppModal>
  </section>
</template>

<style scoped>
.meine-kopf {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-3);
}

.kurse h1 {
  margin: 0 0 var(--abstand-5);
  font-size: var(--text-seite);
}

.kurse h2 {
  margin: var(--abstand-6) 0 var(--abstand-1);
  font-size: var(--text-titel);
}

.kurse h1 + h2 {
  margin-top: 0;
}

.leise {
  color: var(--farbe-text-leise);
}

.unter-titel {
  margin: 0 0 var(--abstand-4);
}

.meldung {
  display: flex;
  align-items: flex-start;
  gap: var(--abstand-2);
  margin: 0;
  color: var(--farbe-fehler);
}

.raster {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(var(--kachel-breite-min), 1fr));
  gap: var(--abstand-4);
}

/* ---------- Kachel eines Kurses: farbiger Streifen links ---------- */
.kachel {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--abstand-1);
  min-height: var(--kachel-hoehe-min);
  padding: var(--abstand-5);
  transition: transform var(--dauer-mittel) ease, box-shadow var(--dauer-mittel) ease;
  color: var(--farbe-text);
  font: inherit;
  text-align: left;
  border: 0;
  border-radius: var(--radius-flaeche);
  /* Ganze Karte in der Fachfarbe, mit schrägem Licht wie auf der Kinderseite */
  background: linear-gradient(var(--hub-karte-winkel), color-mix(in srgb, var(--kurs-farbe) 86%, var(--farbwahl-weiss)) 0 57%, var(--kurs-farbe) 57.2%);
  box-shadow: 0 var(--kurs-streifen) 0 color-mix(in srgb, var(--kurs-farbe) 40%, var(--farbwahl-schwarz));
}

.kachel--knopf {
  cursor: pointer;
}

.kachel--knopf:hover {
  transform: translateY(var(--anheben));
  filter: brightness(1.06);
}

.kachel--knopf:focus-visible,
.kachel--neu:focus-visible,
.kachel__stift:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.kachel__name {
  padding-right: var(--hoehe-bedienelement);
  font-size: var(--text-kachel);
  font-weight: var(--gewicht-fett);
  line-height: var(--zeilenhoehe-eng);
  overflow-wrap: break-word;
  hyphens: auto;
}

.kachel__anzahl {
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  align-self: stretch;
  margin: auto calc(-1 * var(--abstand-5)) calc(-1 * var(--abstand-5));
  padding: var(--abstand-3) var(--abstand-5);
  border-radius: 0 0 var(--radius-flaeche) var(--radius-flaeche);
  background: color-mix(in srgb, var(--kurs-farbe) 52%, var(--farbwahl-schwarz));
  color: var(--farbe-text);
}

.kachel__link {
  color: var(--farbe-text);
  text-decoration: none;
}

/* Die ganze Kachel ist klickbar */
.kachel__link::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: var(--radius-gross);
}

.kachel__link:focus-visible {
  outline: none;
}

.kachel__link:focus-visible::after {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

article.kachel:hover {
  transform: translateY(var(--anheben));
  filter: brightness(1.06);
}

.kachel__stift {
  z-index: 1;
  position: absolute;
  top: var(--abstand-4);
  right: var(--abstand-4);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--hoehe-bedienelement-klein);
  height: var(--hoehe-bedienelement-klein);
  border-radius: var(--radius-klein);
  cursor: pointer;
  border: 0;
  background: color-mix(in srgb, var(--farbwahl-schwarz) 28%, transparent);
  color: var(--farbe-text);
}

.kachel__stift:hover {
  color: var(--farbe-text);
  background: color-mix(in srgb, var(--farbwahl-schwarz) 45%, transparent);
}

.kachel--neu {
  align-items: center;
  justify-content: center;
  gap: var(--abstand-2);
  border: var(--linie-gestrichelt) dashed var(--farbe-rand);
  background: transparent;
  font-weight: var(--gewicht-halbfett);
  cursor: pointer;
  box-shadow: none;
}

.kachel--neu:hover {
  border-color: var(--farbe-akzent-dunkel);
  background: var(--farbe-flaeche);
}

/* ---------- Fenster ---------- */
.fenster-inhalt {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
}

.fenster-inhalt p {
  margin: 0;
}

.themen__titel {
  margin: var(--abstand-3) 0 0;
  font-size: var(--text-gross);
}

.themen__name { flex: 1; min-width: 0; }

.themen__zeile {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-3);
}

.themen {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  margin: 0;
  padding-left: var(--abstand-5);
}

.kurs-farbwahl {
  max-width: none;
}

.farbblock {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
}

.farben {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--abstand-2);
  margin: 0;
  padding: 0;
  border: 0;
}

.farben legend {
  margin-bottom: var(--abstand-2);
  padding: 0;
  font-weight: var(--gewicht-halbfett);
}

.farbe {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius);
  cursor: pointer;
}

.farbe:hover {
  background: var(--farbe-flaeche-hover);
}

.farbe:has(.farbe__wahl:checked) {
  border-color: var(--kurs-farbe);
  box-shadow: inset 0 0 0 var(--linie-duenn) var(--kurs-farbe);
}

.farbe:has(.farbe__wahl:focus-visible) {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

/* Das echte Auswahlfeld ist unsichtbar, bleibt aber für Tastatur und Vorlesen da */
.farbe__wahl {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.farbe__punkt {
  flex: none;
  width: var(--abstand-4);
  height: var(--abstand-4);
  border-radius: var(--radius-rund);
  background: var(--kurs-farbe);
}

.knoepfe {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--abstand-2);
}

.knoepfe__links {
  margin-right: auto;
}
</style>

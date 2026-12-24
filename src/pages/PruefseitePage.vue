<script setup lang="ts">
/*
  Aufgaben-Prüfer: links der Aufgabentyp, in der Mitte die Aufgabe wie beim Kind, rechts Lösung, Rückmeldungen und Hinweise.
  Pro Aufgabentyp kommt eine Stichprobe (je 3 leichte, mittlere und schwere Aufgaben).
  «Passt» und «Stimmt nicht» (mit Notiz) werden für die Lehrperson gespeichert.
*/
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  api, hatErklaerung, hatMitmachErklaerung, naechsteOffene, NOTIZ_MAX, notizenText, probeStart, pruefstandLaden, pruefungLoeschen, pruefungSpeichern, SCHWIERIGKEIT_NAME, stichprobe, typStand,
  type Aufgabe, type AufgabenTyp, type PruefAnsicht, type PruefEintrag, type Schwierigkeit,
} from '../api'
import { tausender } from '../api/zahlAnzeige'
import AppIcon from '../icons/AppIcon.vue'
import AppButton from '../components/ui/AppButton.vue'
import AppModal from '../components/ui/AppModal.vue'
import AppPillGroup from '../components/ui/AppPillGroup.vue'
import AppSelect from '../components/ui/AppSelect.vue'
import HubKinderFenster from '../components/hub/HubKinderFenster.vue'
import HubPruefLoesung from '../components/hub/HubPruefLoesung.vue'
import AufgabenErklaerung from '../components/schueler/AufgabenErklaerung.vue'
import ErklaerungsKarten from '../components/schueler/ErklaerungsKarten.vue'

const route = useRoute()
const router = useRouter()
const typen = ref<AufgabenTyp[]>([])
const stand = ref<PruefEintrag[]>([])
const meldung = ref('')

/* ---- Kurs, Thema und Aufgabentyp ---- */
const themaId = ref('')
const vorlage = ref('')
const kurse = computed(() => [...new Map(typen.value.map((t) => [t.fachId, t.fachName]))].map(([id, label]) => ({ id, label })))
const kursId = computed(() => typen.value.find((t) => t.themaId === themaId.value)?.fachId ?? '')
/** Nur die Themen des gewählten Kurses */
const themen = computed(() => [...new Map(typen.value.filter((t) => t.fachId === kursId.value).map((t) => [t.themaId, t.themaName]))].map(([wert, label]) => ({ wert, label })))
const imThema = computed(() => typen.value.filter((t) => t.themaId === themaId.value))
const kurzName = (t: AufgabenTyp) => t.name.replace(/\s*\([^)]*\)\s*$/, '')
const typ = computed(() => typen.value.find((t) => t.vorlage === vorlage.value))
const staende = computed(() => new Map(typen.value.map((t) => [t.vorlage, typStand(t, stand.value)])))
const fertig = computed(() => imThema.value.filter((t) => staende.value.get(t.vorlage)?.fertig).length)
/** Nach Level geordnet, «Noch ohne Level» zuletzt */
const stufen = computed(() =>
  [1, 2, 3, 4, 5, 6, 7, 0]
    .map((nr) => ({ nr, typen: imThema.value.filter((t) => (t.ohneLevel ? 0 : t.stufe) === nr) }))
    .filter((s) => s.typen.length > 0),
)

function themaWaehlen(id: string) {
  const liste = typen.value.filter((t) => t.themaId === id)
  const t = liste.find((x) => !staende.value.get(x.vorlage)?.fertig) ?? liste[0]
  if (t) void typWaehlen(t.vorlage)
}
/** Im Kurs beim ersten Thema weitermachen, das noch nicht fertig geprüft ist */
function kursWaehlen(id: string) {
  const liste = typen.value.filter((t) => t.fachId === id)
  const t = liste.find((x) => !staende.value.get(x.vorlage)?.fertig) ?? liste[0]
  if (t) themaWaehlen(t.themaId)
}
const kursModell = computed({ get: () => kursId.value, set: kursWaehlen })
const themaModell = computed({ get: () => themaId.value, set: themaWaehlen })

/* ---- Stichprobe ---- */
const pool = ref<Aufgabe[]>([])
const probe = ref<Aufgabe[]>([])
const nr = ref(0)
/** Zuletzt angeschaute Schwierigkeit: bleibt bei «Andere Aufgaben» und beim Wechsel des Aufgabentyps */
const gewaehlt = ref<Schwierigkeit>()
const aufgabe = computed(() => probe.value[nr.value])
const eintrag = computed(() => stand.value.find((e) => e.aufgabeId === aufgabe.value?.id))
const schwer = (a: Aufgabe): Schwierigkeit => a.schwierigkeit ?? 2
const istGeprueft = (a: Aufgabe) => stand.value.some((e) => e.aufgabeId === a.id)

async function typWaehlen(v: string, mit?: string) {
  const t = typen.value.find((x) => x.vorlage === v)
  if (!t) return
  themaId.value = t.themaId
  vorlage.value = v
  notizOffen.value = false
  void router.replace({ query: { vorlage: v } })
  const neu = await api.getAufgabenZurPruefung(v, true)
  if (vorlage.value !== v) return
  pool.value = neu
  probeZiehen({ mit })
  await nextTick()
  document.querySelector('.typ--aktiv')?.scrollIntoView({ block: 'nearest' })
}
/** Eine Aufgabe zeigen und ihre Schwierigkeit merken */
function zeigen(i: number) {
  nr.value = i
  const a = probe.value[i]
  if (a) gewaehlt.value = schwer(a)
}
function probeZiehen(wahl: { neu?: boolean; mit?: string }) {
  notizOffen.value = false
  probe.value = stichprobe(pool.value, stand.value, wahl)
  const mit = wahl.mit ? probe.value.findIndex((a) => a.id === wahl.mit) : -1
  if (mit >= 0) zeigen(mit)
  else nr.value = probeStart(probe.value, istGeprueft, gewaehlt.value)
}
function blaettern(schritt: 1 | -1) {
  const ziel = nr.value + schritt
  if (ziel < 0 || ziel >= probe.value.length || notizOffen.value) return
  zeigen(ziel)
}
function zuSchwierigkeit(s: Schwierigkeit) {
  notizOffen.value = false
  zeigen(probe.value.findIndex((a) => schwer(a) === s))
}
const alleGeprueft = computed(() => probe.value.length > 0 && probe.value.every(istGeprueft))
const naechsterTyp = computed(() => {
  const i = imThema.value.findIndex((t) => t.vorlage === vorlage.value)
  const reihe = [...imThema.value.slice(i + 1), ...imThema.value.slice(0, Math.max(0, i))]
  return reihe.find((t) => { const s = staende.value.get(t.vorlage); return s && s.geprueft < s.gesamt })
})

/* ---- Ansicht ---- */
/* Wer selbst am Handy prüft, sieht zuerst die Handy-Ansicht */
const ansicht = ref<PruefAnsicht>(window.innerWidth <= 760 ? 'handy' : 'computer')
const ANSICHTEN: { id: PruefAnsicht; label: string }[] = [{ id: 'computer', label: 'Computer' }, { id: 'handy', label: 'Handy' }]
const kindFenster = ref<InstanceType<typeof HubKinderFenster> | null>(null)

/* ---- Passt / Stimmt nicht ---- */
const speichert = ref(false)
const notizOffen = ref(false)
const notiz = ref('')
const notizFeld = ref<HTMLTextAreaElement | null>(null)

async function speichern(passt: boolean) {
  const a = aufgabe.value
  if (!a || speichert.value) return
  const text = passt ? '' : notiz.value.trim()
  if (!passt && !text) return
  speichert.value = true
  meldung.value = ''
  const neu: PruefEintrag = { aufgabeId: a.id, vorlage: vorlage.value, schwierigkeit: schwer(a), passt, notiz: text, ansicht: ansicht.value }
  try {
    await pruefungSpeichern(neu)
    stand.value = [...stand.value.filter((e) => e.aufgabeId !== a.id), neu]
    if (aufgabe.value?.id !== a.id) return
    notizOffen.value = false
    zeigen(naechsteOffene(probe.value, nr.value, istGeprueft))
  } catch (e) {
    meldung.value = (e as Error).message
  } finally {
    speichert.value = false
  }
}
async function notizSchreiben() {
  notiz.value = eintrag.value?.notiz ?? ''
  notizOffen.value = true
  await nextTick()
  notizFeld.value?.focus()
}
async function erledigt(aufgabeId: string) {
  meldung.value = ''
  try {
    await pruefungLoeschen(aufgabeId)
    stand.value = stand.value.filter((e) => e.aufgabeId !== aufgabeId)
    if (!notizen.value.length) listeOffen.value = false
  } catch (e) {
    meldung.value = (e as Error).message
  }
}

/* ---- Notizen (aus allen Themen) ---- */
const notizen = computed(() => stand.value.filter((e) => !e.passt))
const listeOffen = ref(false)
const kopiert = ref(false)
let kopiertUhr = 0
const typName = (v: string) => { const t = typen.value.find((x) => x.vorlage === v); return t ? kurzName(t) : v }
async function kopieren() {
  try {
    const fragen = new Map<string, string>()
    for (const v of new Set(notizen.value.map((e) => e.vorlage))) for (const a of await api.getAufgabenZurPruefung(v)) fragen.set(a.id, a.frage)
    await navigator.clipboard.writeText(notizenText(notizen.value.map((e) => ({ eintrag: e, typName: typName(e.vorlage), frage: fragen.get(e.aufgabeId) ?? '' }))))
    kopiert.value = true
    clearTimeout(kopiertUhr)
    kopiertUhr = window.setTimeout(() => (kopiert.value = false), 2500)
  } catch {
    meldung.value = 'Kopieren ging nicht. Öffne «Notizen ansehen» und markiere den Text von Hand.'
  }
}
function notizOeffnen(e: PruefEintrag) {
  listeOffen.value = false
  void typWaehlen(e.vorlage, e.aufgabeId)
}

/* ---- Erklärung mit Animation ---- */
const erklaerungOffen = ref(false)
/** Nur wenn auch ein Kind hier eine Erklärung sieht */
const mitErklaerung = computed(() => !!aufgabe.value && (hatMitmachErklaerung(aufgabe.value) || hatErklaerung(aufgabe.value.themaId)))
watch(erklaerungOffen, (o) => (document.documentElement.style.overflow = o ? 'hidden' : ''))

function taste(e: KeyboardEvent) {
  if (e.key === 'Escape') erklaerungOffen.value = false
  if (erklaerungOffen.value || listeOffen.value || e.ctrlKey || e.metaKey || e.altKey) return
  if ((e.target as HTMLElement | null)?.closest?.('input, textarea, select, [role="radiogroup"], [role="menu"]')) return
  if (e.key === 'ArrowRight') blaettern(1)
  else if (e.key === 'ArrowLeft') blaettern(-1)
}

onMounted(async () => {
  window.addEventListener('keydown', taste)
  typen.value = await api.getAufgabenTypen()
  try {
    stand.value = await pruefstandLaden()
  } catch (e) {
    meldung.value = (e as Error).message
  }
  const gewuenscht = typen.value.find((t) => t.vorlage === route.query.vorlage)
  if (gewuenscht) void typWaehlen(gewuenscht.vorlage)
  else if (typen.value.some((t) => t.themaId === route.query.thema)) themaWaehlen(String(route.query.thema))
  else if (typen.value[0]) kursWaehlen(typen.value[0].fachId)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', taste)
  clearTimeout(kopiertUhr)
  document.documentElement.style.overflow = ''
})
</script>

<template>
  <section class="pruefer">
    <header class="kopf">
      <RouterLink to="/lehrperson/testen" class="zurueck" aria-label="Zurück zu «Seite testen»" title="Seite testen">
        <AppIcon name="winkel-links" :size="20" />
      </RouterLink>
      <h1>Aufgaben prüfen</h1>
      <span class="leise">{{ fertig }} von {{ imThema.length }} Aufgabentypen geprüft</span>
      <span class="balken" aria-hidden="true"><span :style="{ width: `${imThema.length ? (fertig / imThema.length) * 100 : 0}%` }" /></span>
      <div v-if="notizen.length" class="kopf__rechts">
        <AppButton text="Notizen ansehen" variante="sekundaer" groesse="klein" @click="listeOffen = true" />
        <AppButton :text="kopiert ? 'Kopiert' : notizen.length === 1 ? '1 Notiz kopieren' : `${notizen.length} Notizen kopieren`" :icon="kopiert ? 'haken' : 'kopieren'" variante="sekundaer" groesse="klein" @click="kopieren" />
      </div>
    </header>
    <p v-if="meldung" class="meldung" role="alert">{{ meldung }}</p>

    <div class="spalten">
      <nav class="liste" aria-label="Aufgabentypen">
        <AppPillGroup v-if="kurse.length > 1" v-model="kursModell" label="Kurs" :optionen="kurse" />
        <AppSelect v-model="themaModell" label="Thema" :optionen="themen" />
        <div class="liste__typen">
          <section v-for="s in stufen" :key="s.nr">
            <div class="stufe">
              <h2>{{ s.nr ? `Level ${s.nr}` : 'Noch ohne Level' }}</h2>
              <RouterLink v-if="s.nr" :to="{ path: `/schueler/aufgabe/${s.typen[0].fachId}/${themaId}`, query: { stufe: s.nr } }" :title="`10 gemischte Aufgaben aus Level ${s.nr} als Kind lösen`">Als Kind lösen</RouterLink>
            </div>
            <button v-for="t in s.typen" :key="t.vorlage" type="button" class="typ" :class="{ 'typ--aktiv': t.vorlage === vorlage }" :aria-current="t.vorlage === vorlage ? 'true' : undefined" @click="typWaehlen(t.vorlage)">
              <span>{{ kurzName(t) }}</span>
              <span v-if="staende.get(t.vorlage)?.notizen" class="typ__notiz">{{ staende.get(t.vorlage)?.notizen === 1 ? '1 Notiz' : `${staende.get(t.vorlage)?.notizen} Notizen` }}</span>
              <AppIcon v-else-if="staende.get(t.vorlage)?.fertig" name="haken" :size="16" class="typ__ok" aria-label="geprüft" />
              <span v-else class="typ__stand">{{ staende.get(t.vorlage)?.geprueft ? `${staende.get(t.vorlage)?.geprueft} / ${staende.get(t.vorlage)?.gesamt}` : 'offen' }}</span>
            </button>
          </section>
        </div>
      </nav>

      <div v-if="aufgabe && typ" class="mitte">
        <div class="zeile">
          <AppPillGroup :model-value="String(schwer(aufgabe))" label="Schwierigkeit" :optionen="([1, 2, 3] as const).map((s) => ({ id: String(s), label: SCHWIERIGKEIT_NAME[s], gesperrt: !probe.some((a) => schwer(a) === s) }))" @update:model-value="(s) => zuSchwierigkeit(Number(s) as 1 | 2 | 3)" />
          <AppPillGroup v-model="ansicht" label="Gerät" :optionen="ANSICHTEN" class="rechts" />
        </div>
        <HubKinderFenster ref="kindFenster" :aufgabe="aufgabe" :ansicht="ansicht" :fach-name="typ.fachName" :thema-name="kurzName(typ)" @blaettern="blaettern" />
        <div class="zeile">
          <AppButton text="Vorherige Aufgabe" icon="pfeil-links" nur-icon variante="sekundaer" groesse="klein" :gesperrt="nr === 0 || notizOffen" @click="blaettern(-1)" />
          <span class="leise">Probe {{ nr + 1 }} von {{ probe.length }} <template v-if="pool.length > probe.length">(aus {{ tausender(pool.length) }})</template></span>
          <AppButton text="Nächste Aufgabe" icon="pfeil-rechts" nur-icon variante="sekundaer" groesse="klein" :gesperrt="nr === probe.length - 1 || notizOffen" @click="blaettern(1)" />
          <AppButton text="Andere Aufgaben" icon="mischen" variante="sekundaer" groesse="klein" @click="probeZiehen({ neu: true })" />
          <div class="urteil rechts">
            <AppButton text="Stimmt nicht" variante="gefahr" groesse="klein" :gesperrt="speichert || notizOffen" @click="notizSchreiben" />
            <AppButton text="Passt" icon="haken" groesse="klein" :gesperrt="speichert || notizOffen" @click="speichern(true)" />
          </div>
        </div>
        <div v-if="alleGeprueft" class="fertig" role="status">
          <span>Diese {{ probe.length }} Aufgaben sind geprüft.</span>
          <AppButton v-if="naechsterTyp" text="Nächster Aufgabentyp" icon="pfeil-rechts" icon-rechts variante="sekundaer" groesse="klein" @click="typWaehlen(naechsterTyp.vorlage)" />
        </div>
      </div>

      <aside v-if="aufgabe && typ" class="seite" aria-label="Lösung und Notiz">
        <div v-if="notizOffen" class="notiz">
          <label for="pruef-notiz">Was stimmt nicht?</label>
          <textarea id="pruef-notiz" ref="notizFeld" v-model="notiz" rows="4" :maxlength="NOTIZ_MAX" />
          <p class="leise">Kennung, Schwierigkeit und Ansicht kommen automatisch dazu.</p>
          <div class="zeile">
            <AppButton text="Speichern" groesse="klein" :gesperrt="speichert || !notiz.trim()" @click="speichern(false)" />
            <AppButton text="Abbrechen" variante="sekundaer" groesse="klein" @click="notizOffen = false" />
          </div>
        </div>
        <div v-else-if="eintrag" class="urteil-da" :class="{ 'urteil-da--notiz': !eintrag.passt }">
          <template v-if="eintrag.passt"><AppIcon name="haken" :size="16" /> Passt</template>
          <template v-else>
            <p>{{ eintrag.notiz }}</p>
            <AppButton text="Erledigt" icon="haken" variante="sekundaer" groesse="klein" @click="erledigt(eintrag.aufgabeId)" />
          </template>
        </div>
        <HubPruefLoesung :aufgabe="aufgabe" />
        <div class="links">
          <button v-if="mitErklaerung" type="button" class="link" @click="erklaerungOffen = true">Erklärung ansehen</button>
          <button type="button" class="link" @click="kindFenster?.nochmals()">Aufgabe nochmals von vorne</button>
          <RouterLink class="link" :to="{ path: `/schueler/aufgabe/${typ.fachId}/${typ.themaId}`, query: { vorlage } }">10 Aufgaben als Kind lösen</RouterLink>
        </div>
        <p class="kennung">{{ aufgabe.id }}</p>
      </aside>
    </div>

    <AppModal v-model:offen="listeOffen" titel="Deine Notizen">
      <ul class="notizen">
        <li v-for="e in notizen" :key="e.aufgabeId">
          <strong>{{ typName(e.vorlage) }}</strong> <span class="leise">{{ SCHWIERIGKEIT_NAME[e.schwierigkeit] }} · {{ e.aufgabeId }}</span>
          <p>{{ e.notiz }}</p>
          <div class="zeile">
            <AppButton text="Aufgabe öffnen" variante="sekundaer" groesse="klein" @click="notizOeffnen(e)" />
            <AppButton text="Erledigt" icon="haken" variante="sekundaer" groesse="klein" @click="erledigt(e.aufgabeId)" />
          </div>
        </li>
      </ul>
    </AppModal>

    <Teleport to="body">
      <div v-if="erklaerungOffen && aufgabe" class="erklaerungsdialog" data-thema="schueler" role="dialog" aria-modal="true" aria-label="Erklärung" @click.self="erklaerungOffen = false">
        <div class="erklaerungsdialog__fenster erklaerung-kompakt">
          <button type="button" class="erklaerungsdialog__schliessen" aria-label="Erklärung schliessen" title="Schliessen (Esc)" @click="erklaerungOffen = false">
            <AppIcon name="schliessen" :size="20" />
          </button>
          <AufgabenErklaerung v-if="hatMitmachErklaerung(aufgabe)" :aufgabe="aufgabe" @fertig="erklaerungOffen = false" />
          <ErklaerungsKarten v-else :erklaerung="aufgabe.erklaerung" :faktor="1" :ohne-sperre="true" @fertig="erklaerungOffen = false" />
        </div>
      </div>
    </Teleport>
  </section>
</template>

<style scoped>
.pruefer {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
}

.pruefer p {
  margin: 0;
}

.kopf,
.zeile,
.urteil,
.kopf__rechts {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-2);
}

h1 {
  margin: 0 var(--abstand-3) 0 0;
  font-size: var(--text-titel);
}

.rechts,
.kopf__rechts {
  margin-left: auto;
}

.zurueck {
  display: grid;
  place-items: center;
  width: var(--hoehe-bedienelement-klein);
  height: var(--hoehe-bedienelement-klein);
  border-radius: var(--radius);
  color: var(--farbe-text-leise);
}

.zurueck:hover {
  background: var(--farbe-flaeche-hover);
  color: var(--farbe-text);
}

.leise,
.kennung {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.kennung {
  overflow-wrap: anywhere;
  user-select: all;
}

.balken {
  width: var(--pruefer-balken);
  height: var(--abstand-2);
  overflow: hidden;
  border-radius: var(--radius-rund);
  background: var(--farbe-rand);
}

.balken span {
  display: block;
  height: 100%;
  background: var(--farbe-akzent);
}

.meldung {
  color: var(--farbe-fehler);
}

.spalten {
  display: grid;
  grid-template-columns: var(--pruefer-liste) minmax(0, 1fr) var(--pruefer-loesung);
  align-items: start;
  gap: var(--abstand-4);
}

.liste,
.seite {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  max-height: var(--pruefer-liste-hoehe);
  padding: var(--abstand-4);
  border: var(--linie-duenn) solid var(--flaeche-rand);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
}

.seite,
.liste__typen {
  overflow-y: auto;
}

.stufe {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin: var(--abstand-3) var(--abstand-2) var(--abstand-1);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.stufe h2 {
  margin: 0;
  font-size: inherit;
}

.stufe a {
  color: inherit;
}

.stufe a:hover {
  color: var(--farbe-text);
}

.typ {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-2);
  width: 100%;
  min-height: var(--hoehe-bedienelement-klein);
  padding: var(--abstand-1) var(--abstand-2);
  border: 0;
  border-radius: var(--radius-klein);
  background: transparent;
  color: var(--farbe-text);
  font: inherit;
  font-size: var(--text-klein);
  text-align: left;
  cursor: pointer;
}

.typ:hover {
  background: var(--farbe-zeile-hover);
}

.typ--aktiv {
  background: var(--farbe-menue-aktiv);
  color: var(--farbe-akzent);
  font-weight: var(--gewicht-halbfett);
}

.typ__stand,
.typ__notiz {
  flex: none;
  color: var(--farbe-text-leise);
  font-weight: var(--gewicht-normal);
}

.typ__notiz {
  color: var(--farbe-warn);
}

.typ__ok {
  flex: none;
  color: var(--farbe-ok);
}

.mitte {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  min-width: 0;
}

.zurueck:focus-visible,
.typ:focus-visible,
.link:focus-visible,
textarea:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.fertig,
.urteil-da {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-2) var(--abstand-3);
  padding: var(--abstand-2) var(--abstand-3);
  border-radius: var(--radius);
  background: var(--farbe-akzent-sanft);
  font-size: var(--text-klein);
}

.urteil-da {
  color: var(--farbe-ok);
}

.urteil-da--notiz {
  background: var(--farbe-warn-sanft);
  color: var(--farbe-text);
  overflow-wrap: anywhere;
}

.notiz {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
}

.notiz label {
  font-weight: var(--gewicht-halbfett);
}

textarea {
  width: 100%;
  padding: var(--abstand-2) var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-klein);
  background: var(--farbe-feld);
  color: var(--farbe-text);
  font: inherit;
  resize: vertical;
}

.links {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--abstand-2);
}

.link {
  padding: 0;
  border: 0;
  background: none;
  color: var(--farbe-akzent);
  font: inherit;
  font-size: var(--text-klein);
  text-align: left;
  text-decoration: underline;
  cursor: pointer;
}

.notizen {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-wrap: anywhere;
}

.notizen li {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-1);
}

@media (max-width: 1080px) {
  .spalten {
    grid-template-columns: var(--pruefer-liste) minmax(0, 1fr);
  }

  .seite {
    grid-column: 2;
    max-height: none;
  }
}

@media (max-width: 760px) {
  .spalten {
    grid-template-columns: minmax(0, 1fr);
  }

  .liste {
    max-height: 40vh;
  }

  .seite {
    grid-column: 1;
  }
}
</style>

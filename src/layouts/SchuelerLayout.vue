<script setup lang="ts">
import {chatOffen,chatGesperrt,chatProbe,chatTest} from '../composables/chat'
import ChatPost from "../components/ChatPost.vue"
import { tausender } from '../api/zahlAnzeige'
import { computed, onBeforeUnmount, onMounted, provide, ref, watch, watchEffect } from 'vue'
import NochNichtGespeichert from '../components/schueler/NochNichtGespeichert.vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { liveDuell, liveDuellBeenden, liveDuellStarten, liveHinweis } from '../composables/liveDuell'
import LiveDuellFenster from '../components/schueler/LiveDuellFenster.vue'
import { handyModusKind, aktuellesKind, api, ECHTES_KIND_ID, coinsLiveBeobachten, echteCoinsFrischLaden, echteCoinsUebernehmen, kindStatus, kindWeg, echtesKindTrennen, echtesKindVerbinden, kurseFrischen, ansichtVerbinden, aktuelleLehrperson, meldeKindAb, type AngemeldetesKind, type SchuelerStart } from '../api'
import { kindKey } from '../composables/angemeldetesKind'
import { liveStand } from '../composables/liveStand'
import { ansichtAufraeumen, ansichtBeenden, ansichtVergessen, schuelerAnsicht } from '../composables/schuelerAnsicht'
import { lehrpersonModus, startKey, testSchuelerId } from '../composables/testSchueler'
import { jetzt as sperreJetzt, darfFertigMachen, ortAus, ortGesperrt, sperreFrischen, wettbewerb } from '../composables/sperre'
import { ersteSeite, lernenPruefen } from '../composables/hauptseite'
import AppModal from '../components/ui/AppModal.vue'
import StartFigurWahl from '../components/schueler/StartFigurWahl.vue'
import PasswortAendern from '../components/schueler/PasswortAendern.vue'
import HandyHinweis from '../components/schueler/HandyHinweis.vue'
import LogoMarke from '../components/schueler/LogoMarke.vue'
import ChatKnopf from '../components/schueler/ChatKnopf.vue'
import KlasseBeitreten from '../components/schueler/KlasseBeitreten.vue'
import KontoMenue from '../components/schueler/KontoMenue.vue'
import MenueSymbol, { type MenueSymbolName } from '../components/schueler/MenueSymbol.vue'
import { handyAnzeige, useHandy } from '../composables/handy'
import { useKeinVerkleinern } from '../composables/browserZoom'
import MuenzeSymbol from '../components/schueler/MuenzeSymbol.vue'

const route = useRoute()
const router = useRouter()
/* Richtung des Seitenwechsels: nach rechts im Menü oder tiefer hinein = von rechts, sonst von links */
const aussenEl = ref<HTMLElement | null>(null)
const richtung = ref<'vor' | 'zurueck'>('vor')
/* Die neue Seite beginnt oben (am Computer scrollt der äussere Rahmen, am Handy das Fenster) */
const nachOben = () => { if (aussenEl.value) aussenEl.value.scrollTop = 0 }
const tiefe = (pfad: string) => pfad.split('/').filter(Boolean).length
watch(
  () => route.fullPath,
  (neu, alt) => {
    const nach = router.resolve(neu)
    const von = router.resolve(alt)
    const reihenfolge = MENU.map((m) => m.id)
    const a = reihenfolge.indexOf(String(von.meta.menu ?? ''))
    const b = reihenfolge.indexOf(String(nach.meta.menu ?? ''))
    richtung.value = a !== b && a >= 0 && b >= 0 ? (b > a ? 'vor' : 'zurueck') : tiefe(nach.path) >= tiefe(von.path) ? 'vor' : 'zurueck'
  },
  { flush: 'sync' },
)
/** Knöpfe statt Links: so blendet der Browser unten keine Adresse ein. */
const gehe = (ziel: string) => router.push(ziel)

const MENU: { id: string; label: string; symbol: MenueSymbolName; to: string }[] = [
  { id: 'start', label: 'Start', symbol: 'start', to: '/schueler/sidequests' },
  { id: 'kurse', label: 'Kurse', symbol: 'kurse', to: '/schueler/kurse' },
  { id: 'rangliste', label: 'Rangliste', symbol: 'rangliste', to: '/schueler/rangliste' },
  { id: 'shop', label: 'Shop', symbol: 'shop', to: '/schueler/shop' },
]
const menu = computed(() => MENU.filter((p) => p.id !== 'rangliste' || wettbewerb.value.rangliste))

/** Das Schüler-Thema gilt für die ganze Seite, auch für den Hintergrund hinter dem Inhalt. */
/** Die Seite ist für 1440 × 900 gebaut und wird auf jeden Bildschirm so angepasst, dass die Fläche ganz ausgefüllt wird, dass nie gescrollt werden muss. */
const HOEHE = 900
const fenster = ref({ b: 1440, h: HOEHE })
/** Mindestbreite 1200: schmaler wird die Seite nur noch verkleinert, nicht gequetscht */
const nutzbreite=computed(()=>fenster.value.b-(chatOffen.value && fenster.value.b>=1050?416:0))
const massstab = computed(() => Math.max(0.4, Math.min(nutzbreite.value / 1200, fenster.value.h / HOEHE)))
const handy = useHandy()
useKeinVerkleinern()
/** Wenig Platz in der Kopfzeile (Tablet, offener Chat): Das Menü zeigt nur die Wörter */
const eng = computed(() => !handy.value && nutzbreite.value / massstab.value < 1300)
/* «Lernen» auf dem Handy: Hinweis oder Sperre, je nach Einstellung der Klasse (einmal pro Sitzung wegklickbar) */
const HANDY_OK = 'sidequests-handy-ok'
const handyOk = ref((() => { try { return sessionStorage.getItem(HANDY_OK) === '1' } catch { return false } })())
const handyHinweis = computed(() => handyAnzeige(handyModusKind(), handy.value, route.path, route.meta.vorschau === true, handyOk.value))
function handyWeiter() {
  handyOk.value = true
  try { sessionStorage.setItem(HANDY_OK, '1') } catch { /* ohne Speicher fragt es eben noch einmal */ }
}
/** Auf dem Handy wird nichts verkleinert: die Seite fliesst normal und man scrollt von oben nach unten */
const buehneStil = computed(() =>
  handy.value
    ? {}
    : {
        zoom: String(massstab.value),
        width: `${nutzbreite.value / massstab.value}px`,
        /* Seiten mit Fokus (Aufgaben) dürfen länger als das Fenster werden: dann wächst die Seite und man scrollt */
        ...(route.meta.fokus || route.meta.scrollt ? { minHeight: `${fenster.value.h / massstab.value}px` } : { height: `${fenster.value.h / massstab.value}px` }),
      },
)
function messen() {
  /* Tippt das Kind in ein Feld, verkleinert die Bildschirmtastatur das Fenster. Mit zwei Fingern vergrössert, meldet das iPad ein kleineres Fenster.
     Beides darf die Seite nicht verkleinern. */
  const niedriger = window.innerWidth === fenster.value.b && window.innerHeight < fenster.value.h
  if (niedriger && matchMedia('(pointer: coarse)').matches && document.activeElement?.matches('input, textarea')) return
  if ((window.visualViewport?.scale ?? 1) > 1.01) return
  fenster.value = { b: window.innerWidth, h: window.innerHeight }
}

/* Alle Schüler-Seiten im Hintergrund vorladen: so gibt es beim ersten Wechsel keine Pause */
function seitenVorladen() {
  for (const r of router.getRoutes()) {
    const c = r.components?.default
    if (r.path.startsWith('/schueler') && typeof c === 'function') void (c as () => Promise<unknown>)().catch(() => undefined)
  }
}
onMounted(() => {
  const leerlauf = (window as Window & { requestIdleCallback?: (f: () => void) => void }).requestIdleCallback
  if (leerlauf) leerlauf(seitenVorladen)
  else setTimeout(seitenVorladen, 800)
  document.documentElement.dataset.thema = 'schueler'
  messen()
  window.addEventListener('resize', messen)
})
onBeforeUnmount(() => {
  liveDuellBeenden()
  delete document.documentElement.dataset.thema
  window.removeEventListener('resize', messen)
})

/* «Als Schüler ansehen»: die Lehrperson sieht die Seiten dieses Schülers, gespeichert wird nichts */
const ansichtGewuenscht = ref(schuelerAnsicht())
const angesehen = ref<{ vorname: string; initial: string } | null>(null)
const ansichtFehler = ref(false)
/* Auch beim Schliessen oder Neuladen bleiben keine Daten des Schülers im Browser liegen */
const beimVerlassen = () => ansichtAufraeumen()
onMounted(() => window.addEventListener('pagehide', beimVerlassen))
onBeforeUnmount(() => {
  window.removeEventListener('pagehide', beimVerlassen)
  if (ansichtGewuenscht.value) ansichtVergessen()
})

const startRoh = ref<SchuelerStart | null>(null)
/* In der Ansicht «Lehrperson» heisst die Person überall «Lehrperson» (statt dem Namen des Beispiel-Kinds) */
const start = computed<SchuelerStart | null>({
  /* Name: Lehrperson in der Lehrer-Ansicht, bei einem echten Kind immer sein Vorname (egal, wer die Daten neu geladen hat) */
  /* Wichtig: Für Kinder die echten Daten zurückgeben, keine Kopie. Sonst kommen Änderungen (zum Beispiel neue Coins nach einer Aufgabe) nicht oben an. */
  get: () => {
    const roh = startRoh.value
    if (!roh) return null
    if (lehrpersonModus.value) return { ...roh, schueler: { ...roh.schueler, spielername: 'Lehrperson' } }
    return roh
  },
  /* Der Vorname des echten Kindes wird schon beim Speichern eingesetzt */
  set: (v) => {
    const vorname = lehrpersonModus.value ? null : (angesehen.value?.vorname ?? kind.value?.vorname)
    startRoh.value = v && vorname ? { ...v, schueler: { ...v.schueler, spielername: vorname } } : v
  },
})
const geladen = ref(false)
provide(startKey, start)

/* Coins automatisch aktualisieren (zum Beispiel nach einem Quiz): alle 10 Sekunden, beim Zurückkehren zur Seite und beim Seitenwechsel.
   Auf der Aufgabenseite nicht, dort zählt die Münzen-Animation selbst. */
/** Im Modus «Lernen» (Lektionen) gibt es keine Coins und Sterne, darum auch keine Münzanzeige */
const imLernen = computed(() => route.path.startsWith('/schueler/lektion') || route.query.vertiefen === '1')
/** Startbildschirm, «Lernen» und Vertiefen: ohne Sidequests-Menü und ohne Coins. Der Konto-Knopf ist überall da. */
const schlicht = computed(() => !!route.meta.schlicht || route.query.vertiefen === '1')
let coinsLaeuft = false
async function coinsFrischen() {
  if (coinsLaeuft || !kind.value || lehrpersonModus.value || document.hidden || route.path.startsWith('/schueler/aufgabe')) return
  coinsLaeuft = true
  try {
    const c = await echteCoinsFrischLaden()
    const roh = startRoh.value
    if (c !== null && roh && roh.schueler.coins !== c) startRoh.value = { ...roh, schueler: { ...roh.schueler, coins: c } }
  } finally {
    coinsLaeuft = false
  }
}
/* Schaltet die Lehrperson einen Kurs, ein Thema oder eine Farbe um, sieht es das Kind ohne Neuladen.
   Nur auf Übersichtsseiten: Während Aufgaben, Lektionen, Duellen und Quiz bleibt alles, wie es ist. */
const UEBERSICHT = /^\/schueler(\/(sidequests|kurse(\/[^/]+)?|lernen))?\/?$/
let kurseZuletzt = Date.now()
let kurseLaeuft = false
async function kurseHolen() {
  if (kurseLaeuft || !kind.value || lehrpersonModus.value || ansichtGewuenscht.value || document.hidden || !UEBERSICHT.test(route.path) || Date.now() - kurseZuletzt < 10_000) return
  kurseLaeuft = true
  kurseZuletzt = Date.now()
  try {
    if (await kurseFrischen()) start.value = await api.getSchuelerStart(testSchuelerId.value)
  } catch {
    /* Beim nächsten Mal wieder */
  } finally {
    kurseLaeuft = false
  }
}
let coinsTimer = 0
let sperreTimer = 0
/* Sperrt die Lehrperson «Sidequests» oder «Lernen», während ein Kind darin ist, geht es zurück zum Startbildschirm */
async function sperrePruefen() {
  if (document.hidden) return
  await sperreFrischen(true)
  sperreJetzt.value = Date.now()
  if (ortGesperrt(route) && !darfFertigMachen(route)) void router.replace('/schueler')
  else if (ortAus(route)) void router.replace('/schueler/sidequests')
}

/* «Aktivität»: alle 30 Sekunden ein Lebenszeichen, auch im Hintergrund (dann gilt man als «inaktiv») */
let daTimer = 0
let letzteEingabe = Date.now()
function daMelden() {
  if (!kind.value || lehrpersonModus.value || route.meta.vorschau) return
  void kindStatus(!document.hidden, (Date.now() - letzteEingabe) / 1000, liveStand.value).catch(() => undefined)
}
const EINGABEN = ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel'] as const
function eingabe() {
  const war = Date.now() - letzteEingabe
  letzteEingabe = Date.now()
  /* Nach einer Pause sofort wieder melden */
  if (war > 180_000) daMelden()
}
watch(liveStand, () => daMelden())

const sichtbarWieder = () => { if (!document.hidden) { void coinsFrischen(); void kurseHolen() } daMelden() }
onMounted(() => {
  for (const e of EINGABEN) window.addEventListener(e, eingabe, { passive: true, capture: true })
  daTimer = window.setInterval(daMelden, 30_000)
  coinsTimer = window.setInterval(() => void coinsFrischen(), 5_000)
  sperreTimer = window.setInterval(() => { void sperrePruefen(); void kurseHolen() }, 15_000)
  void sperrePruefen()
  document.addEventListener('visibilitychange', sichtbarWieder)
})
onBeforeUnmount(() => {
  window.clearInterval(coinsTimer)
  window.clearInterval(sperreTimer)
  window.clearInterval(daTimer)
  for (const e of EINGABEN) window.removeEventListener(e, eingabe, { capture: true })
  coinsLive?.()
  document.removeEventListener('visibilitychange', sichtbarWieder)
})
watch(() => route.path, () => { void coinsFrischen(); void kurseHolen() })

/** Echt angemeldetes Kind (sonst null: dann Beispiel-Kind zum Ausprobieren) */
const kind = ref<AngemeldetesKind | null>(null)
provide(kindKey, kind)
/* Gleich nach dem Anmelden einmal melden */
watch(() => kind.value?.id, () => daMelden())

let coinsLive: (() => void) | null = null
/* Live-Meldung der Datenbank: Sobald sich die Coins des Kindes ändern, steht die neue Zahl oben (auf der Aufgabenseite zählt die Animation selbst) */
watch(
  kind,
  (k) => {
    coinsLive?.()
    coinsLive = null
    if (!k) return
    coinsLive = coinsLiveBeobachten((id, c) => {
      const roh = startRoh.value
      if (id !== k.id || lehrpersonModus.value || route.path.startsWith('/schueler/aufgabe') || !roh || roh.schueler.coins === c) return
      echteCoinsUebernehmen(c)
      startRoh.value = { ...roh, schueler: { ...roh.schueler, coins: c } }
    }, k.id)
  },
  { immediate: true },
)
watch(
  testSchuelerId,
  async (id) => {
    geladen.value = false
    const echt = await aktuellesKind().catch(() => null)
    kind.value = echt
    const ansehen = ansichtGewuenscht.value
    if (ansehen && (echt || !(await aktuelleLehrperson().catch(() => null)))) {
      /* Ein angemeldeter Schüler oder jemand ohne Anmeldung bekommt nie eine fremde Ansicht */
      ansichtVergessen()
      ansichtGewuenscht.value = null
      if (!echt) return void router.replace('/anmelden')
    } else if (ansehen) {
      lehrpersonModus.value = false
      if (id !== ECHTES_KIND_ID) {
        testSchuelerId.value = ECHTES_KIND_ID
        return
      }
      angesehen.value = await ansichtVerbinden(ansehen.schuelerId).catch(() => null)
      if (!angesehen.value) {
        ansichtFehler.value = true
        geladen.value = true
        return
      }
      await sperreFrischen(true)
      if (ortAus(route)) void router.replace('/schueler/sidequests')
      await api.getKlassenkameraden(ECHTES_KIND_ID).catch(() => [])
    }
    if (echt) {
      lehrpersonModus.value = false
      /* Echtes Kind: läuft über das Beispiel-Kind «Neu angemeldet», mit seinem Stand aus der Datenbank */
      await echtesKindVerbinden(echt.id).catch(() => false)
      /* Namen der Mitschüler und Einladungen zum Duell */
      await api.getKlassenkameraden(ECHTES_KIND_ID).catch(() => [])
      liveDuellStarten(echt.id)
      if (id !== ECHTES_KIND_ID) {
        testSchuelerId.value = ECHTES_KIND_ID
        return
      }
    }
    const daten = await api.getSchuelerStart(id)
    /* Inhalte sind noch Beispieldaten. Der Name kommt schon vom echten Kind. */
    const vorname = angesehen.value?.vorname ?? echt?.vorname
    if (daten && vorname) {
      daten.schueler = { ...daten.schueler, spielername: vorname }
    }
    await lernenPruefen(id, daten?.kurse.map((k) => k.fachId) ?? [])
    start.value = daten
    geladen.value = true
    /* Erste Anmeldung: zuerst die Figur wählen */
    startfigurOffen.value = !!echt && (await api.getStartfigurOffen(ECHTES_KIND_ID).catch(() => false))
  },
  { immediate: true },
)

const startfigurOffen = ref(false)
/** Die Figur wählt man auf der Startseite. Aufgaben, Lektionen, das Live-Quiz und eine Einladung zum Duell gehen vor. */
const startfigurJetzt = computed(() => ['/schueler', '/schueler/sidequests'].includes(route.path.replace(/\/$/, '')) && !liveDuell.value && !liveHinweis.value)
const startfigurLaeuft = ref(false)
const startfigurFehler = ref('')
async function waehleStartfigur(figurId: string) {
  if (startfigurLaeuft.value) return
  startfigurLaeuft.value = true
  startfigurFehler.value = ''
  try {
    const gewaehlt = await api.waehleStartfigur(ECHTES_KIND_ID, figurId)
    if (!gewaehlt) {
      startfigurFehler.value = 'Das hat nicht geklappt. Versuche es nochmals.'
      return
    }
    const daten = await api.getSchuelerStart(ECHTES_KIND_ID)
    if (daten && kind.value) startRoh.value = { ...daten, schueler: { ...daten.schueler, spielername: kind.value.vorname } }
    startfigurOffen.value = false
  } finally {
    startfigurLaeuft.value = false
  }
}

async function abmelden() {
  /* In der Ansicht wird niemand abgemeldet, auch nicht die Lehrperson */
  if (ansichtGewuenscht.value) {
    ansichtBeenden()
  } else if (kind.value) {
    await kindWeg().catch(() => undefined)
    await meldeKindAb()
    liveDuellBeenden()
    echtesKindTrennen()
    kind.value = null
    await router.push('/anmelden')
  } else {
    await router.push('/lehrperson/testen')
  }
}

const hilfeOffen = ref(false)
/* Beim Testen ohne echtes Kind erklären die Chat-Knöpfe nur, was ein Kind sieht */
watchEffect(() => (chatProbe.value = !chatGesperrt.value && !kind.value && !!start.value && !route.meta.vorschau))
onBeforeUnmount(() => (chatProbe.value = false))
const kontoOffen = ref(false)
const klasseOffen = ref(false)

/** Schweizer Schreibweise: 12’480 */
/* In der Vorschau im Editor: ein Beispiel-Kontostand, wie ihn ein Kind hätte */
const coinsText = (n: number) => (route.meta.vorschau ? '250' : lehrpersonModus.value ? '∞' : tausender(n))
</script>

<template>
  <div ref="aussenEl" :data-chat="chatOffen" class="aussen" :class="{ 'aussen--vollbild': route.meta.vollbild && kind, 'aussen--handy': handy, 'aussen--fokus': handy && route.meta.fokus, 'aussen--scroll': !handy && (route.meta.fokus || route.meta.scrollt) }">
  <div class="seite" :class="{ 'seite--eng': eng }" :style="buehneStil">
    <header class="kopf" :inert="route.meta.vorschau === true || undefined">
      <button type="button" class="logo" aria-label="Sidequests, zur Startseite" @click="gehe(ersteSeite)">
        <LogoMarke :size="34" />
        <span>Sidequests</span>
      </button>

      <button v-if="ansichtGewuenscht" type="button" class="testband" @click="ansichtBeenden">
        Du siehst die Ansicht von {{ angesehen ? `${angesehen.vorname} ${angesehen.initial}.` : 'einem Schüler' }} · Zurück
      </button>

      <button v-else-if="!kind && !route.meta.vorschau" type="button" class="testband" @click="gehe('/lehrperson/testen')">
        {{ lehrpersonModus ? 'Du testest als Lehrperson' : 'Du testest als Test-Kind' }} · Zurück zum Lehrer-Hub
      </button>

      <nav v-if="!schlicht" class="menue" aria-label="Hauptmenü">
        <button
          v-for="punkt in menu"
          :key="punkt.id"
          type="button"
          class="menue__punkt"
          @click="gehe(punkt.to)"
          :class="{ 'menue__punkt--aktiv': route.meta.menu === punkt.id }"
          :aria-current="route.meta.menu === punkt.id ? 'page' : undefined"
        >
          <MenueSymbol :name="punkt.symbol" :size="handy ? 26 : 28" />
          <span class="menue__wort">{{ punkt.label }}</span>
          <span v-if="route.meta.menu === punkt.id" class="menue__strich" />
        </button>
      </nav>

      <div class="rechts">
        <p v-if="start && !imLernen && !schlicht" class="muenzen" data-muenzstand :aria-label="`${coinsText(start.schueler.coins)} Coins`">
          <MuenzeSymbol :size="32" />
          {{ coinsText(start.schueler.coins) }}
        </p>
        <ChatPost v-if="!route.meta.pruefung && !chatGesperrt && kind && !lehrpersonModus && !route.meta.vorschau" :key="kind.id" />
        <ChatKnopf v-else-if="chatProbe && !route.meta.pruefung" @click="chatTest = true" />
        <KontoMenue v-if="start" :name="start.schueler.spielername" :figur="start.schueler.figur" :ende-text="ansichtGewuenscht ? 'Ansicht beenden' : 'Abmelden'" @konto="kontoOffen = true" @klasse="klasseOffen = true" @hilfe="hilfeOffen = true" @ende="abmelden" />
      </div>
    </header>

    <main class="inhalt" :class="`richtung--${richtung}`">
      <NochNichtGespeichert />
      <RouterView v-if="start" v-slot="{ Component, route: seite }">
        <Transition name="seitenwechsel" mode="out-in" @after-leave="nachOben">
          <div :key="seite.path" class="wechsel"><component :is="Component" /></div>
        </Transition>
      </RouterView>
      <div v-else-if="ansichtFehler" class="leer-seite">
        <h1>Ansicht nicht möglich</h1>
        <p>Diese Ansicht konnte nicht geladen werden. Du kannst nur deine eigenen Schüler ansehen.</p>
        <button type="button" class="textknopf" @click="ansichtBeenden">Zurück zum Lehrer-Hub</button>
      </div>
      <div v-else-if="geladen" class="leer-seite">
        <h1>Kind nicht gefunden</h1>
        <p>Dieses Test-Kind gibt es nicht (mehr).</p>
        <button type="button" class="textknopf" @click="gehe('/lehrperson/testen')">Zurück zum Lehrer-Hub</button>
      </div>
    </main>

    <LiveDuellFenster v-if="kind && !route.meta.vorschau && !route.meta.pruefung" />
    <StartFigurWahl v-if="startfigurOffen" v-show="startfigurJetzt" :beschaeftigt="startfigurLaeuft" :fehler="startfigurFehler" @waehle="waehleStartfigur" />

    <AppModal v-model:offen="kontoOffen" titel="Mein Konto">
      <PasswortAendern v-if="kind" />
      <p v-else-if="ansichtGewuenscht">Hier ändert der Schüler sein Passwort. In deiner Ansicht geht das nicht.</p>
      <p v-else>Als Test-Kind hast du kein eigenes Passwort.</p>
    </AppModal>

    <AppModal v-model:offen="klasseOffen" titel="Klasse beitreten">
      <KlasseBeitreten v-if="kind" />
      <p v-else>Hier tritt ein Kind mit dem Klassen-Code einer weiteren Klasse bei, auch bei einer anderen Lehrperson. Beim Testen geht das nicht.</p>
    </AppModal>

    <!-- Beim Testen gibt es kein echtes Gespräch: Der Knopf erklärt nur, was ein Kind hier sieht -->
    <AppModal v-model:offen="chatTest" titel="Chat">
      <p>Hier schreibt das Kind seiner Lehrperson. Beim Testen gibt es keinen Chat.</p>
      <p>Kinder sehen den Knopf nur, wenn der Chat in der Klasse eingeschaltet ist: Klasse öffnen, «Einstellungen», «Privater Chat».</p>
    </AppModal>

    <AppModal v-model:offen="hilfeOffen" titel="Hilfe">
      <div class="hilfe">
        <h3>So funktioniert Sidequests</h3>
        <ul>
          <li><strong>Üben:</strong> Wähle ein Fach und ein Thema. Eine Runde hat meistens 10 Aufgaben.</li>
          <li><strong>Coins:</strong> Für richtige Antworten bekommst du Coins. Damit kaufst du im Shop neue Sachen für deine Figur.</li>
          <li><strong>Sterne:</strong> Löse alle Aufgaben einer Runde beim ersten Versuch richtig. Dann bekommst du einen Stern und kommst ins nächste Level.</li>
          <li><strong>Hinweise:</strong> Kommst du nicht weiter, kauf dir einen Hinweis. Für den Stern darfst du das nur bei einer Aufgabe tun.</li>
          <li><strong>Flamme:</strong> Löse 10 Aufgaben an einem Tag richtig. Dann hast du dein Tagesziel geschafft.</li>
        </ul>
        <p>Hast du eine Frage? Frag deine Lehrperson.</p>
      </div>
    </AppModal>
  </div>
  <HandyHinweis v-if="handyHinweis !== 'aus'" :gesperrt="handyHinweis === 'sperren'" @weiter="handyWeiter" @zurueck="gehe('/schueler')" />
  </div>
</template>

<style scoped>
.hilfe h3 { margin: 0 0 var(--abstand-3); font-size: var(--text-gross); }
.hilfe ul { display: flex; flex-direction: column; gap: var(--abstand-3); margin: 0 0 var(--abstand-4); padding-left: var(--abstand-5); }
.hilfe p { margin: 0; }
@media(min-width:1050px){.aussen[data-chat=true]{width:calc(100vw - 416px)}}
.aussen {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: var(--seite-verlauf);
}

.seite {
  overflow: visible;
  display: flex;
  flex-direction: column;
  background: var(--seite-verlauf);
  color: var(--farbe-text);
  line-height: 1.2;
}

.kopf {
  position: relative;
  display: flex;
  align-items: center;
  height: var(--hoehe-kopf);
  box-sizing: border-box;
  padding: 0 var(--seitenrand);
  flex-shrink: 0;
  background: none;
}

.kopf::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 1px;
  background: var(--kopf-linie);
}

.logo,
.menue__punkt,
.textknopf {
  border: 0;
  padding: 0;
  background: none;
  font-family: inherit;
  cursor: pointer;
}

.textknopf {
  color: var(--farbe-text-leise);
  font-size: var(--text-alle-kurse);
  text-decoration: underline;
}

.logo {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  color: var(--farbe-text-hell);
  font-size: var(--text-logo);
  font-weight: 700;
  text-decoration: none;
}

.testband {
  position: fixed;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 50;
  padding: 8px 18px;
  border: 1px solid var(--kopf-linie);
  border-radius: 999px;
  background: rgb(20 28 48 / 0.95);
  color: var(--farbe-text-hell);
  font: inherit;
  font-size: 15px;
  white-space: nowrap;
  cursor: pointer;
}

.testband:hover {
  background: rgb(255 255 255 / 0.16);
  color: var(--farbe-text-hell);
}

.aussen--handy .testband {
  display: none;
}

.menue {
  display: flex;
  gap: 6px;
  margin-left: 48px;
  height: var(--hoehe-kopf);
}

.menue__punkt {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: var(--hoehe-kopf);
  gap: 9px;
  padding: 0 14px;
  font-family: inherit;
  font-size: 19px;
  font-weight: 700;
  color: var(--menue-aus);
  text-decoration: none;
  transition: color 0.2s ease;
}

.menue__punkt svg {
  transition: transform 0.2s ease, filter 0.2s ease;
}

.menue__punkt:hover svg {
  filter: drop-shadow(0 0 8px var(--menue-leuchten));
}

.menue__punkt:hover {
  color: var(--menue-an);
}

.menue__punkt--aktiv {
  color: var(--menue-an);
}

.menue__punkt--aktiv svg {
  filter: drop-shadow(0 0 8px var(--menue-leuchten));
}

.menue__strich {
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 0;
  height: 3px;
  border-radius: 4px;
  background: var(--menue-strich);
  box-shadow: 0 0 14px 1px var(--menue-strich-leuchten);
}

.seite--eng .menue { gap: 0; margin-left: 28px; }
.seite--eng .menue__punkt { padding: 0 12px; }
.seite--eng .menue__punkt svg { display: none; }
.seite--eng .menue__strich { left: 12px; right: 12px; }

.rechts {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 14px;
}

.muenzen {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 42px;
  margin: 0;
  padding-right: 6px;
  color: var(--muenze-text);
  font-size: var(--text-muenze);
  font-weight: 600;
  letter-spacing: 0.01em;
}

a:focus-visible,
button:focus-visible {
  outline: 3px solid var(--farbe-fokus);
  outline-offset: 2px;
}

.inhalt {
  flex: 1;
  box-sizing: border-box;
  padding: 24px var(--seitenrand);
  display: flex;
  flex-direction: column;
  gap: var(--abstand-abschnitte);
  min-height: 0;
}

/* Weicher Seitenwechsel: die alte Seite gleitet leise zur Seite und blendet aus, die neue gleitet ein.
   Die Teile der neuen Seite (Karte, Abschnitte) kommen einer nach dem anderen dazu. */
.wechsel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--abstand-abschnitte);
  min-height: 0;
  min-width: 0;
}
.inhalt { position: relative; }
/* Die leere Meldung «Noch nicht gespeichert» braucht keinen Platz */
.inhalt > :deep([role='status']:empty) { position: absolute; }
  /* Jeder Teil einer Seite gleitet beim Erscheinen sanft von unten ein, auch wenn er erst nach dem Laden dazukommt */
  .wechsel > * { animation: seite-ein 480ms cubic-bezier(0.16, 1, 0.3, 1) backwards; }
  .wechsel > :nth-child(2) { animation-delay: 50ms; }
  .wechsel > :nth-child(3) { animation-delay: 100ms; }
  .wechsel > :nth-child(4) { animation-delay: 150ms; }
  .wechsel > :nth-child(n + 5) { animation-delay: 200ms; }
  .richtung--vor .wechsel > * { --ein-x: 18px; }
  .richtung--zurueck .wechsel > * { --ein-x: -18px; }
  /* Die alte Seite blendet zuerst ganz schnell aus, dann gleitet die neue ein: nie liegen zwei Seiten übereinander */
  .seitenwechsel-leave-active { transition: opacity 110ms ease-in; }
  .seitenwechsel-leave-to { opacity: 0; }
@keyframes seite-ein {
  from { opacity: 0; transform: translate3d(var(--ein-x, 0px), 14px, 0); }
  to { opacity: 1; transform: none; }
}

/* ---------- Handy ---------- */
.aussen--handy {
  width: 100%;
  height: auto;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: visible;
}
.aussen--handy .seite {
  min-height: 100dvh;
}
.aussen--handy .kopf {
  height: var(--hoehe-kopf-handy);
  padding: 0 var(--seitenrand-handy);
  gap: 10px;
}
.aussen--handy .logo span {
  display: none;
}
.aussen--handy .rechts {
  gap: 8px;
}
.aussen--handy .muenzen {
  font-size: var(--text-muenze-handy);
}
.aussen--handy .inhalt {
  padding: 16px var(--seitenrand-handy) calc(var(--hoehe-menue-handy) + 28px + env(safe-area-inset-bottom));
}
/* Das Menü sitzt als feste Leiste unten, mit grossen Symbolen zum Tippen */
.aussen--handy .menue {
  position: fixed;
  z-index: 50;
  left: 0;
  right: 0;
  bottom: 0;
  height: calc(var(--hoehe-menue-handy) + env(safe-area-inset-bottom));
  margin: 0;
  gap: 0;
  padding: 0 4px env(safe-area-inset-bottom);
  justify-content: space-around;
  background: var(--menue-handy-flaeche);
  border-top: 1px solid var(--kopf-linie);
  box-shadow: var(--menue-handy-schatten);
}
.aussen--handy .menue__punkt {
  flex: 1;
  width: auto;
  height: var(--hoehe-menue-handy);
  flex-direction: column;
  gap: 3px;
  padding: 0;
  font-size: 13px;
}
.aussen--handy .menue__strich {
  top: 0;
  bottom: auto;
}
/* Bei den Aufgaben ist das Menü unten weg, damit mehr Platz bleibt */
.aussen--fokus .menue { display: none; }
/* Live-Quiz: füllt den ganzen Bildschirm. Wer als Lehrperson testet, behält die Kopfzeile für den Rückweg. */
.aussen--vollbild .kopf { display: none; }
/* Aufgaben-Seite am Computer: wird der Inhalt länger als das Fenster, scrollt die ganze Seite */
.aussen--scroll { overflow-x: hidden; overflow-y: auto; scrollbar-width: none; }
.aussen--scroll::-webkit-scrollbar { display: none; }
.aussen--fokus .inhalt { padding-bottom: 24px; }
.aussen--vollbild .inhalt { padding: 0; }
.aussen--scroll .inhalt { flex: 1 0 auto; min-height: auto; }
</style>

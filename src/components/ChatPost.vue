<script setup lang="ts">
/* Der Chat zwischen der Lehrperson und einem Schüler. Lehrperson: Knopf in der Kopfzeile, Leiste am rechten Rand: zuerst die Liste, dann das Gespräch.
   Schüler: Knopf in der Kopfzeile, Fenster am rechten Rand neben der Aufgabe. Verläufe lädt nur die Datenbank (chat_liste, chat_dialog). */
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { chatDialog, chatDownload, chatListe, chatUpload, tafelBlaetterLaden, tafelBlattLaden, tagText, uhrzeit, type ChatAnsicht, type Kontakt, type Nachricht, type TafelBlattKurz } from '../api'
import { chatAktiv, chatAnsicht, chatBild, chatFrage, chatOffen } from '../composables/chat'
import { figurKarten } from '../assets/design'
import AppIcon from '../icons/AppIcon.vue'
import ChatKnopf from './schueler/ChatKnopf.vue'
import ChatAufgabe from './ChatAufgabe.vue'
import ChatBild from './ChatBild.vue'
import type { TafelStart } from './ChatTafel.vue'
import BruchText from './schueler/BruchText.vue'
import { gleicheFrage, namenListe } from './chatGleiche'
import { chatZeit, neuerAbschnitt } from './chatZeit'

/* Das Whiteboard ist gross: erst laden, wenn eines da ist */
const ChatTafel = defineAsyncComponent(() => import('./ChatTafel.vue'))
const ChatTafelBild = defineAsyncComponent(() => import('./ChatTafelBild.vue'))

const props = defineProps<{ lehrer?: boolean }>()
const router = useRouter()

/** Ein Tipp schreibt den Satz ins Feld, so kann man ihn noch ändern */
const SAETZE_LEHRER = ['Schau dir den Hinweis an.', 'Komm morgen kurz zu mir.', 'Gut gemacht!']
const SAETZE_KIND = ['Ich verstehe die Frage nicht.', 'Wie fange ich an?']
const SAETZE_NACH_FEHLER = ['Ich verstehe die Frage nicht.', 'Warum ist meine Antwort falsch?']

const fenster = ref<HTMLDialogElement | null>(null)
const verlauf = ref<HTMLElement | null>(null)
const dateiwahl = ref<HTMLInputElement | null>(null)
const feld = ref<HTMLTextAreaElement | null>(null)
const offen = ref(false)
const geladen = ref(false)
const kontakte = ref<Kontakt[]>([])
const ziel = ref<Kontakt>()
const post = ref<Nachricht[]>([])
const text = ref('')
const datei = ref<File>()
const fehler = ref('')
const wartet = ref(false)
const mehr = ref(false)
const suche = ref('')
const sucht = ref(false)
const suchfeld = ref<HTMLInputElement | null>(null)
/** Lehrperson: die Liste zeigt alle Schüler, um ein neues Gespräch zu beginnen */
const neuWaehlen = ref(false)
/** Die Aufgabe oder der Lernschritt, zu dem das Kind gerade fragt */
const frage = ref('')
const ansicht = ref<ChatAnsicht>()
const vorschau = ref<File>()
const erstellt = ref(false)
/** Bei welchen Nachrichten die Lösung statt der Antwort zu sehen ist, und welche gross offen ist */
const loesung = ref(new Set<number>())
const gross = ref<Nachricht>()
/** Nur Nachrichten nach dieser steigen sichtbar auf, nicht der ganze Verlauf beim Öffnen */
const bekannt = ref(Infinity)
/** Die Leiste gleitet gerade hinaus */
const geht = ref(false)
const entwuerfe = new Map<string, string>()

const kennung = (c: Kontakt) => c.klasse + c.kind
const vorname = (c: Kontakt) => c.name.split(' ')[0]
const figur = (c: Kontakt) => (props.lehrer && c.figur ? figurKarten[c.figur.replace(/^figur-/, '')] : undefined)
const ungelesen = computed(() => kontakte.value.filter((c) => c.neu).length)
const mehrereKlassen = computed(() => new Set(kontakte.value.map((c) => c.klasse)).size > 1)
const letzte = computed(() => post.value.at(-1))
const passt = (c: Kontakt) => `${c.name} ${c.kurs}`.toLowerCase().includes(suche.value.trim().toLowerCase())
const gruppen = computed(() => {
  const liste = kontakte.value.filter(passt)
  if (neuWaehlen.value) {
    const nachKlasse = new Map<string, Kontakt[]>()
    for (const c of [...liste].sort((a, b) => a.name.localeCompare(b.name, 'de-CH'))) nachKlasse.set(c.klasse, [...(nachKlasse.get(c.klasse) ?? []), c])
    return [...nachKlasse.values()].map((l) => ({ titel: l[0]!.kurs, liste: l }))
  }
  if (!props.lehrer) return [{ titel: 'Deine Lehrpersonen', liste }]
  const da = liste.filter((c) => c.zeit)
  return [
    { titel: 'Wartet auf Antwort', liste: da.filter((c) => c.wartet) },
    { titel: 'Weitere Gespräche', liste: da.filter((c) => !c.wartet) },
  ].filter((g) => g.liste.length)
})
/** Das Kind hat bei dieser Aufgabe schon falsch geantwortet */
const hatFehler = computed(() => !!ansicht.value && (!ansicht.value.stand.offen || Number(ansicht.value.stand.versuch) > 0))
const saetze = computed(() => (props.lehrer ? SAETZE_LEHRER : !frage.value ? [] : hatFehler.value ? SAETZE_NACH_FEHLER : SAETZE_KIND))
const zeigeSaetze = computed(() => !text.value && saetze.value.length > 0 && (!props.lehrer || letzte.value?.lehrer === false))
/** Lehrperson: andere, die gerade zur gleichen Aufgabe fragen. Die Antwort geht nur mit «Alle» auch an sie, jedes Kind bekommt sie in seinem eigenen Gespräch */
const gleiche = computed(() => (props.lehrer ? gleicheFrage(ziel.value, kontakte.value) : []))
const anAlle = ref(false)
const gesendet = ref('')
const istLernschritt = (n: { frage: string | null }) => !!n.frage?.startsWith('Lernen ·')

/* ---------- Laden ---------- */
let version = 0
let timer = 0
const unten = () => void nextTick(() => verlauf.value?.scrollTo(0, verlauf.value.scrollHeight))
/** Eine Aufgabe ist fertig geladen und höher geworden: unten bleiben, ausser man liest gerade weiter oben */
function gewachsen(mehrHoehe: number) {
  const v = verlauf.value
  if (v && v.scrollHeight - v.scrollTop - v.clientHeight < mehrHoehe + 160) unten()
}
async function laden(c: Kontakt, extra: Parameters<typeof chatDialog>[1] = {}) {
  const nr = ++version
  const daten = await chatDialog(c, extra)
  if (version !== nr || ziel.value !== c) return
  const alt = letzte.value?.id
  if (extra.vor) {
    const h = verlauf.value?.scrollHeight ?? 0
    post.value = [...daten, ...post.value]
    await nextTick()
    if (verlauf.value) verlauf.value.scrollTop += verlauf.value.scrollHeight - h
  } else {
    const start = daten[0]?.id
    post.value = [...post.value.filter((n) => start !== undefined && n.id < start), ...daten]
    if (alt !== letzte.value?.id) unten()
    if (bekannt.value === Infinity) bekannt.value = letzte.value?.id ?? 0
  }
  if (extra.vor || !alt) mehr.value = daten.length === 50
}
function reset() {
  if (ziel.value) entwuerfe.set(kennung(ziel.value), text.value)
  version++
  ziel.value = undefined
  post.value = []
  bekannt.value = Infinity
  text.value = ''
  mehr.value = false
  anAlle.value = false
  gesendet.value = ''
  gross.value = undefined
  tafelOffen.value = undefined
  plusZu()
  loesung.value = new Set()
  dateiWeg()
  fehler.value = ''
}
async function waehlen(c: Kontakt) {
  if (wartet.value || (ziel.value && kennung(ziel.value) === kennung(c))) return
  reset()
  ziel.value = c
  text.value = entwuerfe.get(kennung(c)) ?? ''
  neuWaehlen.value = sucht.value = false
  suche.value = ''
  try {
    await laden(c)
    void aktualisieren()
  } catch {
    fehler.value = 'Das Gespräch konnte nicht geladen werden.'
  }
}
let laeuft = false
async function aktualisieren() {
  if (laeuft || document.hidden || wartet.value) return
  laeuft = true
  try {
    const daten = await chatListe()
    kontakte.value = daten
    geladen.value = true
    if (!props.lehrer) chatAktiv.value = !!daten.length
    const c = ziel.value
    if (!offen.value || !c || wartet.value) return
    const jetzt = daten.find((a) => kennung(a) === kennung(c))
    if (!jetzt) {
      reset()
      verwerfen()
      return
    }
    Object.assign(c, jetzt)
    if (jetzt.neu || jetzt.zeit !== (letzte.value?.zeit ?? null)) await laden(c, { gesehen: letzte.value?.id })
  } catch {
    if (offen.value) fehler.value = 'Keine Verbindung. Es wird gleich nochmals versucht.'
  } finally {
    laeuft = false
  }
}
watch(kontakte, () => { if (fehler.value.startsWith('Keine Verbindung')) fehler.value = '' })
function planen() {
  clearTimeout(timer)
  timer = window.setTimeout(() => { void aktualisieren(); planen() }, offen.value ? 5000 : 30000)
}

watch(() => gleiche.value.length, (n, vorher) => { if (!n) anAlle.value = false; if (n && !vorher) gewachsen(140) })

/* ---------- Öffnen und schliessen ---------- */
let ende = 0
function oeffnen() {
  clearTimeout(ende)
  geht.value = false
  if (!fenster.value?.open) {
    if (props.lehrer) fenster.value?.showModal()
    else fenster.value?.show()
  }
  offen.value = true
  chatOffen.value = true
  if (!props.lehrer && kontakte.value.length === 1) void waehlen(kontakte.value[0]!)
  void aktualisieren()
  planen()
}
function zu() {
  if (!fenster.value?.open || geht.value) return
  geht.value = true
  ende = window.setTimeout(() => fenster.value?.close(), 200)
}
function suchen() {
  sucht.value = !sucht.value
  suche.value = ''
  if (sucht.value) void nextTick(() => suchfeld.value?.focus())
}
function geschlossen() {
  clearTimeout(ende)
  geht.value = sucht.value = false
  suche.value = ''
  offen.value = false
  chatOffen.value = false
  neuWaehlen.value = false
  reset()
  verwerfen()
  planen()
}
function esc(e: Event) {
  /* Esc in einem Fenster des Whiteboards schliesst nur dieses */
  if ((e.target as Element).closest?.('dialog') !== fenster.value) return
  e.preventDefault()
  if (plus.value) plusZu()
  else if (tafelOffen.value) void tafelRef.value?.zu()
  else if (gross.value) gross.value = undefined
  else if (!wartet.value) zu()
}
function verwerfen() {
  frage.value = ''
  ansicht.value = undefined
  vorschau.value = undefined
  erstellt.value = false
  chatBild.value = undefined
}
watch(chatFrage, async (f) => {
  if (!f || props.lehrer || wartet.value) return
  chatFrage.value = ''
  const bild = chatBild.value
  frage.value = f
  ansicht.value = chatAnsicht.value
  vorschau.value = undefined
  erstellt.value = !!bild
  oeffnen()
  unten()
  if (!bild) return
  const fertig = await bild
  if (chatBild.value !== bild) return
  vorschau.value = fertig
  erstellt.value = false
  if (!fertig) fehler.value = 'Das Bild fehlt. Nur der Text wird mitgeschickt.'
})
watch(() => router.currentRoute.value.path, () => zu())
watch(() => router.currentRoute.value.query.chat, (q) => { if (props.lehrer && q) void nextTick(() => { oeffnen(); void router.replace({ query: {} }) }) }, { immediate: true })
onMounted(() => { void aktualisieren(); planen() })
onBeforeUnmount(() => {
  clearTimeout(timer)
  clearTimeout(ende)
  version++
  chatOffen.value = false
  if (!props.lehrer) { chatAktiv.value = false; verwerfen() }
})

/* ---------- Schreiben ---------- */
async function aktion(fn: (c: Kontakt) => Promise<void>) {
  if (!ziel.value || wartet.value) return
  wartet.value = true
  fehler.value = ''
  try {
    await fn(ziel.value)
  } catch {
    fehler.value ||= 'Das hat nicht geklappt. Bitte versuche es nochmals.'
  } finally {
    wartet.value = false
    void aktualisieren()
  }
}
function satz(s: string) {
  text.value = s
  void nextTick(() => feld.value?.focus())
}
const darfSenden = computed(() => !wartet.value && !erstellt.value && (!!text.value.trim() || !!datei.value))
function senden() {
  if (!darfSenden.value) return
  void aktion(async (c) => {
    const f = datei.value ?? vorschau.value
    const inhalt = text.value.trim() || 'Anhang'
    const andere = anAlle.value ? [...gleiche.value] : []
    const da: string[] = []
    gesendet.value = ''
    /* Zuerst die anderen: Klappt es bei jemandem nicht, wartet dieses Gespräch noch, und ein neuer Versuch geht nur an die, die noch fehlen */
    for (const a of andere) {
      try {
        await chatDialog(a, { nachricht: inhalt, anhang: f ? await chatUpload(a, f) : undefined, gesehen: a.id ?? undefined })
      } catch (e) {
        if (da.length) fehler.value = `${namenListe(da)} ${da.length === 1 ? 'hat' : 'haben'} die Antwort schon. Tippe nochmals auf Senden für die anderen.`
        throw e
      }
      a.wartet = a.neu = false
      da.push(vorname(a)!)
    }
    const anhang = f ? await chatUpload(c, f) : undefined
    await laden(c, { nachricht: inhalt, aufgabe: frage.value || undefined, p_ansicht: ansicht.value, anhang, gesehen: letzte.value?.id })
    text.value = ''
    anAlle.value = false
    if (andere.length) gesendet.value = `Gesendet an ${namenListe([c, ...andere].map((a) => vorname(a)!), 4)}.`
    entwuerfe.delete(kennung(c))
    verwerfen()
    dateiWeg()
    unten()
  })
}
/* Am Tablet und Handy macht Enter eine neue Zeile, gesendet wird mit dem Knopf */
function enter(e: KeyboardEvent) {
  if (e.shiftKey || e.isComposing || window.matchMedia('(pointer: coarse)').matches) return
  e.preventDefault()
  senden()
}
function dateiWeg() {
  datei.value = undefined
  if (dateiwahl.value) dateiwahl.value.value = ''
}
function anhaengen() {
  const f = dateiwahl.value?.files?.[0]
  fehler.value = ''
  if (f && (f.size > 5242880 || !['image/png', 'image/webp', 'image/jpeg', 'application/pdf'].includes(f.type))) {
    dateiWeg()
    fehler.value = 'Bitte wähle ein Bild oder PDF bis 5 MB.'
  } else datei.value = f
}
const erledigt = () => aktion((c) => laden(c, { gesehen: letzte.value?.id, fertig: !letzte.value?.erledigt }))
function loesungUm(id: number) {
  const neu = new Set(loesung.value)
  if (!neu.delete(id)) neu.add(id)
  loesung.value = neu
}

/* ---------- Whiteboard ---------- */
/** Gross offen: ein geschicktes Blatt, oder (nur Lehrperson) ein neues mit diesem Anfang */
const tafelOffen = ref<{ blatt?: string; start?: TafelStart }>()
const tafelRef = ref<{ zu: () => Promise<void> } | null>(null)
/** Das Menü hinter «+» der Lehrperson: zuerst die Wahl, dann die Blätter der Klasse */
const plus = ref<'' | 'wahl' | 'blaetter'>('')
const plusWurzel = ref<HTMLElement | null>(null)
const blaetter = ref<TafelBlattKurz[]>()
function plusZu() {
  plus.value = ''
  blaetter.value = undefined
}
function plusKnopf() {
  if (!props.lehrer) dateiwahl.value?.click()
  else if (plus.value) plusZu()
  else plus.value = 'wahl'
}
function daneben(e: Event) {
  if (plus.value && !plusWurzel.value?.contains(e.target as Node)) plusZu()
}
const eigenerName = () => `Für ${vorname(ziel.value!)}`.slice(0, 60)
function neueTafel(start?: Partial<TafelStart>) {
  plusZu()
  tafelOffen.value = { start: { name: eigenerName(), hintergrund: 'leer', teile: [], ...start } }
}
async function blaetterZeigen() {
  plus.value = 'blaetter'
  const c = ziel.value!
  try {
    const liste = await tafelBlaetterLaden(c.klasse)
    if (ziel.value === c && plus.value) blaetter.value = liste
  } catch {
    plusZu()
    fehler.value = 'Die Whiteboards konnten nicht geladen werden.'
  }
}
/** Ein vorhandenes Blatt kommt als eigene Kopie ins Gespräch: Was später auf dem Blatt der Klasse steht, sieht der Schüler nicht */
function blattNehmen(b: TafelBlattKurz) {
  void aktion(async (c) => {
    const voll = await tafelBlattLaden(b.id)
    if (!voll) throw new Error()
    neueTafel({ name: `${b.name.slice(0, 57 - vorname(c)!.length)} – ${vorname(c)}`.slice(0, 60), hintergrund: voll.hintergrund, teile: voll.teile })
  })
}
/** Die Frage des Schülers kommt aufs Whiteboard, dort erklären und zurückschicken */
const frageAufsBlatt = (f: string) => neueTafel({ teile: [{ art: 'aufgabe', id: crypto.randomUUID(), frage: f, antworten: [], x: 60, y: 80, breite: 560 }] })
function tafelSenden(blatt: string) {
  void aktion(async (c) => {
    await laden(c, { nachricht: text.value.trim() || 'Whiteboard', p_tafel: blatt, gesehen: letzte.value?.id })
    text.value = gesendet.value = ''
    entwuerfe.delete(kennung(c))
    tafelOffen.value = undefined
    unten()
  })
}
function tafelZu(ungesendet: boolean) {
  tafelOffen.value = undefined
  if (ungesendet) gesendet.value = 'Nicht gesendet. Du findest es beim «+» unter «Vorhandenes Whiteboard».'
}
</script>

<template>
  <button v-if="lehrer" type="button" class="chat-zugang" title="Nachrichten" :aria-label="ungelesen ? `Nachrichten, ${ungelesen} ungelesen` : 'Nachrichten'" @click="oeffnen">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
      <path d="M6 18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-8l-5 4Z" />
      <path d="M7 9h10M7 13h6" />
    </svg>
    <b v-if="ungelesen" aria-hidden="true">{{ ungelesen > 99 ? '99+' : ungelesen }}</b>
  </button>
  <ChatKnopf v-else-if="kontakte.length" :neu="ungelesen" @click="oeffnen" />

  <Teleport to="body">
    <dialog ref="fenster" class="chat" :class="[lehrer ? 'chat--lehrer' : 'chat--seite', { 'chat--weit': gross, 'chat--tafel': tafelOffen, 'chat--geht': geht }]" aria-label="Nachrichten" @keydown.stop @keydown.esc="esc" @cancel="esc" @close="geschlossen" @pointerdown="daneben" @click.self="lehrer && !wartet && zu()">
      <div class="innen">
        <aside v-if="!ziel">
          <header class="titel">
            <button v-if="neuWaehlen" type="button" class="still" aria-label="Zurück" @click="neuWaehlen = false"><AppIcon name="winkel-links" :size="24" /></button>
            <h2>{{ neuWaehlen ? 'Neue Nachricht' : 'Nachrichten' }}</h2>
            <template v-if="lehrer && !neuWaehlen && kontakte.length">
              <button type="button" class="still" aria-label="Suchen" :aria-expanded="sucht" @click="suchen"><AppIcon name="suche" :size="20" /></button>
              <button type="button" class="ruhig" @click="neuWaehlen = true"><AppIcon name="plus" :size="18" /> Neu</button>
            </template>
            <button type="button" class="still" aria-label="Schliessen" @click="zu"><AppIcon name="schliessen" :size="22" /></button>
          </header>
          <div class="liste">
            <input v-if="sucht || neuWaehlen" ref="suchfeld" v-model="suche" type="search" placeholder="Schüler suchen" aria-label="Schüler suchen" />
            <section v-for="g in gruppen" :key="g.titel">
              <h3>{{ g.titel }}</h3>
              <button v-for="c in g.liste" :key="kennung(c)" type="button" class="zeile" :class="{ glas: (c.wartet || !lehrer) && !neuWaehlen }" @click="waehlen(c)">
                <span class="figur"><img v-if="figur(c)" alt="" :src="figur(c)" /><template v-else>{{ c.name[0] }}</template></span>
                <span class="wer">
                  <b>{{ c.name }}</b> <small v-if="!neuWaehlen && (mehrereKlassen || !lehrer)">{{ c.kurs }}</small>
                  <span v-if="!neuWaehlen && c.vorschau" class="kurz">{{ c.von_mir ? 'Du: ' : '' }}{{ c.vorschau }}</span>
                </span>
                <span v-if="!neuWaehlen" class="wann">{{ c.zeit ? chatZeit(c.zeit) : '' }}<i v-if="c.neu" class="punkt"><span class="nur-vorlesen">ungelesen</span></i></span>
              </button>
            </section>
            <p v-if="geladen && !kontakte.length" class="hinweis">Schalte den Chat zuerst ein: Klasse öffnen, «Einstellungen», «Privater Chat».</p>
            <p v-else-if="geladen && !gruppen.length" class="hinweis">{{ suche ? 'Niemand gefunden.' : 'Noch keine Gespräche. Mit «Neu» schreibst du einem Schüler.' }}</p>
          </div>
          <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
        </aside>

        <main v-else :key="kennung(ziel)">
          <header class="glas">
            <button v-if="lehrer || kontakte.length > 1" type="button" class="still zurueck" :disabled="wartet" aria-label="Zurück zur Liste" @click="reset"><AppIcon name="winkel-links" :size="24" /></button>
            <span class="figur"><img v-if="figur(ziel)" alt="" :src="figur(ziel)" /><template v-else>{{ ziel.name[0] }}</template></span>
            <h2>{{ ziel.name }}<small>{{ lehrer ? ziel.kurs : 'Deine Lehrperson' }}{{ ziel.online ? ' · online' : '' }}</small></h2>
            <button v-if="lehrer && letzte && !letzte.lehrer" type="button" class="ruhig" :disabled="wartet" @click="erledigt"><AppIcon :name="letzte.erledigt ? 'rueckgaengig' : 'haken'" :size="18" /> {{ letzte.erledigt ? 'Wieder öffnen' : 'Erledigt' }}</button>
            <button type="button" class="still" :disabled="wartet" aria-label="Schliessen" @click="zu"><AppIcon name="schliessen" :size="22" /></button>
          </header>

          <div ref="verlauf" class="verlauf">
            <button v-if="mehr" type="button" class="ruhig mitte" @click="aktion((c) => laden(c, { vor: post[0]?.id }))">Ältere Nachrichten</button>
            <p v-if="!post.length && !frage" class="hinweis">{{ lehrer ? `Schreib ${vorname(ziel)} die erste Nachricht.` : 'Schreib deiner Lehrperson. Nur ihr zwei könnt das lesen.' }}</p>
            <template v-for="(n, i) in post" :key="n.id">
              <p v-if="neuerAbschnitt(n, post[i - 1])" class="tag"><time :datetime="n.zeit">{{ tagText(n.zeit) }}, {{ uhrzeit(n.zeit) }}</time></p>
              <article :class="{ meine: n.lehrer === !!lehrer, neu: n.id > bekannt }">
                <div v-if="n.frage" class="karte glas">
                  <small>{{ n.ansicht ? `${n.ansicht.thema} · Level ${n.ansicht.level}` : istLernschritt(n) ? 'Lernschritt' : 'Aufgabe' }}</small>
                  <p class="karte__frage" :class="{ 'karte__frage--lang': n.inhalt.length > 70 }">{{ n.inhalt }}</p>
                  <button v-if="n.ansicht || (n.datei && !n.datei.endsWith('.pdf'))" type="button" class="bild" aria-label="Aufgabe gross zeigen" @click="gross = n">
                    <ChatAufgabe v-if="n.ansicht" :ansicht="n.ansicht" :loesung="loesung.has(n.id)" @gemessen="gewachsen" /><ChatBild v-else :quelle="n.datei!" />
                  </button>
                  <p v-else class="bild frage"><BruchText :text="n.frage" /></p>
                  <div class="karte__fuss">
                    <span v-if="lehrer && n.ansicht" class="umschalten" role="group" aria-label="Was gezeigt wird">
                      <button type="button" :aria-pressed="!loesung.has(n.id)" @click="loesung.has(n.id) && loesungUm(n.id)">Antwort</button>
                      <button type="button" :aria-pressed="loesung.has(n.id)" @click="loesung.has(n.id) || loesungUm(n.id)">Lösung</button>
                    </span>
                    <button v-if="lehrer" type="button" class="still" title="Frage aufs Whiteboard" aria-label="Frage aufs Whiteboard" :disabled="wartet" @click="frageAufsBlatt(n.frage)"><AppIcon name="tafel" :size="20" /></button>
                    <button v-if="n.ansicht || (n.datei && !n.datei.endsWith('.pdf'))" type="button" class="still" title="Gross zeigen" aria-label="Gross zeigen" @click="gross = n"><AppIcon name="vollbild" :size="20" /></button>
                  </div>
                </div>
                <div v-else-if="n.tafel" class="karte glas">
                  <small>Whiteboard</small>
                  <p v-if="n.inhalt !== 'Whiteboard'" class="karte__frage karte__frage--lang">{{ n.inhalt }}</p>
                  <button type="button" class="bild tafel" :aria-label="lehrer ? 'Whiteboard bearbeiten' : 'Whiteboard gross zeigen'" @click="tafelOffen = { blatt: n.tafel }">
                    <ChatTafelBild :key="`${n.id}-${!!tafelOffen}`" :kontakt="ziel" :blatt="n.tafel" />
                  </button>
                  <div class="karte__fuss">
                    <button type="button" class="ruhig" @click="tafelOffen = { blatt: n.tafel }"><AppIcon :name="lehrer ? 'stift' : 'vollbild'" :size="18" /> {{ lehrer ? 'Weiterzeichnen' : 'Gross ansehen' }}</button>
                  </div>
                </div>
                <p v-else class="blase glas">{{ n.inhalt }}</p>
                <button v-if="n.datei && (!n.frage || n.ansicht || n.datei.endsWith('.pdf'))" type="button" class="ruhig" @click="aktion(() => chatDownload(n.datei!))"><AppIcon name="herunterladen" :size="18" /> {{ n.datei.endsWith('.pdf') ? 'PDF' : 'Bild' }} herunterladen</button>
              </article>
            </template>

            <div v-if="frage" class="karte karte--neu glas">
              <div class="karte__kopf"><p class="karte__frage">Was möchtest du wissen?</p>
                <button type="button" class="still" title="Aufgabe nicht mitschicken" aria-label="Aufgabe nicht mitschicken" @click="verwerfen"><AppIcon name="schliessen" :size="18" /></button></div>
              <div class="bild"><ChatAufgabe v-if="ansicht" :ansicht="ansicht" ganze-breite @gemessen="gewachsen" /><ChatBild v-else-if="vorschau" :quelle="vorschau" /><p v-else class="frage">{{ erstellt ? 'Bild wird erstellt …' : '' }}<BruchText v-if="!erstellt" :text="frage" /></p></div>
            </div>
          </div>

          <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
          <p v-if="gesendet && !text" class="gesendet" role="status"><AppIcon v-if="gesendet.startsWith('Gesendet')" name="haken" :size="16" /> {{ gesendet }}</p>
          <form @submit.prevent="senden">
            <div v-if="zeigeSaetze" class="saetze" :class="{ 'saetze--kind': !lehrer }"><button v-for="s in saetze" :key="s" type="button" class="glas" @click="satz(s)">{{ s }}</button></div>
            <label v-if="gleiche.length" class="auch"><input v-model="anAlle" type="checkbox" :disabled="wartet" /><span>Auch an {{ namenListe(gleiche.map((c) => vorname(c)!)) }} <small>(gleiche Aufgabe)</small></span></label>
            <button v-if="datei" type="button" class="ruhig anhang" @click="dateiWeg"><span>{{ datei.name }}</span> <AppIcon name="schliessen" :size="16" /></button>
            <div class="eingabe glas">
              <input ref="dateiwahl" hidden type="file" accept="image/png,image/jpeg,image/webp,application/pdf" @change="anhaengen" />
              <div ref="plusWurzel" class="plus">
                <button type="button" class="still" :disabled="wartet || !!vorschau || erstellt" :title="lehrer ? 'Whiteboard, Bild oder PDF senden' : 'Bild oder PDF bis 5 MB'" :aria-label="lehrer ? 'Whiteboard, Bild oder PDF senden' : 'Bild oder PDF anhängen'" :aria-expanded="lehrer ? !!plus : undefined" @click="plusKnopf"><AppIcon name="plus" :size="22" /></button>
                <div v-if="plus" class="plus__menue">
                  <template v-if="plus === 'wahl'">
                    <button type="button" @click="neueTafel()">Neues Whiteboard</button>
                    <button type="button" @click="blaetterZeigen">Vorhandenes Whiteboard</button>
                    <button type="button" @click="plusZu(); dateiwahl?.click()">Bild oder PDF</button>
                  </template>
                  <template v-else>
                    <p v-if="!blaetter?.length">{{ blaetter ? 'Diese Klasse hat noch keine Whiteboards.' : 'Wird geladen …' }}</p>
                    <button v-for="b in blaetter" :key="b.id" type="button" :disabled="wartet" @click="blattNehmen(b)"><span>{{ b.name }}</span><small>{{ chatZeit(b.geaendertAm) }}</small></button>
                  </template>
                </div>
              </div>
              <textarea ref="feld" v-model="text" rows="1" maxlength="2000" :placeholder="lehrer ? (anAlle && gleiche.length ? `Antwort an ${gleiche.length === 1 ? 'beide' : `alle ${gleiche.length + 1}`} …` : `${letzte?.lehrer === false ? 'Antwort' : 'Nachricht'} an ${vorname(ziel)} …`) : zeigeSaetze ? 'Oder schreibe selbst …' : 'Schreib deine Nachricht …'" aria-label="Nachricht" :disabled="wartet" @keydown.enter="enter" />
              <button class="senden" aria-label="Senden" :disabled="!darfSenden"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg></button>
            </div>
          </form>
        </main>

        <div v-if="tafelOffen && ziel" class="gross">
          <ChatTafel ref="tafelRef" :kontakt="ziel" :vorname="vorname(ziel)!" :lehrer="lehrer" :blatt="tafelOffen.blatt" :start="tafelOffen.start" :sendet="wartet" @senden="tafelSenden" @zu="tafelZu" />
          <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
        </div>
        <div v-if="gross" class="gross" role="group" aria-label="Aufgabe gross">
          <header class="titel"><h2>{{ gross.ansicht?.thema ?? (istLernschritt(gross) ? 'Lernschritt' : 'Aufgabe') }}<small v-if="gross.ansicht && loesung.has(gross.id)">Lösung</small></h2>
            <button type="button" class="still" aria-label="Zurück zum Gespräch" @click="gross = undefined"><AppIcon name="schliessen" :size="24" /></button></header>
          <div class="gross__inhalt"><ChatAufgabe v-if="gross.ansicht" :ansicht="gross.ansicht" gross :loesung="loesung.has(gross.id)" /><ChatBild v-else-if="gross.datei" :quelle="gross.datei" /></div>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
/* Flach und dunkelblau wie die übrigen Seiten, eigene Nachrichten in Türkis. */
.chat { --chat-platz: var(--chat-breite); position: fixed; inset: var(--chat-abstand) var(--chat-abstand) var(--chat-abstand) auto; z-index: var(--ebene-seitenfenster); width: var(--chat-platz); height: calc(100dvh - 2 * var(--chat-abstand)); max-width: none; max-height: none; margin: 0; padding: 0; border: 0; border-radius: var(--chat-radius); overflow: hidden; background: var(--chat-grund); color: var(--farbe-text); box-shadow: var(--chat-schatten); font-family: var(--schrift); font-size: var(--text-normal); font-weight: var(--gewicht-mittel, 500); line-height: 1.4; transition: width 0.34s var(--chat-bewegung); }
.chat[open] { animation: herein 0.38s var(--chat-bewegung); }
.chat--seite { --chat-platz: var(--chat-breite-seite); }
.chat--weit { width: min(var(--chat-breite-gross), calc(100vw - 2 * var(--chat-abstand))); }
.chat--tafel { width: calc(100vw - 2 * var(--chat-abstand)); }
.chat::backdrop { background: var(--chat-schleier); animation: auf 0.3s ease; }
.chat--geht[open] { transform: translateX(40px); opacity: 0; transition: transform 0.2s ease-in, opacity 0.2s ease-in; animation: none; }
.chat--geht::backdrop { opacity: 0; transition: opacity 0.2s ease-in; }
.innen { position: relative; display: flex; justify-content: flex-end; height: 100%; }
aside, main { display: flex; flex-direction: column; flex: none; width: var(--chat-platz); min-height: 0; padding: var(--abstand-4); }
aside { animation: von-links 0.3s var(--chat-bewegung); }
main { animation: von-rechts 0.3s var(--chat-bewegung); }
.chat :is(h2, h3, p) { margin: 0; }
.chat small, .wann, .tag, .hinweis, h3 { color: var(--chat-leise); font-size: var(--text-klein); font-weight: var(--gewicht-mittel, 500); }

.glas { position: relative; background: var(--chat-glas); box-shadow: var(--chat-glas-schatten); }
.glas::after, .innen::after { content: ''; position: absolute; inset: 0; padding: 1px; border-radius: inherit; background: var(--chat-kante); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); pointer-events: none; }
.innen { border-radius: inherit; }
.innen::after { z-index: 3; }

header { display: flex; align-items: center; gap: var(--abstand-3); flex: none; padding: 10px; border-radius: 10px; }
.titel { gap: var(--abstand-1); padding: var(--abstand-1) 0 var(--abstand-1) var(--abstand-2); }
h2 { flex: 1; min-width: 0; font-size: 1.125rem; line-height: 1.2; overflow-wrap: anywhere; }
.titel h2 { font-size: 1.5rem; letter-spacing: -0.02em; }
h2 small { display: block; overflow: hidden; margin-top: 2px; letter-spacing: 0; white-space: nowrap; text-overflow: ellipsis; }
h3 { padding: 0 var(--abstand-2) 10px; }

button { font: inherit; color: inherit; border: 0; background: none; cursor: pointer; }
button:disabled { opacity: 0.45; cursor: default; }
button:focus-visible, .liste input:focus-visible, .auch input:focus-visible { outline: var(--fokus-rahmen); outline-offset: 2px; }
.still { display: grid; place-items: center; flex: none; width: 42px; height: 42px; padding: 0; border-radius: 10px; }
.still:hover:not(:disabled) { background: var(--chat-flaeche); }
.zurueck { width: 34px; margin-right: calc(-1 * var(--abstand-1)); }
.ruhig { display: inline-flex; align-items: center; justify-content: center; gap: var(--abstand-2); flex: none; min-height: 42px; padding: 0 var(--abstand-4); border-radius: 10px; background: var(--chat-flaeche); font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); }

.liste { flex: 1; overflow-y: auto; overscroll-behavior: contain; margin: 0 calc(-1 * var(--abstand-2)); padding: var(--abstand-4) var(--abstand-2) var(--abstand-5); }
.liste input { width: 100%; min-height: 48px; margin-bottom: var(--abstand-5); padding: 0 var(--abstand-4); border: 0; border-radius: 10px; background: var(--chat-feld); color: inherit; font: inherit; }
.liste input::placeholder, textarea::placeholder { color: var(--chat-leise); opacity: 1; }
.liste section + section { margin-top: var(--abstand-5); }
.zeile { display: flex; align-items: center; gap: var(--abstand-3); width: 100%; padding: 10px var(--abstand-4) 10px 10px; border-radius: 10px; text-align: left; }
.zeile.glas { margin-bottom: 9px; }
.zeile:not(.glas):hover { background: var(--chat-flaeche); }
.figur { display: grid; place-items: center; flex: none; overflow: hidden; width: var(--chat-figur); height: var(--chat-figur); border-radius: 10px; background: var(--chat-senden); color: var(--chat-senden-text); box-shadow: var(--chat-figur-rand); font-size: 1.125rem; font-weight: var(--gewicht-fett); }
.figur img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 12%; }
.wer { flex: 1; min-width: 0; }
.kurz { display: block; overflow: hidden; color: var(--chat-leise); font-size: 0.9375rem; white-space: nowrap; text-overflow: ellipsis; }
.glas .kurz { color: var(--farbe-text); }
.wann { display: grid; justify-items: end; align-self: flex-start; gap: 9px; padding-top: 3px; }
.punkt { width: 10px; height: 10px; border-radius: 50%; background: var(--chat-senden); box-shadow: var(--chat-leuchten); }
.nur-vorlesen { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.hinweis { padding: var(--abstand-5) var(--abstand-2); text-align: center; }

.verlauf { flex: 1; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; gap: 10px; margin: 0 calc(-1 * var(--abstand-3)); padding: var(--abstand-5) var(--abstand-4); mask-image: linear-gradient(transparent, #000 20px calc(100% - 20px), transparent); }
.verlauf > * { flex: none; }
.mitte, .tag { align-self: center; }
.tag { padding: var(--abstand-2) 0 2px; }
article { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
article.meine { align-items: flex-end; }
article.neu { animation: steigt 0.36s var(--chat-bewegung); }
.blase { max-width: min(86%, 520px); padding: 11px 17px; border-radius: 10px; white-space: pre-wrap; overflow-wrap: anywhere; }
.meine .glas { background: var(--chat-meine); }

.karte { width: 100%; padding: var(--abstand-2); border-radius: 10px; }
.karte--neu { margin-top: auto; animation: steigt 0.36s var(--chat-bewegung); }
.karte > small { display: block; padding: var(--abstand-2) var(--abstand-3) 0; }
.karte__frage { padding: 2px var(--abstand-3) var(--abstand-3); font-size: 1.25rem; font-weight: var(--gewicht-fett); line-height: 1.25; letter-spacing: -0.01em; white-space: pre-wrap; overflow-wrap: anywhere; }
.karte__frage--lang { font-size: var(--text-normal); font-weight: var(--gewicht-halbfett); letter-spacing: 0; line-height: 1.4; }
.karte__kopf { display: flex; align-items: center; }
.karte__kopf p { flex: 1; padding-block: var(--abstand-2); }
.bild { display: block; width: 100%; padding: 0; border-radius: 10px; text-align: left; }
button.bild { cursor: zoom-in; }
button.tafel { margin-top: 6px; cursor: pointer; }
/* Vor dem Senden reicht der Anfang: am Handy würde die hohe Aufgabe sonst den ganzen Chat füllen. Gesendet wird sie ganz */
.karte--neu .bild { max-height: 230px; overflow: hidden; mask-image: linear-gradient(#000 190px, transparent 230px); }
.frage { padding: var(--abstand-3); border-radius: 10px; background: var(--chat-feld); font-weight: var(--gewicht-halbfett); white-space: pre-line; }
.karte__fuss { display: flex; align-items: center; justify-content: flex-end; gap: var(--abstand-1); padding-top: 6px; }
.umschalten { display: flex; margin-right: auto; padding: 3px; border-radius: 10px; background: var(--chat-mulde); }
.umschalten button { min-height: 36px; padding: 0 var(--abstand-4); border-radius: 10px; color: var(--chat-leise); font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); transition: background 0.2s, color 0.2s; }
.umschalten button[aria-pressed='true'] { background: var(--chat-gewaehlt); color: var(--farbe-text); }

form { flex: none; padding-top: var(--abstand-2); }
.saetze { display: flex; flex-wrap: wrap; gap: var(--abstand-2); padding: 0 var(--abstand-1) var(--abstand-3); }
.saetze button { min-height: 42px; padding: 0 var(--abstand-4); border-radius: 10px; font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); }
.saetze--kind { flex-direction: column; }
.saetze--kind button { min-height: 48px; border-radius: 10px; font-size: var(--text-normal); text-align: left; }
.auch { display: flex; align-items: center; gap: var(--abstand-3); min-height: 44px; padding: 0 var(--abstand-2) var(--abstand-2); font-size: 0.9375rem; font-weight: var(--gewicht-halbfett); cursor: pointer; }
.auch input { flex: none; width: 22px; height: 22px; margin: 0; appearance: none; display: grid; place-items: center; border: 1.5px solid var(--chat-leise); border-radius: 7px; background: var(--chat-mulde); cursor: pointer; }
.auch input:checked { border-color: transparent; background: var(--chat-senden); }
.auch input:checked::before { content: ''; width: 6px; height: 11px; margin-top: -3px; border: solid var(--chat-senden-text); border-width: 0 2.5px 2.5px 0; transform: rotate(45deg); }
.gesendet { display: flex; align-items: center; gap: var(--abstand-2); padding: var(--abstand-2); font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); }
.anhang { max-width: 100%; margin-bottom: var(--abstand-3); }
.anhang span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.eingabe { display: flex; align-items: flex-end; gap: var(--abstand-1); padding: 7px; border-radius: 10px; }
.eingabe:focus-within::after { padding: 2px; background: var(--chat-senden); }
.plus { position: relative; flex: none; }
.plus__menue { position: absolute; bottom: calc(100% + 16px); left: -7px; z-index: 2; width: 340px; max-height: 340px; overflow-y: auto; padding: 6px; border-radius: 10px; background: var(--chat-feld); box-shadow: var(--chat-schatten); animation: steigt 0.2s var(--chat-bewegung); }
.plus__menue button { display: flex; align-items: center; justify-content: space-between; gap: var(--abstand-3); width: 100%; min-height: 46px; padding: 0 var(--abstand-3); border-radius: 10px; font-weight: var(--gewicht-halbfett); text-align: left; }
.plus__menue button:hover { background: var(--chat-flaeche); }
.plus__menue span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.plus__menue small { flex: none; }
.plus__menue p { padding: var(--abstand-3); color: var(--chat-leise); }
textarea { flex: 1; min-width: 0; min-height: 44px; max-height: 160px; padding: 10px 0; border: 0; outline: none; background: none; color: inherit; font: inherit; line-height: 24px; resize: none; field-sizing: content; }
.senden { display: grid; place-items: center; flex: none; width: 44px; height: 44px; padding: 0; border-radius: 10px; background: var(--chat-senden); color: var(--chat-senden-text); box-shadow: var(--chat-senden-schatten); transition: opacity 0.2s; }
.fehler { padding: var(--abstand-2); color: var(--farbe-warn); font-size: var(--text-klein); }
.gross { position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; padding: var(--abstand-4); border-radius: inherit; background: var(--chat-grund); animation: auf 0.25s ease; }
.gross__inhalt { flex: 1; overflow-y: auto; padding-top: var(--abstand-4); }

@keyframes herein { from { transform: translateX(60px); opacity: 0; } }
@keyframes von-links { from { transform: translateX(-28px); opacity: 0; } }
@keyframes von-rechts { from { transform: translateX(28px); opacity: 0; } }
@keyframes steigt { from { transform: translateY(16px); opacity: 0; } }
@keyframes auf { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .chat, .chat *, .chat::backdrop { animation: none !important; transition: none !important; }
}

@media (max-width: 860px) {
  .chat, .chat--tafel { --chat-platz: 100vw; inset: 0; width: 100vw; height: 100dvh; border-radius: 0; }
  aside, main, .gross { padding: calc(var(--abstand-3) + env(safe-area-inset-top, 0px)) var(--abstand-3) calc(var(--abstand-3) + env(safe-area-inset-bottom, 0px)); }
  .innen::after { display: none; }
  header { gap: var(--abstand-2); }
  .ruhig { padding: 0 var(--abstand-3); }
}

/* In der Kopfzeile des Lehrer-Hubs, gleich gebaut wie Hilfe und Abmelden daneben */
.chat-zugang { position: relative; display: inline-flex; align-items: center; justify-content: center; width: var(--hoehe-bedienelement); height: var(--hoehe-bedienelement); padding: 0; border: 0; border-radius: var(--hub-knopf-radius); background: var(--hub-knopf-ruhig); box-shadow: var(--hub-knopf-ruhig-schatten); color: var(--farbe-text-leise); cursor: pointer; transition: color var(--dauer-mittel) ease; }
.chat-zugang:hover { color: var(--farbe-text); background: var(--hub-knopf-ruhig-hover); }
.chat-zugang:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }
.chat-zugang b { position: absolute; top: calc(var(--abstand-1) * -1); right: calc(var(--abstand-1) * -1); min-width: 20px; box-sizing: border-box; padding: 0 var(--abstand-1); border-radius: var(--radius-rund); background: var(--farbe-warn); color: var(--farbe-auf-akzent); font: 700 12px/20px var(--schrift); text-align: center; }
</style>

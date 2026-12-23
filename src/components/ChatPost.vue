<script setup lang="ts">
/* Der Chat zwischen der Lehrperson und einem Schüler. Lehrperson: runder Knopf unten rechts, grosses Fenster mit Liste und Gespräch.
   Schüler: Knopf in der Kopfzeile, Fenster am rechten Rand neben der Aufgabe. Verläufe lädt nur die Datenbank (chat_liste, chat_dialog). */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { chatDialog, chatDownload, chatListe, chatUpload, tafelBlattAnlegen, tafelBlattSpeichern, tagText, uhrzeit, type ChatAnsicht, type Kontakt, type Nachricht } from '../api'
import { chatAktiv, chatAnsicht, chatBild, chatFrage, chatOffen } from '../composables/chat'
import { figurKarten } from '../assets/design'
import AppIcon from '../icons/AppIcon.vue'
import ChatAufgabe from './ChatAufgabe.vue'
import ChatBild from './ChatBild.vue'
import BruchText from './schueler/BruchText.vue'
import { gleicheFrage, namenListe } from './chatGleiche'
import { chatZeit, trenntZeit } from './chatZeit'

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
  }
  if (extra.vor || !alt) mehr.value = daten.length === 50
}
function reset() {
  if (ziel.value) entwuerfe.set(kennung(ziel.value), text.value)
  version++
  ziel.value = undefined
  post.value = []
  text.value = ''
  mehr.value = false
  anAlle.value = false
  gesendet.value = ''
  gross.value = undefined
  loesung.value = new Set()
  dateiWeg()
  fehler.value = ''
}
async function waehlen(c: Kontakt) {
  if (wartet.value || (ziel.value && kennung(ziel.value) === kennung(c))) return
  reset()
  ziel.value = c
  text.value = entwuerfe.get(kennung(c)) ?? ''
  neuWaehlen.value = false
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
function oeffnen() {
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
const zu = () => fenster.value?.close()
function geschlossen() {
  offen.value = false
  chatOffen.value = false
  neuWaehlen.value = false
  reset()
  verwerfen()
  planen()
}
function esc(e: Event) {
  e.preventDefault()
  if (gross.value) gross.value = undefined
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
function tafel(f: string) {
  void aktion(async (c) => {
    const blatt = await tafelBlattAnlegen(c.klasse, 'Frage aus dem Chat')
    await tafelBlattSpeichern(blatt.id, { teile: [{ art: 'aufgabe', id: crypto.randomUUID(), frage: f, antworten: [], x: 60, y: 80, breite: 560 }] })
    await router.push({ path: '/lehrperson/klasse/' + c.klasse + '/whiteboard', query: { blatt: blatt.id } })
  })
}
</script>

<template>
  <Teleport v-if="lehrer" to="body">
    <button type="button" class="chat-zugang" title="Nachrichten" :aria-label="ungelesen ? `Nachrichten, ${ungelesen} ungelesen` : 'Nachrichten'" @click="oeffnen">
      <svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
        <path d="M6 18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-8l-5 4Z" />
        <path d="M7 9h10M7 13h6" />
      </svg>
      <b v-if="ungelesen" aria-hidden="true">{{ ungelesen > 99 ? '99+' : ungelesen }}</b>
    </button>
  </Teleport>
  <button v-else-if="kontakte.length" type="button" class="postfach" title="Nachrichten" :aria-label="ungelesen ? `Nachrichten, ${ungelesen} ungelesen` : 'Nachrichten'" @click="oeffnen">
    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M6 18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-8l-5 4Z" /></svg>
    <b v-if="ungelesen" aria-hidden="true">{{ ungelesen }}</b>
  </button>

  <Teleport to="body">
    <dialog ref="fenster" class="chat" :class="[lehrer ? 'chat--gross' : 'chat--seite', { 'chat--gespraech': ziel }]" aria-label="Nachrichten" @keydown.stop @keydown.esc="esc" @cancel="esc" @close="geschlossen" @click.self="lehrer && !wartet && zu()">
      <div class="innen">
        <aside v-if="lehrer || !ziel">
          <header>
            <button v-if="neuWaehlen" type="button" class="still" aria-label="Zurück" @click="neuWaehlen = false"><AppIcon name="winkel-links" :size="24" /></button>
            <h2>{{ neuWaehlen ? 'Neue Nachricht' : 'Nachrichten' }}</h2>
            <button v-if="lehrer && !neuWaehlen && kontakte.length" type="button" class="kraeftig" @click="neuWaehlen = true"><AppIcon name="plus" :size="18" /> Neu</button>
            <button type="button" class="still nur-schmal" aria-label="Schliessen" @click="zu"><AppIcon name="schliessen" :size="24" /></button>
          </header>
          <div class="liste">
            <input v-if="lehrer && kontakte.length" v-model="suche" type="search" placeholder="Schüler suchen" aria-label="Schüler suchen" />
            <section v-for="g in gruppen" :key="g.titel">
              <h3>{{ g.titel }}</h3>
              <button v-for="c in g.liste" :key="kennung(c)" type="button" class="zeile" :class="{ 'zeile--wartet': c.wartet && lehrer && !neuWaehlen, 'zeile--da': ziel && kennung(ziel) === kennung(c) }" @click="waehlen(c)">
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
        </aside>

        <main v-if="ziel">
          <header>
            <button v-if="lehrer || kontakte.length > 1" type="button" class="still" :class="{ 'nur-schmal': lehrer }" :disabled="wartet" aria-label="Zurück" @click="reset"><AppIcon name="winkel-links" :size="26" /></button>
            <span class="figur"><img v-if="figur(ziel)" alt="" :src="figur(ziel)" /><template v-else>{{ ziel.name[0] }}</template></span>
            <h2>{{ ziel.name }}<small>{{ ziel.kurs }}{{ ziel.online ? ' · online' : '' }}</small></h2>
            <button v-if="lehrer && letzte && !letzte.lehrer" type="button" class="ruhig" :disabled="wartet" @click="erledigt"><AppIcon :name="letzte.erledigt ? 'rueckgaengig' : 'haken'" :size="18" /> {{ letzte.erledigt ? 'Wieder öffnen' : 'Erledigt' }}</button>
            <button type="button" class="still" :disabled="wartet" aria-label="Schliessen" @click="zu"><AppIcon name="schliessen" :size="24" /></button>
          </header>

          <div ref="verlauf" class="verlauf">
            <button v-if="mehr" type="button" class="ruhig mitte" @click="aktion((c) => laden(c, { vor: post[0]?.id }))">Ältere Nachrichten</button>
            <p v-if="!post.length && !frage" class="hinweis">{{ lehrer ? `Schreib ${vorname(ziel)} die erste Nachricht.` : 'Schreib deiner Lehrperson. Nur ihr zwei könnt das lesen.' }}</p>
            <template v-for="(n, i) in post" :key="n.id">
              <p v-if="i === 0 || tagText(n.zeit) !== tagText(post[i - 1]!.zeit)" class="tag">{{ tagText(n.zeit) }}</p>
              <article :class="{ meine: n.lehrer === !!lehrer }">
                <div v-if="n.frage" class="bezug">
                  <div class="bezug__kopf"><b>{{ n.ansicht ? `${n.ansicht.thema} · Level ${n.ansicht.level}` : istLernschritt(n) ? 'Lernschritt' : 'Aufgabe' }}</b>
                    <span v-if="lehrer && n.ansicht" class="umschalten" role="group" aria-label="Was gezeigt wird">
                      <button type="button" :aria-pressed="!loesung.has(n.id)" @click="loesung.has(n.id) && loesungUm(n.id)">{{ `Bei ${vorname(ziel)}` }}</button>
                      <button type="button" :aria-pressed="loesung.has(n.id)" @click="loesung.has(n.id) || loesungUm(n.id)">Lösung</button>
                    </span>
                  </div>
                  <button v-if="n.ansicht || (n.datei && !n.datei.endsWith('.pdf'))" type="button" class="bild" aria-label="Aufgabe gross zeigen" @click="gross = n">
                    <ChatAufgabe v-if="n.ansicht" :ansicht="n.ansicht" :loesung="loesung.has(n.id)" @gemessen="gewachsen" /><ChatBild v-else :quelle="n.datei!" />
                  </button>
                  <p v-else class="frage"><BruchText :text="n.frage" /></p>
                  <div class="bezug__fuss">
                    <button v-if="n.ansicht || (n.datei && !n.datei.endsWith('.pdf'))" type="button" @click="gross = n"><AppIcon name="vollbild" :size="16" /> Gross zeigen</button>
                    <button v-if="lehrer" type="button" :disabled="wartet" @click="tafel(n.frage)"><AppIcon name="tafel" :size="16" /> Frage aufs Whiteboard</button>
                  </div>
                </div>
                <p class="blase">{{ n.inhalt }}</p>
                <button v-if="n.datei && (!n.frage || n.ansicht || n.datei.endsWith('.pdf'))" type="button" class="ruhig" @click="aktion(() => chatDownload(n.datei!))"><AppIcon name="herunterladen" :size="18" /> {{ n.datei.endsWith('.pdf') ? 'PDF' : 'Bild' }} herunterladen</button>
                <time v-if="trenntZeit(n, post[i + 1])" :datetime="n.zeit">{{ uhrzeit(n.zeit) }}</time>
              </article>
            </template>

            <div v-if="frage" class="bezug bezug--neu">
              <div class="bezug__kopf"><b>Deine Frage zu dieser {{ frage.startsWith('Lernen ·') ? 'Station' : 'Aufgabe' }}</b>
                <button type="button" class="still" aria-label="Aufgabe nicht mitschicken" @click="verwerfen"><AppIcon name="schliessen" :size="18" /></button></div>
              <div class="bild"><ChatAufgabe v-if="ansicht" :ansicht="ansicht" @gemessen="gewachsen" /><ChatBild v-else-if="vorschau" :quelle="vorschau" /><p v-else class="frage">{{ erstellt ? 'Bild wird erstellt …' : '' }}<BruchText v-if="!erstellt" :text="frage" /></p></div>
            </div>
          </div>

          <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
          <p v-if="gesendet && !text" class="gesendet" role="status"><AppIcon name="haken" :size="16" /> {{ gesendet }}</p>
          <form @submit.prevent="senden">
            <div v-if="gleiche.length" class="auch">
              <span class="stapel"><button v-for="c in gleiche.slice(0, 3)" :key="kennung(c)" type="button" class="figur" :title="`Gespräch mit ${vorname(c)} öffnen`" :aria-label="`Gespräch mit ${vorname(c)} öffnen`" :disabled="wartet" @click="waehlen(c)"><img v-if="figur(c)" alt="" :src="figur(c)" /><template v-else>{{ c.name[0] }}</template></button></span>
              <p>{{ namenListe(gleiche.map((c) => vorname(c)!)) }} {{ gleiche.length === 1 ? 'fragt' : 'fragen' }} zur gleichen Aufgabe.</p>
              <span class="umschalten" role="group" aria-label="Wer die Antwort bekommt">
                <button type="button" :aria-pressed="!anAlle" :disabled="wartet" @click="anAlle = false">Nur {{ vorname(ziel) }}</button>
                <button type="button" :aria-pressed="anAlle" :disabled="wartet" @click="anAlle = true">{{ gleiche.length === 1 ? 'Beide' : `Alle ${gleiche.length + 1}` }}</button>
              </span>
            </div>
            <div v-if="zeigeSaetze" class="saetze"><button v-for="s in saetze" :key="s" type="button" @click="satz(s)">{{ s }}</button></div>
            <button v-if="datei" type="button" class="ruhig anhang" @click="dateiWeg"><span>{{ datei.name }}</span> <AppIcon name="schliessen" :size="16" /></button>
            <div class="eingabe">
              <input ref="dateiwahl" hidden type="file" accept="image/png,image/jpeg,image/webp,application/pdf" @change="anhaengen" />
              <button type="button" class="still" :disabled="wartet || !!vorschau || erstellt" title="Bild oder PDF bis 5 MB" aria-label="Bild oder PDF anhängen" @click="dateiwahl?.click()"><AppIcon name="plus" :size="24" /></button>
              <textarea ref="feld" v-model="text" rows="1" maxlength="2000" :placeholder="lehrer ? (anAlle && gleiche.length ? `Antwort an ${gleiche.length === 1 ? 'beide' : `alle ${gleiche.length + 1}`} …` : `Nachricht an ${vorname(ziel)} …`) : 'Schreib deine Nachricht …'" aria-label="Nachricht" :disabled="wartet" @keydown.enter="enter" />
              <button class="kraeftig senden" aria-label="Senden" :disabled="!darfSenden"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg></button>
            </div>
          </form>
        </main>
        <main v-else-if="lehrer" class="leer">
          <button type="button" class="still ecke" aria-label="Schliessen" @click="zu"><AppIcon name="schliessen" :size="24" /></button>
          <p v-if="kontakte.length">Wähle links ein Gespräch.</p>
        </main>
        <p v-if="fehler && !ziel" class="fehler" role="alert">{{ fehler }}</p>

        <div v-if="gross" class="gross" role="group" aria-label="Aufgabe gross">
          <header><h2>{{ gross.ansicht?.thema ?? (istLernschritt(gross) ? 'Lernschritt' : 'Aufgabe') }}<small v-if="gross.ansicht && loesung.has(gross.id)">Lösung</small></h2>
            <button type="button" class="still" aria-label="Zurück zum Gespräch" @click="gross = undefined"><AppIcon name="schliessen" :size="24" /></button></header>
          <div class="gross__inhalt"><ChatAufgabe v-if="gross.ansicht" :ansicht="gross.ansicht" gross :loesung="loesung.has(gross.id)" /><ChatBild v-else-if="gross.datei" :quelle="gross.datei" /></div>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.chat { position: fixed; z-index: var(--ebene-seitenfenster); max-width: none; max-height: none; margin: 0; padding: 0; border: 0; overflow: hidden; background: var(--chat-grund); color: var(--farbe-text); font-family: var(--schrift); font-size: var(--text-normal); line-height: 1.4; }
.chat--gross { inset: 0; width: min(var(--chat-breite), 94vw); height: min(900px, 92dvh); margin: auto; border-radius: var(--chat-radius); box-shadow: var(--chat-schatten); }
.chat--gross::backdrop { background: var(--chat-schleier); }
.chat--seite { inset: 0 0 0 auto; width: var(--chat-breite-seite); height: 100dvh; box-shadow: var(--chat-schatten); }
.innen { position: relative; display: flex; height: 100%; }
aside, main { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
main { flex: 1; }
aside { flex: 1; background: var(--chat-liste); }
.chat--gross aside { flex: 0 0 var(--chat-breite-liste); }
.chat :is(h2, h3, p) { margin: 0; }
.chat small, .wann, time, .tag, .hinweis, .leer { color: var(--chat-leise); }

header { display: flex; align-items: center; gap: var(--abstand-3); min-height: 78px; padding: var(--abstand-3) var(--abstand-4) var(--abstand-3) var(--abstand-5); }
h2 { flex: 1; min-width: 0; font-size: 1.25rem; line-height: 1.2; overflow-wrap: anywhere; }
h2 small { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; display: block; margin-top: 2px; font-size: var(--text-klein); font-weight: var(--gewicht-normal); }
h3 { padding: 0 var(--abstand-2) var(--abstand-2); color: var(--chat-leise); font-size: var(--text-klein); }

button { font: inherit; color: inherit; border: 0; background: none; cursor: pointer; }
button:disabled { opacity: 0.45; cursor: default; }
button:focus-visible, textarea:focus-visible, input:focus-visible { outline: var(--fokus-rahmen); outline-offset: 2px; }
.still { display: grid; place-items: center; flex: none; width: 42px; height: 42px; padding: 0; border-radius: var(--radius-flaeche); color: var(--chat-leise); }
.still:hover:not(:disabled) { color: var(--farbe-text); background: var(--chat-blase); }
.kraeftig, .ruhig { display: inline-flex; align-items: center; justify-content: center; gap: var(--abstand-2); flex: none; min-height: 42px; padding: 0 var(--abstand-4); border-radius: var(--radius-flaeche); font-size: var(--text-klein); font-weight: var(--gewicht-fett); }
.kraeftig { background: var(--hub-knopf-flaeche); color: var(--farbe-auf-akzent); box-shadow: var(--hub-knopf-schatten); }
.ruhig { background: var(--chat-blase); box-shadow: var(--chat-knopf-schatten); }

.liste { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 0 var(--abstand-3) var(--abstand-5); }
.liste input { width: 100%; min-height: 44px; margin-bottom: var(--abstand-5); padding: 0 var(--abstand-4); border: 0; border-radius: var(--radius-flaeche); background: var(--chat-feld); color: inherit; font: inherit; }
.liste input::placeholder, textarea::placeholder { color: var(--chat-leise); opacity: 1; }
.liste section + section { margin-top: var(--abstand-5); }
.zeile { display: flex; align-items: center; gap: var(--abstand-3); width: 100%; padding: var(--abstand-3); border-radius: 14px; text-align: left; }
.zeile:hover { background: var(--chat-grund); }
.zeile--wartet, .zeile--wartet:hover { margin-bottom: var(--abstand-2); background: var(--chat-zeile); box-shadow: var(--chat-zeile-schatten); }
.zeile--da { outline: 2px solid var(--chat-meine); outline-offset: -2px; background: var(--chat-grund); }
.figur { display: grid; place-items: center; flex: none; overflow: hidden; width: var(--chat-figur); height: var(--chat-figur); border-radius: 50%; background: var(--chat-meine); font-weight: var(--gewicht-fett); }
.figur img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 12%; }
.wer { flex: 1; min-width: 0; }
.kurz { display: block; overflow: hidden; color: var(--chat-leise); font-size: var(--text-klein); white-space: nowrap; text-overflow: ellipsis; }
.zeile--wartet .kurz { color: var(--farbe-text); font-weight: var(--gewicht-halbfett); }
.wann { display: grid; justify-items: end; align-self: flex-start; gap: var(--abstand-2); padding-top: 3px; font-size: 0.8125rem; }
.punkt { width: 12px; height: 12px; border-radius: 50%; background: var(--farbe-warn); }
.nur-vorlesen { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.hinweis { padding: var(--abstand-5) var(--abstand-2); text-align: center; }

.verlauf { flex: 1; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; gap: 6px; padding: var(--abstand-4) var(--abstand-5); }
.mitte, .tag { align-self: center; }
.tag { margin: var(--abstand-3) 0 var(--abstand-2); font-size: 0.8125rem; font-weight: var(--gewicht-fett); }
article { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
article.meine { align-items: flex-end; }
.blase { max-width: min(82%, 520px); padding: var(--abstand-3) var(--abstand-4); border-radius: 18px 18px 18px 5px; background: var(--chat-blase); font-weight: var(--gewicht-mittel, 500); white-space: pre-wrap; overflow-wrap: anywhere; }
.meine .blase { border-radius: 18px 18px 5px 18px; background: var(--chat-meine); }
time { margin: 0 var(--abstand-1) var(--abstand-2); font-size: 0.8125rem; }

.bezug { width: 100%; padding: var(--abstand-3); border-radius: 14px; background: var(--chat-zeile); box-shadow: var(--chat-zeile-schatten); }
.bezug--neu { margin-top: var(--abstand-3); }
.bezug__kopf { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--abstand-2); padding: 0 var(--abstand-1) var(--abstand-3); font-size: var(--text-klein); }
.bezug__kopf .still { width: 32px; height: 32px; }
.bild { display: block; width: 100%; padding: 0; text-align: left; }
button.bild { cursor: zoom-in; }
.frage { padding: var(--abstand-3); border-radius: var(--radius-flaeche); background: var(--chat-feld); font-weight: var(--gewicht-halbfett); white-space: pre-line; }
.bezug__fuss { display: flex; flex-wrap: wrap; gap: var(--abstand-1) var(--abstand-4); padding: var(--abstand-2) var(--abstand-1) 0; }
.bezug__fuss button { display: inline-flex; align-items: center; gap: var(--abstand-2); min-height: 36px; padding: 0; color: var(--farbe-akzent); font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); }
.umschalten { display: flex; padding: 3px; border-radius: var(--radius-flaeche); background: var(--chat-feld); }
.umschalten button { min-height: 34px; padding: 0 var(--abstand-3); border-radius: calc(var(--radius-flaeche) - 2px); color: var(--chat-leise); font-weight: var(--gewicht-halbfett); }
.umschalten button[aria-pressed='true'] { background: var(--chat-meine); color: var(--farbe-text); }

form { padding: var(--abstand-2) var(--abstand-5) var(--abstand-5); }
.saetze { display: flex; flex-wrap: wrap; gap: var(--abstand-2); padding-bottom: var(--abstand-4); }
.saetze button { min-height: 40px; padding: 0 var(--abstand-4); border-radius: 99px; background: var(--chat-blase); box-shadow: var(--chat-knopf-schatten); font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); }
/* Andere fragen zur gleichen Aufgabe */
.auch { display: flex; flex-wrap: wrap; align-items: center; gap: var(--abstand-2) var(--abstand-3); margin-bottom: var(--abstand-3); padding: var(--abstand-3); border-radius: 14px; background: var(--chat-zeile); box-shadow: var(--chat-zeile-schatten); font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); }
.auch p { flex: 1; min-width: 160px; }
.stapel { display: flex; flex: none; }
.stapel .figur { width: 36px; height: 36px; padding: 0; box-shadow: 0 0 0 3px var(--chat-zeile); }
.stapel .figur + .figur { margin-left: calc(-1 * var(--abstand-3)); }
.gesendet { display: flex; align-items: center; gap: var(--abstand-2); padding: 0 var(--abstand-5) var(--abstand-2); color: var(--farbe-akzent); font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); }
.anhang { max-width: 100%; margin-bottom: var(--abstand-3); }
.anhang span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.eingabe { display: flex; align-items: flex-end; gap: var(--abstand-2); padding: 6px; border-radius: 14px; background: var(--chat-feld); }
.eingabe:focus-within { box-shadow: 0 0 0 2px var(--chat-meine); }
textarea { flex: 1; min-width: 0; min-height: 44px; max-height: 160px; padding: 10px 0; border: 0; background: none; color: inherit; font: inherit; line-height: 24px; resize: none; field-sizing: content; }
textarea:focus-visible { outline: none; }
.senden { width: 46px; min-height: 42px; padding: 0; }
.fehler { padding: var(--abstand-2) var(--abstand-5); color: var(--farbe-warn); font-size: var(--text-klein); }
.leer { position: relative; display: grid; place-items: center; }
.ecke { position: absolute; top: 18px; right: var(--abstand-4); }
.gross { position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; background: var(--chat-grund); }
.gross__inhalt { flex: 1; overflow-y: auto; padding: 0 var(--abstand-5) var(--abstand-5); }
.nur-schmal { display: none; }
.chat--seite .nur-schmal { display: grid; }

@media (max-width: 860px) {
  .chat--gross, .chat--seite { inset: 0; width: 100vw; height: 100dvh; margin: 0; border-radius: 0; }
  .chat--gross aside { flex: 1; }
  .chat--gespraech aside, .leer { display: none; }
  .nur-schmal { display: grid; }
  header { min-height: 68px; padding: var(--abstand-2) var(--abstand-3); }
  .verlauf { padding: var(--abstand-3); }
  form { padding: var(--abstand-2) var(--abstand-3) var(--abstand-4); }
  .ruhig { padding: 0 var(--abstand-3); }
  header .figur { width: 40px; height: 40px; }
  h2 { font-size: 1.125rem; }
  main header { gap: var(--abstand-2); }
}

.postfach { position: relative; display: grid; place-items: center; flex: none; width: 44px; height: 44px; padding: 0; border-radius: var(--radius-flaeche); color: var(--chat-leise); }
.postfach:hover { color: var(--farbe-text); }
.postfach b { position: absolute; top: -2px; right: -4px; min-width: 20px; padding: 0 5px; border-radius: 99px; background: var(--farbe-warn); color: var(--farbe-auf-akzent); font-size: 0.8125rem; line-height: 20px; }
.chat-zugang { position: fixed; right: calc(24px + env(safe-area-inset-right, 0px)); bottom: calc(24px + env(safe-area-inset-bottom, 0px)); z-index: var(--ebene-menue); display: grid; place-items: center; width: 56px; height: 56px; padding: 0; border-radius: 50%; color: var(--hub-knopf-text); background: var(--hub-knopf-flaeche); box-shadow: var(--hub-knopf-schatten), var(--schatten-flaeche); }
.chat-zugang b { position: absolute; top: -5px; right: -5px; min-width: 24px; padding: 0 5px; border: 2px solid var(--farbe-seite); border-radius: 16px; background: var(--farbe-warn); color: var(--farbe-auf-akzent); font: 700 13px/20px var(--schrift); }
@media (max-width: 720px) {
  .chat-zugang { right: calc(16px + env(safe-area-inset-right, 0px)); bottom: calc(16px + env(safe-area-inset-bottom, 0px)); width: 48px; height: 48px; }
}
</style>

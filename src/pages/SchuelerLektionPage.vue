<script setup lang="ts">
/* Eine Lektion (Modus «Lernen») in einem Niveau. Alles passiert in diesem einen Fenster, in vier Teilen:
   1. Check-In (Einstieg: starten oder überspringen)
   2. Fragen zum Check-In (mit Zurück und Weiter, ohne sofortige Rückmeldung)
   3. Feedback zum Check-In
   4. Übersicht: Kacheln für Check-In, Grundlagen und Lernkontrolle
   Der Stand wird gespeichert. (Die Inhalte der Seiten sind noch Platzhalter.) */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, istBeantwortet, istRichtig, loesungVon, LERNZIELE, NIVEAUS, uebungStart, uebungWeiter, type UebungStand, type UebungsFrage, type CheckInErgebnis, type CheckInFrage, type CheckInRueckblick, type GrundlageSchritt, type GrundlageStand, type Lektion, type LektionLauf, type Niveau, type SchuelerFach, farbKlasse, farbStil } from '../api'
import { rueckblickVon } from '../api'
import { lehrpersonModus, testSchuelerId } from '../composables/testSchueler'
import CheckInFrageFeld from '../components/schueler/CheckInFrageFeld.vue'
import ZusammenfassungBlatt from '../components/schueler/ZusammenfassungBlatt.vue'
import ErklaerungsKarten from '../components/schueler/ErklaerungsKarten.vue'
import GrundlageAblauf from '../components/schueler/GrundlageAblauf.vue'
import Krumen from '../components/schueler/Krumen.vue'
import type { Krume } from '../components/schueler/Krumen.vue'

type Ansicht = 'start' | 'fragen' | 'feedback' | 'uebersicht' | 'grundlage' | 'kontrolle' | 'kfragen' | 'kfeedback' | 'uebung'

const route = useRoute()
const router = useRouter()
const lektion = ref<Lektion | null>(null)
const fach = ref<SchuelerFach | null>(null)
const lauf = ref<LektionLauf | null>(null)
const geladen = ref(false)
/** Alle Lernziele dieses Niveaus (je eine Grundlagen-Kachel) */
const ziele = ref<string[]>([])
const ansicht = ref<Ansicht>('start')
const frage = ref(0)
const offeneGrundlage = ref('')
/** Von wo das Kind in den Check-In gekommen ist (damit «Zurück» dorthin führt) */
const grundlageSchritte = ref<GrundlageSchritt[]>([])
const von = ref<'start' | 'uebersicht' | 'feedback'>('start')
/** Die Fragen des Check-Ins für dieses Niveau (leer, wenn es dafür noch keinen Check-In gibt) */
const fragen = ref<CheckInFrage[]>([])
const antworten = ref<Record<string, string>>({})
/** Die Lernkontrolle: Fragen, Antworten und welche Frage gerade dran ist (läuft wie der Check-In) */
const kFragen = ref<CheckInFrage[]>([])
const kAntworten = ref<Record<string, string>>({})
const kFrage = ref(0)
const kWarnung = ref(false)
const kOffeneFrage = ref('')
const lektionId = computed(() => String(route.params.lektionId))
const niveau = computed<Niveau | null>(() => {
  const n = String(route.params.niveau ?? '')
  return NIVEAUS.some((x) => x.id === n) ? (n as Niveau) : null
})
const lernzielName = (id: string) => LERNZIELE.find((z) => z.id === id)?.name ?? id
const niveauName = computed(() => NIVEAUS.find((x) => x.id === niveau.value)?.name ?? '')
/** Zurück geht immer zur Lektionen-Übersicht des Themas */
const zielThema = computed(() => (lektion.value ? `/schueler/lektionen/${lektion.value.fachId}/${lektion.value.themaId}` : '/schueler/kurse'))

const gesehen = computed(() => lauf.value?.gesehen ?? [])
/** Die Lektion ist geschafft, wenn die Lernkontrolle bei allen Lernzielen «gut» ist */
const kontrolleGeschafft = computed(() => !!lauf.value?.kontrolleErgebnis && ziele.value.length > 0 && ziele.value.every((z) => lauf.value?.kontrolleErgebnis?.[z] === 'gut'))
const checkInErledigt = computed(() => lauf.value?.checkin === 'fertig' || lauf.value?.checkin === 'uebersprungen')
/** Wie viel ist bearbeitet: der Check-In, jede Grundlage und die Lernkontrolle zählen je einen Teil */
const teileGesamt = computed(() => ziele.value.length + 2)
const teileFertig = computed(() => (checkInErledigt.value ? 1 : 0) + ziele.value.filter((z) => gesehen.value.includes(`grundlage-${z}`) || lauf.value?.kontrolleErgebnis?.[z] === 'gut').length + (kontrolleGeschafft.value ? 1 : 0))
const prozent = computed(() => Math.round((teileFertig.value / teileGesamt.value) * 100))

watch(
  [lektionId, niveau, testSchuelerId],
  async ([id, n, kind]) => {
    geladen.value = false
    lektion.value = await api.getLektion(id)
    fach.value = lektion.value ? await api.getSchuelerFach(kind, lektion.value.fachId) : null
    if (lektion.value && !n) {
      router.replace(zielThema.value)
      return
    }
    if (lektion.value && n) {
      const ids = lektion.value.niveaus[n].lernziele
      ziele.value = ids
      const gespeichert = (await api.getLektionLaeufe(kind)).find((x) => x.lektionId === id && x.niveau === n)
      lauf.value = { schuelerId: kind, lektionId: id, niveau: n, checkin: 'offen', checkinErgebnis: {}, prozent: 0, erledigt: false, ...gespeichert, gesehen: gespeichert?.gesehen ?? [] }
      void api.merkeZuletzt(kind, {
        id: `lektion:${id}`,
        titel: lektion.value.name,
        unter: `${fach.value?.name ?? ''} · Lernen`,
        farbe: fach.value?.farbe ?? 'gold',
        pfad: `/schueler/lektion/${id}/${n}`,
      })
      fragen.value = await api.getCheckIn(id, n, lauf.value.checkinSamen ?? 1)
      antworten.value = { ...(lauf.value.checkinAntworten ?? {}) }
      kFragen.value = kFiltern(await api.getLernkontrolle(id, n, lauf.value.kontrolleSamen ?? 1))
      kAntworten.value = { ...(lauf.value.kontrolleAntworten ?? {}) }
      kFrage.value = 0
      ansicht.value = lauf.value.checkin === 'offen' ? 'start' : 'uebersicht'
      frage.value = 0
      /* Dort weitermachen, wo das Kind aufgehört hat */
      const ort = lauf.value.ort
      if (ort) {
        const ok =
          (ort.ansicht === 'start' && lauf.value.checkin === 'offen') ||
          (ort.ansicht === 'fragen' && fragen.value.length > 0) ||
          (ort.ansicht === 'feedback' && lauf.value.checkin === 'fertig') ||
          (ort.ansicht === 'uebersicht' && lauf.value.checkin !== 'offen') ||
          (ort.ansicht === 'kontrolle' && lauf.value.checkin !== 'offen') ||
          (ort.ansicht === 'kfragen' && kFragen.value.length > 0 && lauf.value.kontrolleSamen !== undefined) ||
          (ort.ansicht === 'kfeedback' && !!lauf.value.kontrolleRueckblick) ||
          ((ort.ansicht === 'grundlage' || ort.ansicht === 'uebung') && ziele.value.includes(ort.grundlage))
        if (ok) {
          if (ort.ansicht === 'grundlage') await ladeGrundlage(ort.grundlage)
          if (ort.ansicht === 'uebung') await uebungOeffnen(ort.grundlage)
          else ansicht.value = ort.ansicht as Ansicht
          if (ort.ansicht === 'kfragen') kFrage.value = Math.min(Math.max(ort.frage, 0), Math.max(kFragen.value.length - 1, 0))
          else frage.value = Math.min(Math.max(ort.frage, 0), Math.max(fragen.value.length - 1, 0))
          offeneGrundlage.value = ort.grundlage
          if (ort.von) von.value = ort.von
        }
      }
    }
    geladen.value = true
  },
  { immediate: true },
)

/* Alles wird laufend gespeichert: wo das Kind ist und was es schon geantwortet hat */
watch([ansicht, frage, kFrage, offeneGrundlage, antworten, kAntworten, von], () => {
  if (!geladen.value || !lauf.value) return
  const ort = { ansicht: ansicht.value, frage: ansicht.value === 'kfragen' ? kFrage.value : frage.value, grundlage: offeneGrundlage.value, von: von.value }
  const alt = lauf.value.ort
  const antwortenAlt = lauf.value.checkinAntworten
  const gleich = alt && alt.ansicht === ort.ansicht && alt.frage === ort.frage && alt.grundlage === ort.grundlage && alt.von === ort.von && antwortenAlt === antworten.value && lauf.value.kontrolleAntworten === kAntworten.value
  if (!gleich) void speichern({ ort, checkinAntworten: antworten.value, ...(Object.keys(kAntworten.value).length || lauf.value.kontrolleAntworten ? { kontrolleAntworten: kAntworten.value } : {}) })
}, { deep: true })

/** Der Weg oben links: Kurse / Fach / Thema / Lektion / … Jeder Teil davor führt dorthin zurück. */
const thema = computed(() => fach.value?.themen.find((t) => t.themaId === lektion.value?.themaId) ?? null)
const weg = computed<Krume[]>(() => {
  const l = lektion.value
  const f = fach.value
  if (!l || !f) return [{ name: 'Alle Kurse', ziel: '/schueler/kurse' }]
  const kopf: Krume[] = [
    { name: 'Alle Kurse', ziel: '/schueler/kurse' },
    { name: f.name, ziel: `/schueler/kurse/${f.fachId}` },
    { name: thema.value?.name ?? 'Thema', ziel: zielThema.value },
  ]
  const hin = (a: Ansicht) => () => { warnung.value = false; ansicht.value = a }
  const lektionHier: Krume = { name: l.name, klick: hin(lauf.value?.checkin === 'offen' ? 'start' : 'uebersicht') }
  const ist = ansicht.value
  if (ist === 'start' || ist === 'uebersicht') return [...kopf, { name: l.name }]
  if (ist === 'fragen') return [...kopf, lektionHier, ...(von.value === 'feedback' ? [{ name: 'Feedback', klick: hin('feedback') }] : []), { name: 'Check-In' }]
  if (ist === 'feedback') return [...kopf, lektionHier, { name: 'Feedback' }]
  if (ist === 'kontrolle' || ist === 'kfragen' || ist === 'kfeedback') return [...kopf, lektionHier, { name: 'Lernkontrolle' }]
  if (ist === 'uebung') return [...kopf, lektionHier, { name: `Üben: ${lernzielName(offeneGrundlage.value)}` }]
  return [...kopf, lektionHier, { name: lernzielName(offeneGrundlage.value) }]
})

async function speichern(neu: Partial<LektionLauf>) {
  if (!lauf.value) return
  lauf.value = { ...lauf.value, ...neu }
  lauf.value.prozent = prozent.value
  lauf.value.erledigt = teileFertig.value === teileGesamt.value
  await api.speichereLektionLauf(lauf.value)
}
async function alsGesehen(id: string) {
  if (lauf.value && !gesehen.value.includes(id)) await speichern({ gesehen: [...gesehen.value, id] })
}

/* 1. Check-In */
async function starten() {
  von.value = ansicht.value === 'uebersicht' || ansicht.value === 'feedback' ? ansicht.value : 'start'
  frage.value = 0
  /* Beim ersten Mal werden die Zahlen gewürfelt und gespeichert */
  if (lauf.value && lauf.value.checkinSamen === undefined && niveau.value) {
    const samen = Math.floor(Math.random() * 2147483647) + 1
    fragen.value = await api.getCheckIn(lauf.value.lektionId, niveau.value, samen)
    await speichern({ checkinSamen: samen })
  }
  ansicht.value = 'fragen'
}
/** Nochmal machen: neue Zahlen, die alten Antworten sind weg (das alte Ergebnis bleibt, bis der neue Check-In fertig ist) */
async function neuMachen() {
  if (!lauf.value || !niveau.value) return
  von.value = ansicht.value === 'uebersicht' || ansicht.value === 'feedback' ? ansicht.value : 'start'
  const samen = Math.floor(Math.random() * 2147483647) + 1
  fragen.value = await api.getCheckIn(lauf.value.lektionId, niveau.value, samen)
  antworten.value = {}
  await speichern({ checkinSamen: samen, checkinAntworten: {} })
  frage.value = 0
  ansicht.value = 'fragen'
}
async function ueberspringen() {
  await speichern({ checkin: 'uebersprungen' })
  ansicht.value = 'uebersicht'
}
/* 2. Fragen: vor und zurück, am Ende zum Feedback */
const aktuelleFrage = computed(() => fragen.value[frage.value] ?? null)
function antwortSetzen(wert: string) {
  if (aktuelleFrage.value) antworten.value = { ...antworten.value, [aktuelleFrage.value.id]: wert }
}
/* Ansicht «Lehrperson»: die richtige Antwort selber eintragen lassen */
function loesungEintragen() {
  if (aktuelleFrage.value) antworten.value = { ...antworten.value, [aktuelleFrage.value.id]: loesungVon(aktuelleFrage.value) }
}
function alleLoesungenEintragen() {
  antworten.value = { ...antworten.value, ...Object.fromEntries(fragen.value.map((f) => [f.id, loesungVon(f)])) }
}
function frageZurueck() {
  if (frage.value > 0) frage.value--
  else ansicht.value = von.value
}
/** Fragen ohne Antwort (Nummern ab 1) */
const offeneFragen = computed(() => fragen.value.map((f, i) => ({ f, nr: i + 1 })).filter((x) => !istBeantwortet(x.f, antworten.value[x.f.id])))
const warnung = ref(false)
function frageGehe(i: number) {
  warnung.value = false
  frage.value = i
}
async function frageWeiter() {
  warnung.value = false
  if (frage.value < fragen.value.length - 1) {
    frage.value++
    return
  }
  if (offeneFragen.value.length > 0) {
    warnung.value = true
    return
  }
  await abschliessen()
}
/** Abschliessen: pro Lernziel zählen, wie viele Fragen richtig waren, und einen Rückblick merken */
async function abschliessen() {
  const rueckblick = fragen.value.map((f) => rueckblickVon(f, antworten.value[f.id]))
  const ergebnis: Record<string, CheckInErgebnis> = {}
  for (const r of rueckblick) {
    const e = ergebnis[r.lernziel] ?? { richtig: 0, gesamt: 0 }
    e.gesamt++
    if (r.ok) e.richtig++
    ergebnis[r.lernziel] = e
  }
  warnung.value = false
  await speichern({ checkin: 'fertig', checkinErgebnis: ergebnis, checkinAntworten: antworten.value, checkinRueckblick: rueckblick })
  offeneFrage.value = ''
  ansicht.value = 'feedback'
}
/* Lernkontrolle: wie der Check-In, aber nach den Grundlagen und mit anderen Fragen */
const kAktuelle = computed(() => kFragen.value[kFrage.value] ?? null)
const kHatFragen = computed(() => kFragen.value.length > 0)
/** Die Lernkontrolle öffnen: schon gemacht → Feedback, sonst neue Fragen (die Zahlen werden beim ersten Mal gewürfelt und gespeichert) */
async function kontrolleOeffnen() {
  if (!lauf.value || !niveau.value) return
  if (!kHatFragen.value) {
    ansicht.value = 'kontrolle'
    return
  }
  if (lauf.value.kontrolleLaeuft) {
    ansicht.value = 'kfragen'
    return
  }
  if (lauf.value.kontrolleRueckblick) {
    /* Ergebnis da: alles gut oder noch nicht geübt → Auswertung; sonst geübt → zweiter Versuch mit den offenen Lernzielen */
    if (kontrolleGeschafft.value || offeneGrundlagen.value > 0) ansicht.value = 'kfeedback'
    else await kNeuMachen()
    return
  }
  if (lauf.value.kontrolleSamen === undefined) {
    const samen = Math.floor(Math.random() * 2147483647) + 1
    kFragen.value = kFiltern(await api.getLernkontrolle(lauf.value.lektionId, niveau.value, samen))
    await speichern({ kontrolleSamen: samen, kontrolleLaeuft: true })
  }
  kFrage.value = 0
  ansicht.value = 'kfragen'
}
/** Nochmal machen: neue Zahlen, die alten Antworten sind weg (das alte Ergebnis bleibt, bis die neue Lernkontrolle fertig ist) */
async function kNeuMachen(alle = false) {
  if (!lauf.value || !niveau.value) return
  const samen = Math.floor(Math.random() * 2147483647) + 1
  /* Zweiter Versuch: nur die Lernziele, die noch nicht «gut» sind (3 neue Fragen pro Lernziel) */
  const offen = alle || kontrolleGeschafft.value ? undefined : ziele.value.filter((z) => lauf.value?.kontrolleErgebnis?.[z] !== 'gut')
  await speichern({ kontrolleSamen: samen, kontrolleAntworten: {}, kontrolleZiele: offen && offen.length < ziele.value.length ? offen : undefined, kontrolleLaeuft: true })
  kFragen.value = kFiltern(await api.getLernkontrolle(lauf.value.lektionId, niveau.value, samen))
  kAntworten.value = {}
  kFrage.value = 0
  kWarnung.value = false
  ansicht.value = 'kfragen'
}
function kAntwortSetzen(wert: string) {
  if (kAktuelle.value) kAntworten.value = { ...kAntworten.value, [kAktuelle.value.id]: wert }
}
function kLoesungEintragen() {
  if (kAktuelle.value) kAntworten.value = { ...kAntworten.value, [kAktuelle.value.id]: loesungVon(kAktuelle.value) }
}
function kAlleLoesungenEintragen() {
  kAntworten.value = { ...kAntworten.value, ...Object.fromEntries(kFragen.value.map((f) => [f.id, loesungVon(f)])) }
}
function kFrageZurueck() {
  if (kFrage.value > 0) kFrage.value--
  else ansicht.value = 'uebersicht'
}
const kOffeneFragen = computed(() => kFragen.value.map((f, i) => ({ f, nr: i + 1 })).filter((x) => !istBeantwortet(x.f, kAntworten.value[x.f.id])))
function kFrageGehe(i: number) {
  kWarnung.value = false
  kFrage.value = i
}
async function kFrageWeiter() {
  kWarnung.value = false
  if (kFrage.value < kFragen.value.length - 1) {
    kFrage.value++
    return
  }
  if (kOffeneFragen.value.length > 0) {
    kWarnung.value = true
    return
  }
  await kAbschliessen()
}
/** Pro Lernziel zählen: alles richtig = gut, höchstens ein Fehler bei drei Fragen = fast, sonst noch */
async function kAbschliessen() {
  const rueckblick = kFragen.value.map((f) => rueckblickVon(f, kAntworten.value[f.id]))
  const zahlen: Record<string, CheckInErgebnis> = {}
  for (const r of rueckblick) {
    const e = zahlen[r.lernziel] ?? { richtig: 0, gesamt: 0 }
    e.gesamt++
    if (r.ok) e.richtig++
    zahlen[r.lernziel] = e
  }
  const ergebnis: Record<string, 'gut' | 'fast' | 'noch'> = {}
  for (const [id, e] of Object.entries(zahlen)) ergebnis[id] = e.richtig === e.gesamt ? 'gut' : e.richtig >= Math.ceil((e.gesamt * 2) / 3) ? 'fast' : 'noch'
  kWarnung.value = false
  /* Zweiter Versuch: was vorher «gut» war, bleibt «gut» */
  const gesamt = lauf.value?.kontrolleZiele ? { ...(lauf.value.kontrolleErgebnis ?? {}), ...ergebnis } : ergebnis
  await speichern({ kontrolleErgebnis: gesamt, kontrolleZahlen: zahlen, kontrolleAntworten: kAntworten.value, kontrolleRueckblick: rueckblick, kontrolleLaeuft: false, kontrolleGeuebt: [] })
  if (kontrolleGeschafft.value) await alsGesehen('kontrolle')
  kOffeneFrage.value = ''
  ansicht.value = 'kfeedback'
}
const kErgebnisse = computed(() => Object.entries(lauf.value?.kontrolleZahlen ?? {}).map(([id, e]) => ({ id, name: lernzielName(id), ...e, fragen: (lauf.value?.kontrolleRueckblick ?? []).filter((r: CheckInRueckblick) => r.lernziel === id) })))
const kGesamtRichtig = computed(() => kErgebnisse.value.reduce((n, e) => n + e.richtig, 0))
const kGesamtFragen = computed(() => kErgebnisse.value.reduce((n, e) => n + e.gesamt, 0))
const kAmpel = (e: { richtig: number; gesamt: number }): 'gut' | 'fast' | 'noch' => (e.richtig === e.gesamt ? 'gut' : e.richtig >= Math.ceil((e.gesamt * 2) / 3) ? 'fast' : 'noch')
const K_AMPEL_TEXT = { gut: 'Das kannst du.', fast: 'Fast. Schau dir die Grundlage noch einmal an.', noch: 'Hier hilft die Grundlage noch einmal.' }
/** Die Kachel «Lernkontrolle» in der Übersicht zeigt das Ergebnis */
const kKachel = computed<'gut' | 'fast' | null>(() => (lauf.value?.kontrolleErgebnis ? (kontrolleGeschafft.value ? 'gut' : 'fast') : null))
/** Nur die Lernziele der laufenden Runde (beim zweiten Versuch die offenen) */
const kFiltern = (liste: CheckInFrage[]) => (lauf.value?.kontrolleZiele ? liste.filter((f) => lauf.value?.kontrolleZiele?.includes(f.lernziel)) : liste)
/** Schon geschafft, aber in dieser Runde nicht geprüft */
const kSchonGut = computed(() => ziele.value.filter((z) => lauf.value?.kontrolleErgebnis?.[z] === 'gut' && !kErgebnisse.value.some((e) => e.id === z)).map(lernzielName))
const naechsteLektion = () => router.push(zielThema.value)

/* 3. Feedback */
const ergebnisse = computed(() => Object.entries(lauf.value?.checkinErgebnis ?? {}).map(([id, e]) => ({ id, name: lernzielName(id), ...e, fragen: (lauf.value?.checkinRueckblick ?? []).filter((r: CheckInRueckblick) => r.lernziel === id) })))
const gesamtRichtig = computed(() => ergebnisse.value.reduce((n, e) => n + e.richtig, 0))
const gesamtFragen = computed(() => ergebnisse.value.reduce((n, e) => n + e.gesamt, 0))
/** Ampel: alles richtig, teils richtig, nichts richtig */
const ampel = (e: { richtig: number; gesamt: number }) => (e.richtig === e.gesamt ? 'gut' : e.richtig > 0 ? 'fast' : 'noch')
const AMPEL_TEXT = { gut: 'Kannst du schon. Du darfst überspringen.', fast: 'Fast. Schau es dir kurz an.', noch: 'Hier lohnt sich die Grundlage.' }
const offeneFrage = ref('')
/* 4. Übersicht */
function checkInKachel() {
  if (lauf.value?.checkin === 'fertig') ansicht.value = 'feedback'
  else starten()
}
type Zustand = 'gut' | 'fast' | 'noch'
const ZUSTAND_TEXT: Record<Zustand, string> = { gut: 'Das kannst du', fast: 'Das kannst du noch nicht ganz', noch: 'Das solltest du noch anschauen' }
/** Wie gut kann das Kind ein Lernziel? Zuletzt zählt die Lernkontrolle, dann «angeschaut», dann der Check-In. Ohne Check-In: noch nicht. */
function zustand(id: string): Zustand {
  const k = lauf.value?.kontrolleErgebnis?.[id]
  if (k) return k
  if (gesehen.value.includes(`grundlage-${id}`)) return 'gut'
  const e = lauf.value?.checkin === 'fertig' ? lauf.value.checkinErgebnis[id] : undefined
  return e ? ampel(e) : 'noch'
}
/** Eine Grundlage ist erledigt, wenn das Kind sie angeschaut hat oder schon im Check-In alles konnte (das Ergebnis der Lernkontrolle sperrt sie nicht wieder) */
const grundlageErledigt = (id: string) => gesehen.value.includes(`grundlage-${id}`) || (lauf.value?.checkin === 'fertig' && !!lauf.value.checkinErgebnis[id] && ampel(lauf.value.checkinErgebnis[id]) === 'gut')
const offeneGrundlagen = computed(() =>
  lauf.value?.kontrolleErgebnis
    ? ziele.value.filter((z) => lauf.value?.kontrolleErgebnis?.[z] !== 'gut' && !lauf.value?.kontrolleGeuebt?.includes(z)).length
    : ziele.value.filter((z) => !grundlageErledigt(z)).length,
)
/** Nach der Lernkontrolle: was muss das Kind noch üben? */
const nochUeben = computed(() => ziele.value.filter((z) => !!lauf.value?.kontrolleErgebnis && lauf.value.kontrolleErgebnis[z] !== 'gut'))
const kontrolleGesperrt = computed(() => offeneGrundlagen.value > 0 && !lehrpersonModus.value)
const zusOffen = ref<string[]>([])
function zusUmschalten(id: string) {
  zusOffen.value = zusOffen.value.includes(id) ? zusOffen.value.filter((x) => x !== id) : [...zusOffen.value, id]
}
/** Die Schritte einer Grundlage laden (die Zahlen sind für jedes Kind anders) */
async function ladeGrundlage(id: string) {
  if (!lauf.value || !niveau.value) return
  if (lauf.value.grundlageSamen === undefined) await speichern({ grundlageSamen: Math.floor(Math.random() * 2147483647) + 1 })
  await baueGrundlage(id)
}
/** Woran man erkennt, ob zwei Fassungen einer Frage gleich sind (Fragetext, Antworten, Lösung, Lücken) */
const schluessel = (st: GrundlageSchritt) => {
  if (st.art === 'zeigen' || st.art === 'tabelle') return st.id
  const teile: unknown[] = [st.frage]
  if (st.art === 'frage') teile.push(st.optionen.map((o) => o.text).sort())
  else if (st.art === 'luecken') teile.push(st.zahlen, st.leer)
  else if (st.art === 'zahl' || st.art === 'legen') teile.push(st.soll, st.folge.form, st.folge.werte ?? [])
  return JSON.stringify(teile)
}
/** Fragen, die das Kind nochmal üben muss, bekommen neue Zahlen und Formen (anderer Samen, immer eine andere Fassung als vorher); alles andere bleibt, wie es war */
async function baueGrundlage(id: string) {
  if (!lauf.value || !niveau.value) return
  const nv = niveau.value
  const samen = lauf.value.grundlageSamen ?? 1
  const basis = await api.getGrundlage(id, nv, samen)
  const runden = lauf.value.grundlagen?.[id]?.v ?? {}
  const hoechste = Math.max(0, ...Object.values(runden))
  const zwischenspeicher = new Map<number, GrundlageSchritt[]>()
  const fassung = async (sm: number) => {
    if (!zwischenspeicher.has(sm)) zwischenspeicher.set(sm, await api.getGrundlage(id, nv, sm))
    return zwischenspeicher.get(sm) ?? []
  }
  const aus: GrundlageSchritt[] = []
  for (const st of basis) {
    let aktuell = st
    const benutzt = new Set([schluessel(st)])
    for (let r = 1; r <= (runden[st.id] ?? 0) && r <= hoechste; r++) {
      let gefunden = aktuell
      for (let k = 0; k < 14; k++) {
        const kandidat = (await fassung((samen + (r * 17 + k) * 104729) % 2147483647 || 1)).find((x) => x.id === st.id)
        if (kandidat && !benutzt.has(schluessel(kandidat))) {
          gefunden = kandidat
          break
        }
      }
      aktuell = gefunden
      benutzt.add(schluessel(aktuell))
    }
    aus.push(aktuell)
  }
  grundlageSchritte.value = aus
}
/** Wurden Fragen neu gewürfelt, werden die Schritte neu aufgebaut */
watch(
  () => JSON.stringify(lauf.value?.grundlagen?.[offeneGrundlage.value]?.v ?? {}),
  () => {
    if (ansicht.value === 'grundlage' && offeneGrundlage.value) void baueGrundlage(offeneGrundlage.value)
  },
)
async function grundlageOeffnen(id: string) {
  await ladeGrundlage(id)
  offeneGrundlage.value = id
  ansicht.value = 'grundlage'
}
const grundlageStand = computed(() => lauf.value?.grundlagen?.[offeneGrundlage.value] ?? { i: 0, a: {} })
async function grundlageStandSetzen(stand: GrundlageStand) {
  await speichern({ grundlagen: { ...(lauf.value?.grundlagen ?? {}), [offeneGrundlage.value]: stand } })
}
/** Schritt-Nummer für die Lehrperson merken (nur wenn sie sich geändert hat) */
async function grundlageSchrittMerken(nr: number) {
  const id = offeneGrundlage.value
  const alt = lauf.value?.grundlagen?.[id]
  if (!id || alt?.n === nr) return
  await speichern({ grundlagen: { ...(lauf.value?.grundlagen ?? {}), [id]: { ...(alt ?? { i: 0, a: {} }), n: nr } } })
}
async function grundlageFertig() {
  await alsGesehen(`grundlage-${offeneGrundlage.value}`)
  ansicht.value = 'uebersicht'
}
/* Üben nach der Lernkontrolle: endlos, der Computer wählt die Schwierigkeit (Stufe 1 bis 3) */
const uStand = ref<UebungStand | null>(null)
const uFrage = ref<UebungsFrage | null>(null)
const uAntwort = ref('')
type UPhase = 'frage' | 'tipp' | 'richtig' | 'loesung'
const uPhase = ref<UPhase>('frage')
const uHinweise = ref(0)
const uGewertet = ref(false)
const uErklaerung = ref(false)
const uKannWeg = ref(false)
const zusUebung = ref(false)
async function uNaechste() {
  if (!uStand.value) return
  const letzte = uFrage.value?.uebung.art
  uFrage.value = await api.getUebungsFrage(offeneGrundlage.value, uStand.value.stufe, uStand.value.samen, uStand.value.n, letzte)
  uAntwort.value = ''
  uPhase.value = 'frage'
  uHinweise.value = 0
  uGewertet.value = false
  uErklaerung.value = false
}
async function uebungOeffnen(id: string) {
  offeneGrundlage.value = id
  uFrage.value = null
  uKannWeg.value = false
  zusUebung.value = false
  uStand.value = uebungStart(lauf.value?.kontrolleErgebnis?.[id], Math.floor(Math.random() * 2147483647) + 1)
  await uNaechste()
  ansicht.value = 'uebung'
}
/** Die erste Antwort entscheidet: gleich richtig und ohne Tipp = richtig. Sonst falsch (für die Stufe). */
function uWerten(richtig: boolean) {
  if (uGewertet.value || !uStand.value) return
  uGewertet.value = true
  uStand.value = uebungWeiter(uStand.value, richtig && uHinweise.value === 0)
}
function uPruefen() {
  const f = uFrage.value
  if (!f || !istBeantwortet(f, uAntwort.value)) return
  if (istRichtig(f, uAntwort.value)) {
    uWerten(true)
    uPhase.value = 'richtig'
  } else if (uPhase.value === 'tipp') {
    uWerten(false)
    uAntwort.value = loesungVon(f)
    uPhase.value = 'loesung'
  } else {
    uWerten(false)
    uPhase.value = 'tipp'
  }
}
function uHinweis() {
  if (uFrage.value && uHinweise.value < uFrage.value.uebung.hinweise.length) uHinweise.value++
}
function uLehrFalsch() {
  const f = uFrage.value
  if (!f) return
  uAntwort.value = f.wahl ? String((f.wahl.richtig + 1) % f.wahl.antworten.length) : f.legen ? '1' : '999'
}
async function uGeuebtMarkieren() {
  const id = offeneGrundlage.value
  const k = lauf.value?.kontrolleErgebnis?.[id]
  if (k && k !== 'gut' && !lauf.value?.kontrolleGeuebt?.includes(id)) await speichern({ kontrolleGeuebt: [...(lauf.value?.kontrolleGeuebt ?? []), id] })
}
async function uGenug() {
  await uGeuebtMarkieren()
  ansicht.value = 'uebersicht'
}
async function uZurKontrolle() {
  await uGeuebtMarkieren()
  /* Die Lernkontrolle ist offen, wenn alle offenen Lernziele geübt sind. Sonst zeigt die Übersicht, was noch fehlt. */
  if (offeneGrundlagen.value > 0) ansicht.value = 'uebersicht'
  else await kontrolleOeffnen()
}
/** «Du kannst das» wieder wegnehmen und weiter üben (kommt nach 4 weiteren richtigen Antworten wieder) */
function uWeiterUeben() {
  if (uStand.value) uStand.value = { ...uStand.value, kann: false, serie3: 0 }
}
async function uWeiter() {
  if (uPhase.value === 'richtig' || uPhase.value === 'loesung') await uNaechste()
}
async function kontrolleFertig() {
  await alsGesehen('kontrolle')
  ansicht.value = 'uebersicht'
}
</script>

<template>
  <div v-if="lektion && lauf" class="lek" :class="fach ? farbKlasse(fach.farbe) : ''" :style="fach ? farbStil(fach.farbe) : undefined">
    <Krumen :weg="weg" />
    <div class="lek__titelzeile">
      <div>
        <div class="lek__fach">{{ fach?.name }} · {{ lektion.klasse }} · {{ niveauName }}</div>
        <h1 class="lek__titel">{{ lektion.name }}</h1>
      </div>
    </div>

    <!-- Oben: wie viel ist schon bearbeitet -->
    <div class="lek__leiste" role="progressbar" :aria-valuenow="prozent" aria-valuemin="0" aria-valuemax="100" :aria-label="`${prozent} Prozent bearbeitet`">
      <div class="lek__balken"><div class="lek__fuellung" :style="{ width: `${prozent}%` }"></div></div>
    </div>

    <!-- 1. Check-In -->
    <section v-if="ansicht === 'start'" class="lek__seite lek__seite--mitte">
      <div class="lek__art">Check-In</div>
      <h2>Was kannst du schon?</h2>
      <p class="lek__text">Du kannst vielleicht schon einiges, was in diesem Unterthema vorkommt. Mit diesem Check findest du heraus, welche Aufgaben du noch brauchst und welche du überspringen kannst.</p>
      <p v-if="fragen.length === 0" class="lek__klein">Für dieses Niveau ist der Check-In noch in Arbeit. Du kannst ihn überspringen.</p>
      <div class="lek__knoepfe">
        <button type="button" class="lek__weiter" :disabled="fragen.length === 0" @click="starten">Starten</button>
        <button type="button" class="lek__zweit lek__zweit--breit" @click="ueberspringen">Check-In überspringen</button>
      </div>
    </section>

    <!-- 2. Fragen zum Check-In -->
    <template v-else-if="ansicht === 'fragen' && aktuelleFrage">
      <section class="lek__seite">
        <div class="lek__art">Check-In</div>
        <nav class="lek__felder" aria-label="Fragen">
          <span class="lek__felder-nr">Frage <b>{{ frage + 1 }}</b> von {{ fragen.length }}</span>
          <span class="lek__felder-reihe">
            <button
              v-for="(f, i) in fragen"
              :key="f.id"
              type="button"
              class="lek__feld"
              :class="{ 'lek__feld--da': istBeantwortet(f, antworten[f.id]), 'lek__feld--jetzt': i === frage }"
              :aria-current="i === frage ? 'step' : undefined"
              :aria-label="`Frage ${i + 1}${istBeantwortet(f, antworten[f.id]) ? ', beantwortet' : ', noch offen'}`"
              @click="frageGehe(i)"
            ><span class="lek__feld-balken" /></button>
          </span>
        </nav>
        <CheckInFrageFeld :key="aktuelleFrage.id" :frage="aktuelleFrage" :antwort="antworten[aktuelleFrage.id] ?? ''" @antwort="antwortSetzen" />
        <div v-if="lehrpersonModus" class="lek__lehr" role="group" aria-label="Hilfen für die Lehrperson">
          <span class="lek__lehr-name">Lehrperson</span>
          <button type="button" class="lek__zweit" @click="loesungEintragen">Richtige Antwort eintragen</button>
          <button type="button" class="lek__zweit" @click="alleLoesungenEintragen">Alle Fragen richtig ausfüllen</button>
        </div>
      </section>
      <section v-if="warnung" class="lek__warnung" role="alert">
        <p>Du hast {{ offeneFragen.length === 1 ? 'Frage' : 'die Fragen' }} <b>{{ offeneFragen.map((x) => x.nr).join(' und ') }}</b> noch nicht beantwortet.</p>
        <div class="lek__warnung-knoepfe">
          <button type="button" class="lek__zweit" @click="frageGehe(offeneFragen[0].nr - 1)">Zu Frage {{ offeneFragen[0].nr }}</button>
          <button type="button" class="lek__zweit" @click="abschliessen">Trotzdem abschliessen</button>
        </div>
      </section>
      <footer class="lek__unten">
        <button type="button" class="lek__zweit" @click="frageZurueck">Zurück</button>
        <button type="button" class="lek__weiter" @click="frageWeiter">{{ frage < fragen.length - 1 ? 'Weiter' : 'Check-In abschliessen' }}</button>
      </footer>
    </template>

    <!-- 3. Feedback zum Check-In -->
    <template v-else-if="ansicht === 'feedback'">
      <section class="lek__seite">
        <div class="lek__art">Check-In</div>
        <h2>{{ gesamtRichtig }} von {{ gesamtFragen }} Fragen richtig</h2>
        <div v-for="e in ergebnisse" :key="e.id" class="fb" :class="`fb--${ampel(e)}`">
          <div class="fb__kopf">
            <div class="fb__titel">
              <span class="fb__name">{{ e.name }}</span>
              <span class="fb__text">{{ AMPEL_TEXT[ampel(e)] }}</span>
            </div>
            <span class="fb__zahl">{{ e.richtig }} von {{ e.gesamt }}</span>
          </div>
          <ul class="fb__fragen">
            <li v-for="r in e.fragen" :key="r.id" class="fb__frage" :class="r.ok ? 'fb__frage--ok' : 'fb__frage--falsch'">
              <button type="button" class="fb__zeile" :aria-expanded="offeneFrage === r.id" @click="offeneFrage = offeneFrage === r.id ? '' : r.id">
                <span class="fb__symbol" aria-hidden="true">
                  <svg v-if="r.ok" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                  <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </span>
                <span class="fb__frage-text">{{ r.text }}</span>
                <span class="fb__pfeil" :class="{ 'fb__pfeil--offen': offeneFrage === r.id }" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6" /></svg>
                </span>
              </button>
              <div v-if="offeneFrage === r.id" class="fb__detail">
                <CheckInFrageFeld v-if="r.frage" :frage="r.frage" :antwort="r.antwort ?? ''" auswertung />
                <template v-else>
                  <p><span>Deine Antwort</span><b>{{ r.deine }}</b></p>
                  <p><span>Richtig</span><b>{{ r.richtig }}</b></p>
                </template>
                <p class="fb__weg">{{ r.weg }}</p>
              </div>
            </li>
          </ul>
        </div>
      </section>
      <footer class="lek__unten lek__unten--drei">
        <button type="button" class="lek__zweit" @click="starten">Zurück zu den Fragen</button>
        <button type="button" class="lek__zweit lek__zweit--breit" @click="neuMachen">Check-In nochmal machen</button>
        <button type="button" class="lek__weiter" @click="ansicht = 'uebersicht'">Weiter zur Übersicht</button>
      </footer>
    </template>

    <!-- 4. Übersicht -->
    <template v-else-if="ansicht === 'uebersicht'">
    <section class="lek__seite">
      <div class="lek__art">Übersicht</div>
      <h2>Was willst du machen?</h2>
      <p v-if="nochUeben.length && !kontrolleGeschafft" class="lek__hinweis">In der Lernkontrolle hast du noch nicht alles geschafft. Schau dir die Grundlagen an und mache die Übungen. Danach prüfst du nur diese Teile nochmal.</p>
      <p v-else-if="kontrolleGeschafft" class="lek__hinweis">Geschafft! Du hast die Lernkontrolle bei allen Teilen bestanden.</p>
      <button v-if="lauf.checkin !== 'offen'" type="button" class="zeile" @click="checkInKachel">
        <svg class="zeile__symbol" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" /></svg>
        <span class="zeile__text">
          <template v-if="lauf.checkin === 'fertig'">Check-In: <b>{{ gesamtRichtig }} von {{ gesamtFragen }} richtig</b></template>
          <template v-else>Check-In: <b>übersprungen</b></template>
        </span>
        <span class="zeile__aktion">{{ lauf.checkin === 'fertig' ? 'Feedback ansehen' : 'Jetzt machen' }}</span>
      </button>
      <div class="kacheln">
        <button v-for="id in ziele" :key="id" type="button" class="kachel" :class="`kachel--${zustand(id)}`" @click="grundlageOeffnen(id)">
          <span class="kachel__balken" aria-hidden="true" />
          <span class="kachel__name">{{ lernzielName(id) }}</span>
          <span class="kachel__art">Grundlagen</span>
          <svg class="kachel__symbol" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5v13c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z" /><path d="M12 6v13" /></svg>
          <span class="kachel__status">
            <svg v-if="zustand(id) === 'gut'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            {{ ZUSTAND_TEXT[zustand(id)] }}
          </span>
        </button>
        <button type="button" class="kachel" :class="[kKachel ? `kachel--${kKachel}` : { 'kachel--gut': gesehen.includes('kontrolle') }, { 'kachel--gesperrt': kontrolleGesperrt }]" :disabled="kontrolleGesperrt" @click="kontrolleOeffnen">
          <span class="kachel__balken" aria-hidden="true" />
          <span class="kachel__name">Kannst du alles?</span>
          <span class="kachel__art">Lernkontrolle</span>
          <svg class="kachel__symbol" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0z" /><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4" /><path d="M12 13v4M8.5 20h7M10 17h4" /></svg>
          <span class="kachel__status">
            <template v-if="kontrolleGesperrt && lauf.kontrolleErgebnis">Erst noch {{ offeneGrundlagen === 1 ? 'ein Lernziel' : `${offeneGrundlagen} Lernziele` }} üben</template>
            <template v-else-if="kontrolleGesperrt">Noch {{ offeneGrundlagen }} {{ offeneGrundlagen === 1 ? 'Grundlage' : 'Grundlagen' }} offen</template>
            <template v-else-if="kontrolleGeschafft">Geschafft · Ansehen</template>
            <template v-else-if="lauf.kontrolleErgebnis && !lauf.kontrolleLaeuft">Nochmal prüfen</template>
            <template v-else-if="lauf.kontrolleLaeuft">Weitermachen</template>
            <template v-else>{{ gesehen.includes('kontrolle') ? 'Nochmal machen' : 'Starten' }}</template>
          </span>
        </button>
        <button v-for="id in nochUeben" :key="`u-${id}`" type="button" class="kachel kachel--uebung" :class="`kachel--${lauf.kontrolleErgebnis?.[id] ?? 'noch'}`" @click="uebungOeffnen(id)">
          <span class="kachel__balken" aria-hidden="true" />
          <span class="kachel__name">{{ lernzielName(id) }}</span>
          <span class="kachel__art">Üben</span>
          <svg class="kachel__symbol" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z" /><path d="M14.5 6.5l3 3" /></svg>
          <span class="kachel__status">{{ lauf.kontrolleGeuebt?.includes(id) ? 'Geübt. Jetzt nochmal prüfen' : 'Das übst du noch' }}</span>
        </button>
      </div>
    </section>

    <!-- Zusammenfassungen: eigene grosse Kachel, jederzeit auf- und zuklappbar -->
    <section class="lek__seite">
      <div class="lek__art">Nachschlagen</div>
      <h2>Zusammenfassungen</h2>
      <div class="zus">
        <div v-for="id in ziele" :key="id" class="zus__eintrag">
          <button type="button" class="zus__kopf" :aria-expanded="zusOffen.includes(id)" @click="zusUmschalten(id)">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h9l3 3v14H6z" /><path d="M9 11h6M9 14.5h6" /></svg>
            <span class="zus__name">{{ lernzielName(id) }}</span>
            <span class="zus__aktion">{{ zusOffen.includes(id) ? 'Schliessen' : 'Öffnen' }}</span>
          </button>
          <div v-if="zusOffen.includes(id)" class="zus__blatt" :class="{ 'zus__blatt--bild': id === 'tv-figurenfolgen-weiter' || id === 'tv-figurenfolgen-term' }">
            <div class="zus__blatt-titel">{{ lernzielName(id) }}</div>
            <ZusammenfassungBlatt v-if="id === 'tv-figurenfolgen-weiter' || id === 'tv-figurenfolgen-term'" :lernziel="id" />
            <p v-else class="lek__platz">Hier kommt später die Zusammenfassung als Blatt (wie ein PDF).</p>
          </div>
        </div>
      </div>
    </section>
    </template>

    <!-- Lernkontrolle: Fragen -->
    <template v-else-if="ansicht === 'kfragen' && kAktuelle">
      <section class="lek__seite">
        <div class="lek__art">Lernkontrolle</div>
        <nav class="lek__felder" aria-label="Fragen">
          <span class="lek__felder-nr">Frage <b>{{ kFrage + 1 }}</b> von {{ kFragen.length }}</span>
          <span class="lek__felder-reihe">
            <button
              v-for="(f, i) in kFragen"
              :key="f.id"
              type="button"
              class="lek__feld"
              :class="{ 'lek__feld--da': istBeantwortet(f, kAntworten[f.id]), 'lek__feld--jetzt': i === kFrage }"
              :aria-current="i === kFrage ? 'step' : undefined"
              :aria-label="`Frage ${i + 1}${istBeantwortet(f, kAntworten[f.id]) ? ', beantwortet' : ', noch offen'}`"
              @click="kFrageGehe(i)"
            ><span class="lek__feld-balken" /></button>
          </span>
        </nav>
        <CheckInFrageFeld :key="kAktuelle.id" :frage="kAktuelle" :antwort="kAntworten[kAktuelle.id] ?? ''" @antwort="kAntwortSetzen" />
        <div v-if="lehrpersonModus" class="lek__lehr" role="group" aria-label="Hilfen für die Lehrperson">
          <span class="lek__lehr-name">Lehrperson</span>
          <button type="button" class="lek__zweit" @click="kLoesungEintragen">Richtige Antwort eintragen</button>
          <button type="button" class="lek__zweit" @click="kAlleLoesungenEintragen">Alle Fragen richtig ausfüllen</button>
        </div>
      </section>
      <section v-if="kWarnung" class="lek__warnung" role="alert">
        <p>Du hast {{ kOffeneFragen.length === 1 ? 'Frage' : 'die Fragen' }} <b>{{ kOffeneFragen.map((x) => x.nr).join(' und ') }}</b> noch nicht beantwortet.</p>
        <div class="lek__warnung-knoepfe">
          <button type="button" class="lek__zweit" @click="kFrageGehe(kOffeneFragen[0].nr - 1)">Zu Frage {{ kOffeneFragen[0].nr }}</button>
          <button type="button" class="lek__zweit" @click="kAbschliessen">Trotzdem abschliessen</button>
        </div>
      </section>
      <footer class="lek__unten">
        <button type="button" class="lek__zweit" @click="kFrageZurueck">Zurück</button>
        <button type="button" class="lek__weiter" @click="kFrageWeiter">{{ kFrage < kFragen.length - 1 ? 'Weiter' : 'Lernkontrolle abschliessen' }}</button>
      </footer>
    </template>

    <!-- Lernkontrolle: Feedback -->
    <template v-else-if="ansicht === 'kfeedback'">
      <section class="lek__seite">
        <div class="lek__art">Lernkontrolle</div>
        <h2>{{ kGesamtRichtig }} von {{ kGesamtFragen }} Fragen richtig</h2>
        <div v-for="e in kErgebnisse" :key="e.id" class="fb" :class="`fb--${kAmpel(e)}`">
          <div class="fb__kopf">
            <div class="fb__titel">
              <span class="fb__name">{{ e.name }}</span>
              <span class="fb__text">{{ K_AMPEL_TEXT[kAmpel(e)] }}</span>
            </div>
            <span class="fb__zahl">{{ e.richtig }} von {{ e.gesamt }}</span>
          </div>
          <ul class="fb__fragen">
            <li v-for="r in e.fragen" :key="r.id" class="fb__frage" :class="r.ok ? 'fb__frage--ok' : 'fb__frage--falsch'">
              <button type="button" class="fb__zeile" :aria-expanded="kOffeneFrage === r.id" @click="kOffeneFrage = kOffeneFrage === r.id ? '' : r.id">
                <span class="fb__symbol" aria-hidden="true">
                  <svg v-if="r.ok" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                  <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </span>
                <span class="fb__frage-text">{{ r.text }}</span>
                <span class="fb__pfeil" :class="{ 'fb__pfeil--offen': kOffeneFrage === r.id }" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6" /></svg>
                </span>
              </button>
              <div v-if="kOffeneFrage === r.id" class="fb__detail">
                <CheckInFrageFeld v-if="r.frage" :frage="r.frage" :antwort="r.antwort ?? ''" auswertung />
                <p class="fb__weg">{{ r.weg }}</p>
              </div>
            </li>
          </ul>
        </div>
      <p v-if="kSchonGut.length" class="lek__hinweis">Schon geschafft: {{ kSchonGut.join(', ') }}.</p>
      <div v-if="kontrolleGeschafft" class="lek__geschafft">
        <h2>Geschafft!</h2>
        <p>Du kannst alles in dieser Lektion. Du darfst zur nächsten Lektion.</p>
      </div>
      <p v-else class="lek__hinweis">Auf der Übersicht siehst du genau, was du noch üben musst und was du schon kannst.</p>
      </section>
      <footer v-if="kontrolleGeschafft" class="lek__unten lek__unten--drei">
        <button type="button" class="lek__zweit" @click="ansicht = 'uebersicht'">Zur Übersicht</button>
        <button type="button" class="lek__zweit lek__zweit--breit" @click="kNeuMachen(true)">Lernkontrolle nochmal machen</button>
        <button type="button" class="lek__weiter" @click="naechsteLektion">Nächste Lektion</button>
      </footer>
      <footer v-else class="lek__unten lek__unten--drei">
        <button type="button" class="lek__zweit lek__zweit--breit" @click="kNeuMachen(true)">Lernkontrolle nochmal machen</button>
        <button type="button" class="lek__weiter" @click="ansicht = 'uebersicht'">Zur Übersicht</button>
      </footer>
    </template>

    <!-- Üben nach der Lernkontrolle: wie Check-In und Lernkontrolle, aber ohne Ende und mit Rückmeldung -->
    <template v-else-if="ansicht === 'uebung' && uFrage && uStand">
      <section class="lek__seite">
        <div class="lek__art">Üben</div>
        <div class="lek__uebung-ziel">{{ lernzielName(offeneGrundlage) }}</div>
        <CheckInFrageFeld
          :key="uFrage.id + '-' + uStand.n + '-' + uPhase"
          :frage="uFrage"
          :antwort="uAntwort"
          :auswertung="uPhase === 'richtig' || uPhase === 'loesung'"
          @antwort="(w: string) => (uAntwort = w)"
        />
        <p v-if="uHinweise > 0 && uPhase === 'frage'" class="lek__rueck lek__rueck--hinweis">{{ uFrage.uebung.hinweise.slice(0, uHinweise).join(' ') }}</p>
        <div v-if="uStand.kann" class="lek__kann" role="status">
          <b>Du kannst das.</b>
          <span>Die letzten Aufgaben waren richtig, auch die schweren.</span>
          <div class="lek__kann-knoepfe">
            <button type="button" class="lek__zweit" @click="uWeiterUeben">Weiter üben</button>
            <button type="button" class="lek__weiter" @click="uZurKontrolle">Lernkontrolle wiederholen</button>
          </div>
        </div>
        <div v-if="lehrpersonModus" class="lek__lehr" role="group" aria-label="Hilfen für die Lehrperson">
          <span class="lek__lehr-name">Lehrperson</span>
          <button type="button" class="lek__zweit" @click="uAntwort = loesungVon(uFrage)">Richtige Antwort</button>
          <button type="button" class="lek__zweit" @click="uLehrFalsch">Falsche Antwort</button>
          <span class="lek__lehr-stufe">Stufe {{ uStand.stufe }}</span>
        </div>
      </section>
      <Teleport to="body">
        <div v-if="uErklaerung && uFrage.uebung.erklaerung" class="lek__schleier" role="dialog" aria-modal="true" aria-label="Erklärung">
          <div class="lek__erklaerung">
            <ErklaerungsKarten :erklaerung="uFrage.uebung.erklaerung" :faktor="1" @fertig="uErklaerung = false" />
          </div>
        </div>
      </Teleport>
      <div v-if="uPhase !== 'frage'" class="lek__rueckleiste" :class="uPhase === 'richtig' ? 'lek__rueckleiste--richtig' : 'lek__rueckleiste--falsch'" role="status">
        <span class="lek__rueckleiste-kreis" aria-hidden="true">
          <svg v-if="uPhase === 'richtig'" width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
          <svg v-else width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </span>
        <div class="lek__rueckleiste-titel">{{ uPhase === 'richtig' ? 'Richtig!' : 'Nicht ganz' }}</div>
        <div class="lek__rueckleiste-text">{{ uPhase === 'tipp' ? uFrage.uebung.hinweise[0] : uFrage.weg }}</div>
        <div class="lek__rueckleiste-rechts">
          <button v-if="uPhase !== 'richtig' && uFrage.uebung.erklaerung" type="button" class="lek__erkl-knopf" @click="uErklaerung = true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></svg>
            Erklärung ansehen
          </button>
          <button v-else-if="uPhase !== 'richtig'" type="button" class="lek__erkl-knopf" @click="zusUebung = true">Zusammenfassung ansehen</button>
          <button v-if="uPhase !== 'tipp'" type="button" class="lek__weiter" @click="uWeiter">Weiter</button>
        </div>
      </div>
      <footer class="lek__unten">
        <button type="button" class="lek__zweit" @click="uGenug">Genug geübt</button>
        <span class="lek__unten-mitte">
          <button v-if="uPhase === 'frage' || uPhase === 'tipp'" type="button" class="lek__zweit" :disabled="uHinweise >= uFrage.uebung.hinweise.length" @click="uHinweis">Hinweis</button>
        </span>
        <button v-if="uPhase === 'frage' || uPhase === 'tipp'" type="button" class="lek__weiter" :disabled="!istBeantwortet(uFrage, uAntwort)" @click="uPruefen">Prüfen</button>
        <span v-else />
      </footer>
      <section class="lek__seite zus zus--uebung">
        <div class="zus__eintrag">
          <button type="button" class="zus__kopf" :aria-expanded="zusUebung" @click="zusUebung = !zusUebung">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h9l3 3v14H6z" /><path d="M9 11h6M9 14.5h6" /></svg>
            <span class="zus__name">Zusammenfassung</span>
            <span class="zus__aktion">{{ zusUebung ? 'Schliessen' : 'Öffnen' }}</span>
          </button>
          <div v-if="zusUebung" class="zus__blatt zus__blatt--bild">
            <div class="zus__blatt-titel">{{ lernzielName(offeneGrundlage) }}</div>
            <ZusammenfassungBlatt :lernziel="offeneGrundlage" />
          </div>
        </div>
      </section>
    </template>

    <!-- Eine Grundlage / die Lernkontrolle (Platzhalter) -->
    <GrundlageAblauf
      v-else-if="ansicht === 'grundlage' && grundlageSchritte.length > 0"
      :schritte="grundlageSchritte"
      :stand="grundlageStand"
      :titel="lernzielName(offeneGrundlage)"
      @stand="grundlageStandSetzen"
      @schritt="grundlageSchrittMerken"
      @uebersicht="ansicht = 'uebersicht'"
      @fertig="grundlageFertig"
    />
    <template v-else>
      <section class="lek__seite">
        <div class="lek__art">{{ ansicht === 'kontrolle' ? 'Lernkontrolle' : 'Grundlagen' }}</div>
        <h2>{{ ansicht === 'kontrolle' ? 'Kannst du alles?' : lernzielName(offeneGrundlage) }}</h2>
        <p class="lek__platz">{{ ansicht === 'kontrolle' ? 'Hier kommt später die Lernkontrolle.' : 'Hier kommt später der Input der Lehrperson mit Animation und Fragen.' }}</p>
      </section>
      <footer class="lek__unten">
        <button type="button" class="lek__zweit" @click="ansicht = 'uebersicht'">Zur Übersicht</button>
        <button type="button" class="lek__weiter" @click="ansicht === 'kontrolle' ? kontrolleFertig() : grundlageFertig()">Fertig</button>
      </footer>
    </template>
  </div>

  <div v-else-if="geladen" class="lek">
    <h1>Lektion nicht gefunden</h1>
    <Krumen :weg="[{ name: 'Alle Kurse', ziel: '/schueler/kurse' }, { name: 'Nicht gefunden' }]" />
  </div>
</template>

<style scoped>
.lek { display: flex; flex-direction: column; gap: 16px; color: var(--aufg-frage-text); }
button { font-family: inherit; cursor: pointer; }
.lek__titelzeile { display: flex; align-items: center; justify-content: space-between; gap: var(--abstand-3); }
.lek__fach { font-size: 15px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--k1, var(--aufg-fach)); }
.lek__titel { margin: 2px 0 0; font-size: 34px; font-weight: 700; letter-spacing: -0.01em; color: var(--aufg-frage-text); }
.lek__beenden { display: inline-flex; align-items: center; gap: 8px; height: 46px; padding: 0 22px; border-radius: 10px; border: 1px solid var(--aufg-beenden-rand); background: var(--aufg-beenden-flaeche); color: var(--aufg-beenden-text); font-size: 18px; font-weight: 600; }
.lek__beenden:hover { background: var(--aufg-zweit-flaeche); }

.lek__leiste { display: flex; align-items: center; gap: var(--abstand-3); }
.lek__balken { flex: 1; height: 12px; border-radius: 999px; background: var(--aufg-zweit-flaeche); overflow: hidden; }
.lek__fuellung { height: 100%; border-radius: 999px; background: var(--aufg-richtig-2); transition: width 0.4s ease; }

.lek__seite {
  position: relative; display: flex; flex-direction: column; gap: 14px; box-sizing: border-box; min-height: 420px; padding: 28px 32px;
  border-radius: 12px; background: var(--aufg-karte); box-shadow: var(--aufg-buehne-schatten);
}
.lek__seite--mitte { align-items: center; justify-content: center; text-align: center; }
.lek__art { font-size: 15px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--k1, var(--aufg-fach)); }
.lek__seite h2 { margin: 0; font-size: max(26px, var(--text-aufg-frage)); font-weight: 700; line-height: 1.2; text-wrap: pretty; color: var(--aufg-frage-text); }
.lek__seite p { margin: 0; font-size: 22px; font-weight: 500; color: var(--aufg-text-klein); }
.lek__klein { font-size: 18px !important; }
.lek__weiter:disabled { opacity: 0.4; cursor: default; }
/* Fragen-Leiste wie die Aufgaben-Leiste im Solo-Modus. Beantwortete Fragen sind türkis (nicht grün, denn es gibt noch keine Rückmeldung). Ein Klick springt zur Frage. */
.lek__felder { display: flex; align-items: center; gap: 16px; }
.lek__felder-nr { flex: none; font-size: 15px; font-weight: 600; color: var(--aufg-text-klein); white-space: nowrap; }
.lek__felder-nr b { color: var(--aufg-frage-text); font-weight: 700; }
.lek__felder-reihe { flex: 1; display: flex; gap: 6px; }
.lek__feld { flex: 1; height: 28px; padding: 0; border: 0; background: transparent; display: flex; align-items: center; cursor: pointer; }
.lek__feld-balken { display: block; width: 100%; height: 10px; border-radius: 10px; background: var(--kurse-balken-leer); box-shadow: var(--kurse-balken-leer-schatten); transition: background 0.25s ease, height 0.15s ease; }
.lek__feld:hover .lek__feld-balken { height: 14px; }
.lek__feld--da .lek__feld-balken { background: var(--farbe-akzent-dunkel); box-shadow: none; }
.lek__feld--jetzt .lek__feld-balken { height: 14px; background: var(--aufg-chip-rand); }
.lek__feld--da.lek__feld--jetzt .lek__feld-balken { background: var(--farbe-akzent); }
@media (max-width: 760px) { .lek__felder { flex-wrap: wrap; gap: 4px; } .lek__felder-reihe { flex-basis: 100%; gap: 4px; } }
.lek__hinweis { margin: 0; color: var(--farbe-text-leise); font-size: var(--text-normal); line-height: 1.5; }
.lek__geschafft { border: 2px solid var(--aufg-weg-gruen); border-radius: 12px; padding: var(--abstand-4); }
.lek__geschafft h2, .lek__geschafft p { margin: 0; }
.lek__uebung-ziel { color: var(--farbe-text-leise); font-size: var(--text-normal); font-weight: 600; }
.lek__seite p.lek__rueck { margin: 0; padding: 12px 18px; border-radius: 12px; font-size: 20px; font-weight: 600; line-height: 1.35; text-align: left; background: var(--aufg-chip-flaeche); color: var(--aufg-frage-text); }
.lek__seite p.lek__rueck--richtig { border: 2px solid var(--aufg-richtig-2); }
.lek__seite p.lek__rueck--falsch { border: 2px solid var(--aufg-falsch-2); }
.lek__seite p.lek__rueck--hinweis { background: var(--aufg-hinweis-karte); border: 2px solid var(--aufg-hinweis-rand); color: var(--aufg-hinweis-etikett); }
.lek__lehr.lek__lehr--ruhig { border: 0; padding: 0; margin-top: 0; }
.lek__lehr-stufe { color: var(--aufg-gold-text); font-weight: 700; }
.lek__kann { display: flex; flex-direction: column; gap: var(--abstand-3); padding: var(--abstand-4); border-radius: 12px; border: 2px solid var(--aufg-weg-gruen); }
.lek__kann b { font-size: 24px; }
.lek__kann-knoepfe { display: flex; flex-wrap: wrap; gap: var(--abstand-3); }
.lek__unten-mitte { display: flex; gap: var(--abstand-3); }
.lek__warnung { display: flex; flex-direction: column; gap: var(--abstand-3); padding: var(--abstand-4); border-radius: 12px; border: 2px solid var(--aufg-weg-orange); background: var(--aufg-karte); }
.lek__warnung p { margin: 0; font-size: 22px; font-weight: 600; color: var(--aufg-frage-text); }
.lek__warnung-knoepfe { display: flex; gap: var(--abstand-3); flex-wrap: wrap; }
.lek__unten--drei { flex-wrap: wrap; }

/* Feedback: pro Lernziel ein Block mit Ampel, darunter die Fragen zum Aufklappen */
.fb { --farbe: var(--aufg-weg-gruen); display: flex; flex-direction: column; gap: var(--abstand-2); padding: var(--abstand-3) var(--abstand-4); border-radius: 12px; border: 2px solid var(--farbe); background: var(--aufg-zweit-flaeche); }
.fb--fast { --farbe: var(--aufg-weg-orange); }
.fb--noch { --farbe: var(--aufg-knoten-falsch-2); }
.fb__kopf { display: flex; align-items: center; gap: var(--abstand-3); flex-wrap: wrap; }
.fb__titel { flex: 1; min-width: 200px; display: flex; flex-direction: column; gap: 2px; }
.fb__name { font-size: 22px; font-weight: 700; color: var(--aufg-frage-text); }
.fb__text { font-size: 17px !important; font-weight: 600; color: var(--farbe) !important; }
.fb__zahl { flex: none; padding: 4px 14px; border-radius: 999px; background: var(--farbe); color: var(--aufg-knopf-text); font-size: 18px; font-weight: 800; }
.fb__fragen { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.fb__frage { border-radius: 10px; background: var(--aufg-chip-flaeche); }
.fb__zeile { width: 100%; display: flex; align-items: center; gap: var(--abstand-3); padding: 10px 14px; border: 0; background: transparent; color: var(--aufg-frage-text); font-family: inherit; font-size: 18px; font-weight: 600; text-align: left; cursor: pointer; }
.fb__symbol { flex: none; width: 30px; height: 30px; display: grid; place-items: center; border-radius: 50%; color: var(--aufg-knopf-text); }
.fb__frage--ok .fb__symbol { background: var(--aufg-weg-gruen); }
.fb__frage--falsch .fb__symbol { background: var(--aufg-knoten-falsch-2); color: var(--aufg-frage-text); }
.fb__frage-text { flex: 1; min-width: 0; }
.fb__pfeil { flex: none; display: grid; transition: transform 0.2s ease; color: var(--aufg-text-klein); }
.fb__pfeil--offen { transform: rotate(180deg); }
.fb__detail { display: flex; flex-direction: column; gap: var(--abstand-3); padding: 8px 14px 16px; }
.fb__detail p { margin: 0; display: flex; gap: var(--abstand-3); font-size: 18px !important; }
.fb__detail p span { flex: none; min-width: 120px; color: var(--aufg-text-klein); font-weight: 600; }
.fb__detail p b { color: var(--aufg-frage-text); }
.fb__figur { align-self: flex-start; margin: 4px 0; }
.fb__detail .fb__weg { display: block; padding: 10px 14px; border-radius: 10px; background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); font-size: 18px !important; font-weight: 500; line-height: 1.35; }

.lek__text { max-width: 640px; line-height: 1.4; }
.lek__lehr { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; margin-top: var(--abstand-4); padding: var(--abstand-3); border-radius: 12px; border: 2px dashed var(--aufg-gold-rand); }
.lek__lehr-name { font-weight: 700; color: var(--aufg-gold-text); }
.lek__platz { padding: var(--abstand-4); border-radius: 12px; border: 2px dashed var(--aufg-zweit-rand); text-align: center; }
.lek__knoepfe { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; justify-content: center; margin-top: var(--abstand-3); }
.lek__unten { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }

/* Schmale Zeile für den fertigen Check-In */
.zeile { display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; width: 100%; margin-top: var(--abstand-2); padding: 14px 20px; border-radius: var(--radius-kachel); background: var(--thema-flaeche); border: 2px solid var(--thema-rand); color: var(--farbe-text-hell); font-size: 18px; }
.zeile:hover, .zeile:focus-visible { filter: brightness(1.08); }
.zeile__symbol { color: var(--k1); }
.zeile__aktion { font-weight: 700; color: var(--k1); }
.zeile__aktion::before { content: '·'; margin-right: 12px; color: var(--thema-stufe); }
.zus { display: flex; flex-direction: column; gap: 12px; margin-top: var(--abstand-2); }
.zus__eintrag { border-radius: var(--radius-kachel); background: var(--thema-flaeche); border: 2px solid var(--thema-rand); overflow: hidden; }
.zus__kopf { background: transparent; border: 0; display: flex; align-items: center; gap: 12px; width: 100%; padding: 16px 20px; color: var(--farbe-text-hell); font-size: 20px; font-weight: 700; text-align: left; }
.zus__kopf:hover, .zus__kopf:focus-visible { filter: brightness(1.12); }
.zus__name { flex: 1; }
.zus__aktion { font-size: 16px; font-weight: 700; color: var(--k1); }
.zus__blatt { margin: 0 20px 20px; padding: 24px; border-radius: 8px; background: var(--farbe-text-hell); color: var(--farbe-kopf); min-height: 220px; display: flex; flex-direction: column; gap: 12px; }
.zus__blatt--bild { background: transparent; color: var(--farbe-text-hell); padding: 0; min-height: 0; }
.zus__blatt--bild .zus__blatt-titel { display: none; }
.zus__blatt-titel { font-size: 22px; font-weight: 700; text-align: center; }
.zus__blatt .lek__platz { border-color: currentColor; opacity: 0.6; flex: 1; display: flex; align-items: center; justify-content: center; }
/* Kacheln wie bei den Themen im Solo-Modus */
.kacheln { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); gap: 16px; margin-top: var(--abstand-2); }
.kachel {
  position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 240px; padding: 16px 12px;
  border-radius: var(--radius-kachel); overflow: hidden; color: var(--farbe-text-hell);
  background: var(--thema-flaeche); box-shadow: var(--thema-schatten); border: 2px solid var(--thema-rand);
  transition: transform 0.2s ease, filter 0.2s ease;
}
.kachel:hover, .kachel:focus-visible { transform: translateY(-3px); filter: brightness(1.08); }
.kachel--gut { --ampel: var(--ampel-gut); }
.kachel--fast { --ampel: var(--ampel-fast); }
.kachel--noch { --ampel: var(--ampel-noch); }
.kachel--gut .kachel__balken, .kachel--fast .kachel__balken, .kachel--noch .kachel__balken { height: 8px; background: var(--ampel); }
.kachel--gut .kachel__symbol, .kachel--fast .kachel__symbol, .kachel--noch .kachel__symbol { color: var(--farbe-text-hell); }
.kachel--gut .kachel__status, .kachel--fast .kachel__status, .kachel--noch .kachel__status { color: var(--ampel); font-size: 15px; text-align: center; }
.kachel--gesperrt { filter: grayscale(1); opacity: 0.5; cursor: not-allowed; }
.kachel--gesperrt:hover { transform: none; filter: grayscale(1); }
.kachel--gesperrt .kachel__status { color: var(--thema-stufe); font-size: 15px; }
.kachel__balken { position: absolute; left: 0; right: 0; top: 0; height: 4px; background: var(--k1); }
.kachel__name { display: flex; align-items: flex-end; justify-content: center; min-height: 3.45em; font-size: 26px; font-weight: 700; line-height: 1.15; text-align: center; overflow-wrap: break-word; }
.kachel__art { font-size: 16px; font-weight: 500; color: var(--thema-stufe); }
.kachel__symbol { color: var(--k1); margin: 10px 0 8px; }
.kachel__status { display: inline-flex; align-items: center; gap: 6px; font-size: 17px; font-weight: 700; color: var(--k1); }

.lek__weiter { display: inline-flex; align-items: center; justify-content: center; min-width: 260px; height: 66px; padding: 0 24px; border-radius: 12px; border: 0; background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font-size: 22px; font-weight: 700; }
.lek__weiter:hover { filter: brightness(1.04); }
.lek__zweit { display: inline-flex; align-items: center; justify-content: center; min-width: 200px; height: 66px; padding: 0 24px; border-radius: 12px; border: 2px solid var(--aufg-zweit-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-chip-text); font-size: 20px; font-weight: 700; }
.lek__zweit:hover { filter: brightness(1.15); }
.lek__zweit--breit { min-width: 300px; }
@media (max-width: 760px) {
  .lek__titel { font-size: 26px; }
  .lek__seite { padding: 18px; min-height: 360px; }
  .lek__seite h2 { font-size: 28px; }
  .lek__weiter, .lek__zweit { width: 100%; min-width: 0; }
}

/* Üben: Rückmeldeleiste und Erklärungsfenster wie im Solo-Modus */
.lek__rueckleiste { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; box-sizing: border-box; padding: 14px 16px 14px 20px; border-radius: 12px; }
.lek__rueckleiste--richtig { background: var(--aufg-richtig-hinter); border: 2px solid var(--aufg-richtig-rand); }
.lek__rueckleiste--falsch { background: var(--aufg-falsch-hinter); border: 2px solid var(--aufg-falsch-rand); }
.lek__rueckleiste-kreis { flex: none; width: 56px; height: 56px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--aufg-frage-text); }
.lek__rueckleiste--richtig .lek__rueckleiste-kreis { background: linear-gradient(180deg, var(--aufg-richtig-1), var(--aufg-richtig-2)); box-shadow: 0 4px 0 var(--aufg-richtig-kante); }
.lek__rueckleiste--falsch .lek__rueckleiste-kreis { background: linear-gradient(180deg, var(--aufg-falsch-1), var(--aufg-falsch-2)); box-shadow: 0 4px 0 var(--aufg-falsch-kante); }
.lek__rueckleiste-titel { flex: none; font-size: 34px; font-weight: 700; line-height: 1; white-space: nowrap; }
.lek__rueckleiste--richtig .lek__rueckleiste-titel { color: var(--aufg-richtig); }
.lek__rueckleiste--falsch .lek__rueckleiste-titel { color: var(--aufg-falsch); }
.lek__rueckleiste-text { flex: 1; min-width: 220px; font-size: 22px; font-weight: 600; line-height: 1.3; color: var(--aufg-leiste-text); text-wrap: pretty; }
.lek__rueckleiste-rechts { flex: none; display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.lek__erkl-knopf { display: inline-flex; align-items: center; gap: 10px; height: 66px; padding: 0 24px; border-radius: 12px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-gold-hinter); color: var(--aufg-gold-text); font: inherit; font-size: 22px; font-weight: 700; white-space: nowrap; cursor: pointer; }
.lek__schleier { position: fixed; inset: 0; z-index: 100; display: flex; align-items: safe center; justify-content: center; padding: 24px; overflow-y: auto; background: var(--aufg-schleier); }
.lek__erklaerung { width: min(900px, 100%); box-sizing: border-box; padding: 18px 26px; border-radius: 12px; background: var(--aufg-karte); border: 2px solid var(--aufg-gold-rand); box-shadow: var(--aufg-buehne-schatten); display: flex; flex-direction: column; align-items: flex-start; gap: 10px; }
@media (max-width: 700px) { .lek__rueckleiste-rechts, .lek__rueckleiste-rechts > button { width: 100%; } .lek__rueckleiste-titel { font-size: 28px; } .lek__schleier { padding: 8px; } .lek__erklaerung { padding: 12px; } }
</style>

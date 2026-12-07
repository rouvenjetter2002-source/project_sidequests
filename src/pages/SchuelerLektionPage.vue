<script setup lang="ts">
/* Eine Lektion (Modus «Lernen») in einem Niveau. Das Niveau wird in der Übersicht gewählt.
   Die Seiten stehen nicht fest: Check-In, Grundlagen, Üben und Lernkontrolle wählt die Webseite nach dem, was das Kind kann (lektionLauf.ts).
   Nach jeder Seite wird der Stand gespeichert, so geht es nach dem Neuanmelden dort weiter.
   Die Aufgaben selbst fehlen noch: eine Platzhalter-Fläche lässt das Ergebnis einer Seite einstellen, damit man die Anpassung ausprobieren kann. */
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, LERNZIELE, NIVEAUS, type Lektion, type LektionLauf, type LektionSeite, type Niveau, type SchuelerFach } from '../api'
import { erledige, neuerLauf, type SeitenErgebnis } from '../api/lektionLauf'
import { testSchuelerId } from '../composables/testSchueler'
import ZurueckKnopf from '../components/schueler/ZurueckKnopf.vue'

const route = useRoute()
const router = useRouter()
const lektion = ref<Lektion | null>(null)
const fach = ref<SchuelerFach | null>(null)
const lauf = ref<LektionLauf | null>(null)
const geladen = ref(false)
const lektionId = computed(() => String(route.params.lektionId))
const niveau = computed<Niveau | null>(() => {
  const n = String(route.params.niveau ?? '')
  return NIVEAUS.some((x) => x.id === n) ? (n as Niveau) : null
})

/** Zurück geht immer zur Lektionen-Übersicht des Themas */
const zielThema = computed(() => (lektion.value ? `/schueler/lektionen/${lektion.value.fachId}/${lektion.value.themaId}` : '/schueler/kurse'))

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
      const gespeichert = (await api.getLektionLaeufe(kind)).find((x) => x.lektionId === id && x.niveau === n)
      lauf.value = gespeichert ?? neuerLauf(kind, lektion.value, n)
    }
    geladen.value = true
  },
  { immediate: true },
)

const lernzielName = (id: string) => LERNZIELE.find((z) => z.id === id)?.name ?? id
const niveauName = computed(() => NIVEAUS.find((x) => x.id === niveau.value)?.name ?? '')
/** Alle Seiten in der Reihenfolge: schon gemacht, jetzt, noch offen (die späteren können sich noch ändern) */
const alle = computed<LektionSeite[]>(() => (lauf.value ? [...(lauf.value.verlauf ?? []), ...lauf.value.offen] : []))
const jetzt = computed(() => lauf.value?.verlauf?.length ?? 0)
/** Welche Seite gerade angezeigt wird (das Kind kann hin- und herblättern) */
const ansicht = ref(0)
watch(jetzt, (j) => (ansicht.value = j), { immediate: true })
const seite = computed<LektionSeite | null>(() => alle.value[ansicht.value] ?? null)
const istJetzt = computed(() => ansicht.value === jetzt.value)
const kurz = (s: LektionSeite) => beschreibe(s).art
/** Zweite Zeile der Kachel: das Lernziel (beim Check-In und bei der Lernkontrolle gibt es keins) */
const unterzeile = (s: LektionSeite) => (s.art === 'erklaerung' || s.art === 'uebung' ? lernzielName(s.lernzielId) : '')
/* Die Kachel der angezeigten Seite bleibt sichtbar, auch wenn viele Seiten da sind */
const kacheln = ref<HTMLElement | null>(null)
watch(ansicht, async () => {
  await nextTick()
  kacheln.value?.querySelector('[aria-current="step"]')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
})

/** Titel und kurzer Text einer Seite */
function beschreibe(s: LektionSeite): { art: string; titel: string; text: string } {
  switch (s.art) {
    case 'test':
      return { art: 'Check-In', titel: 'Was kannst du schon?', text: 'Du darfst ihn überspringen.' }
    case 'erklaerung':
      return { art: 'Grundlagen', titel: lernzielName(s.lernzielId), text: s.variante === 'kurz' ? 'Das kannst du schon. Kurz zur Erinnerung.' : s.variante === 'einfach' ? 'Noch einmal ganz einfach.' : '' }
    case 'uebung':
      return { art: 'Üben', titel: lernzielName(s.lernzielId), text: `${s.anzahl} Aufgaben${s.schwierigkeit === 'schwerer' ? ' · etwas schwerer' : s.schwierigkeit === 'leichter' ? ' · etwas leichter' : ''}` }
    default:
      return { art: 'Lernkontrolle', titel: 'Kannst du alles?', text: s.runde > 1 ? 'Noch einmal, ohne Hinweise.' : 'Ohne Hinweise.' }
  }
}
const aktuell = computed(() => (seite.value ? beschreibe(seite.value) : null))

/* Platzhalter für das Ergebnis der Seite (später kommt es aus den echten Aufgaben) */
const wahl = ref<Record<string, boolean>>({})
const mitFehlern = ref(false)
watch(seite, () => {
  wahl.value = {}
  mitFehlern.value = false
})
const zielListe = computed(() => (seite.value && (seite.value.art === 'test' || seite.value.art === 'kontrolle') ? seite.value.lernziele : []))
/** Ohne Eintrag gilt: sicher beziehungsweise richtig */
const gut = (id: string) => wahl.value[id] !== false

async function weiter() {
  const s = seite.value
  if (!lauf.value || !s) return
  /* Eine Seite, die schon gemacht ist oder noch kommt, wird nur angesehen */
  if (!istJetzt.value) {
    ansicht.value++
    return
  }
  const richtig = Object.fromEntries(zielListe.value.map((id) => [id, gut(id)]))
  const ergebnis: SeitenErgebnis =
    s.art === 'test' ? { art: 'test', sicher: richtig } : s.art === 'kontrolle' ? { art: 'kontrolle', richtig } : s.art === 'uebung' ? { art: 'uebung', fehler: mitFehlern.value ? Math.max(1, Math.ceil(s.anzahl / 2)) : 0 } : { art: 'erklaerung' }
  lauf.value = erledige(lauf.value, ergebnis)
  await api.speichereLektionLauf(lauf.value)
}
async function vonVorn() {
  if (!lektion.value || !niveau.value) return
  lauf.value = neuerLauf(testSchuelerId.value, lektion.value, niveau.value)
  await api.speichereLektionLauf(lauf.value)
}
</script>

<template>
  <div v-if="lektion && lauf" class="lek" :class="fach ? `farbe-${fach.farbe}` : ''">
    <div class="lek__titelzeile">
      <div>
        <div class="lek__fach">{{ fach?.name }} · {{ lektion.klasse }} · {{ niveauName }}</div>
        <h1 class="lek__titel">{{ lektion.name }}</h1>
      </div>
      <button type="button" class="lek__beenden" @click="router.push(zielThema)">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
        Beenden
      </button>
    </div>

    <div class="lek__nummer">
      <template v-if="!lauf.erledigt">Seite <b>{{ ansicht + 1 }}</b> von {{ alle.length }}<i>·</i></template><b>{{ lauf.prozent }} %</b> gelöst
    </div>

    <!-- Alle Seiten auf einen Blick: anklicken zum Hin- und Herwechseln -->
    <nav ref="kacheln" class="lek__uebersicht" aria-label="Seiten der Lektion">
      <button
        v-for="(s, i) in alle"
        :key="i"
        type="button"
        class="lek__kachel"
        :class="{ 'lek__kachel--da': i < jetzt || lauf.erledigt, 'lek__kachel--jetzt': i === jetzt && !lauf.erledigt, 'lek__kachel--ansicht': i === ansicht && !lauf.erledigt }"
        :aria-current="i === ansicht ? 'step' : undefined"
        @click="ansicht = i"
      >
        <span class="lek__kachel-art">
          {{ kurz(s) }}
          <svg v-if="i < jetzt || lauf.erledigt" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="gemacht"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        </span>
        <span v-if="unterzeile(s)" class="lek__kachel-ziel">{{ unterzeile(s) }}</span>
      </button>
    </nav>

    <!-- Geschafft -->
    <section v-if="lauf.erledigt" class="lek__seite lek__seite--mitte">
      <svg class="lek__haken" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      <h2>Geschafft!</h2>
      <p>Du kannst alles in dieser Lektion.</p>
      <div class="lek__knoepfe">
        <button type="button" class="lek__weiter" @click="router.push(zielThema)">Fertig</button>
        <button type="button" class="lek__zweit" @click="vonVorn">Nochmal von vorn</button>
      </div>
    </section>

    <!-- Die angezeigte Seite -->
    <section v-else-if="seite && aktuell" :key="`${lauf.gemacht}-${ansicht}`" class="lek__seite">
      <div class="lek__art">{{ aktuell.art }}</div>
      <h2>{{ aktuell.titel }}</h2>
      <p v-if="aktuell.text">{{ aktuell.text }}</p>
      <p v-if="!istJetzt" class="lek__hinweis">{{ ansicht < jetzt ? 'Diese Seite hast du schon gemacht.' : 'Diese Seite kommt später.' }}</p>

      <div v-else-if="seite.art !== 'erklaerung'" class="lek__platz">
        <div class="lek__platz-titel">Platzhalter: So lief es</div>
        <template v-if="zielListe.length">
          <button v-for="id in zielListe" :key="id" type="button" class="lek__wahl" :class="{ 'lek__wahl--nein': !gut(id) }" @click="wahl[id] = !gut(id)">
            <span>{{ lernzielName(id) }}</span>
            <b>{{ seite.art === 'test' ? (gut(id) ? 'Sicher' : 'Noch nicht sicher') : gut(id) ? 'Richtig' : 'Fehler' }}</b>
          </button>
        </template>
        <button v-else type="button" class="lek__wahl" :class="{ 'lek__wahl--nein': mitFehlern }" @click="mitFehlern = !mitFehlern">
          <span>Aufgaben</span>
          <b>{{ mitFehlern ? 'Mit Fehlern' : 'Alle richtig' }}</b>
        </button>
      </div>

      <footer class="lek__fuss">
        <button v-if="ansicht > 0" type="button" class="lek__zweit" @click="ansicht--">Zurück</button>
        <button type="button" class="lek__weiter" @click="weiter">{{ istJetzt && seite.art === 'test' ? 'Starten' : 'Weiter' }}</button>
      </footer>
    </section>
  </div>

  <div v-else-if="geladen" class="lek">
    <h1>Lektion nicht gefunden</h1>
    <ZurueckKnopf ziel="/schueler/kurse" name="Alle Kurse" />
  </div>
</template>

<style scoped>
.lek { display: flex; flex-direction: column; gap: 16px; color: var(--aufg-frage-text); }
button { font-family: inherit; cursor: pointer; }
.lek__titelzeile { display: flex; align-items: center; justify-content: space-between; gap: var(--abstand-3); }
.lek__fach { font-size: 15px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--aufg-fach); }
.lek__titel { margin: 2px 0 0; font-size: 34px; font-weight: 700; letter-spacing: -0.01em; color: var(--aufg-frage-text); }
.lek__beenden { display: inline-flex; align-items: center; gap: 8px; height: 46px; padding: 0 22px; border-radius: 10px; border: 1px solid var(--aufg-beenden-rand); background: var(--aufg-beenden-flaeche); color: var(--aufg-beenden-text); font-size: 18px; font-weight: 600; }
.lek__beenden:hover { background: var(--aufg-zweit-flaeche); }

.lek__nummer { font-size: 15px; font-weight: 600; color: var(--aufg-text-klein); padding: 0 2px; }
.lek__nummer i { font-style: normal; margin: 0 8px; opacity: 0.6; }
.lek__nummer b { color: var(--aufg-frage-text); font-weight: 700; }

.lek__uebersicht { display: flex; gap: var(--abstand-2); overflow-x: auto; padding: 2px 2px 8px; scroll-snap-type: x proximity; scrollbar-width: thin; }
.lek__kachel {
  position: relative; flex: none; width: 240px; min-height: 62px; display: flex; flex-direction: column; justify-content: center; gap: 2px; padding: var(--abstand-2) var(--abstand-3);
  border-radius: 12px; border: 2px solid transparent; background: var(--aufg-karte); box-shadow: var(--aufg-buehne-schatten);
  color: var(--aufg-text-klein); text-align: left; scroll-snap-align: center; opacity: 0.65; transition: transform 0.15s ease, opacity 0.15s ease, border-color 0.15s ease;
}
.lek__kachel:hover { opacity: 1; transform: translateY(-2px); }
.lek__kachel--da { opacity: 0.9; }
.lek__kachel--jetzt { opacity: 1; }
.lek__kachel--ansicht { opacity: 1; border-color: var(--aufg-chip-rand); color: var(--aufg-frage-text); }
.lek__kachel-art { display: flex; justify-content: space-between; align-items: center; gap: var(--abstand-2); font-size: var(--text-normal); font-weight: 700; color: inherit; }
.lek__kachel-art svg { flex: none; color: var(--aufg-richtig-2); }
.lek__kachel-ziel { font-size: var(--text-klein); font-weight: 500; line-height: 1.2; color: var(--aufg-text-klein); display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

.lek__seite {
  position: relative; flex: 1 0 auto; display: flex; flex-direction: column; gap: 14px; box-sizing: border-box; min-height: 420px; padding: 22px 28px 20px;
  border-radius: 12px; background: var(--aufg-karte); box-shadow: var(--aufg-buehne-schatten);
}
.lek__seite--mitte { align-items: center; justify-content: center; text-align: center; }
.lek__art { font-size: 15px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--aufg-fach); }
.lek__seite h2 { margin: 0; font-size: max(26px, var(--text-aufg-frage)); font-weight: 700; line-height: 1.2; text-wrap: pretty; color: var(--aufg-frage-text); }
.lek__seite p { margin: 0; font-size: 22px; font-weight: 500; color: var(--aufg-text-klein); }
.lek__hinweis { font-size: 18px; }
.lek__haken { padding: 12px; border-radius: 50%; background: var(--aufg-richtig-hinter); color: var(--aufg-richtig-2); }
.lek__platz { width: min(100%, 520px); display: flex; flex-direction: column; gap: var(--abstand-2); padding: var(--abstand-3); border-radius: 12px; background: rgba(0, 0, 0, 0.22); }
.lek__platz-titel { font-size: var(--text-klein); font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--aufg-text-klein); }
.lek__wahl { display: flex; justify-content: space-between; align-items: center; gap: var(--abstand-3); padding: var(--abstand-2) var(--abstand-3); border: 0; border-radius: 8px; background: rgba(255, 255, 255, 0.07); color: var(--aufg-frage-text); font-size: var(--text-normal); text-align: left; }
.lek__wahl b { flex: none; padding: 2px 10px; border-radius: 999px; background: var(--aufg-richtig-hinter); color: var(--aufg-richtig-2); font-size: var(--text-klein); }
.lek__wahl--nein b { background: var(--aufg-falsch-hinter); color: var(--aufg-falsch); }

.lek__fuss { margin-top: auto; padding-top: 14px; display: flex; justify-content: flex-end; align-items: center; gap: 16px; flex-wrap: wrap; }
.lek__knoepfe { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; justify-content: center; margin-top: var(--abstand-3); }
.lek__weiter { display: inline-flex; align-items: center; justify-content: center; width: 260px; height: 66px; border-radius: 12px; border: 0; background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font-size: 23px; font-weight: 700; }
.lek__weiter:hover { filter: brightness(1.04); }
.lek__zweit { display: inline-flex; align-items: center; justify-content: center; width: 200px; height: 66px; border-radius: 12px; border: 2px solid var(--aufg-zweit-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-chip-text); font-size: 22px; font-weight: 700; }
.lek__zweit:hover { filter: brightness(1.15); }
@media (max-width: 760px) {
  .lek__titel { font-size: 26px; }
  .lek__kachel { width: 170px; }
  .lek__seite { padding: 16px; min-height: 360px; }
  .lek__seite h2 { font-size: 28px; }
  .lek__weiter, .lek__zweit { width: 100%; }
}
</style>

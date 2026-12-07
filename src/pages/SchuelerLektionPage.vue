<script setup lang="ts">
/* Eine Lektion (Modus «Lernen»). Zuerst wählt das Kind sein Niveau (leicht, mittel, schwer), dann folgt der geführte Weg aus Seiten.
   Oben der Fortschrittsbalken, unten Zurück und Weiter.
   Der Rahmen steht; Erklärung, Übung, Test und Kontrolle zeigen noch nur, was kommt. */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, LERNZIELE, NIVEAUS, type Lektion, type LektionFortschritt, type LektionSeite, type Niveau, type SchuelerFach } from '../api'
import { testSchuelerId } from '../composables/testSchueler'
import { symbolBilder } from '../assets/design'
import LernenKopf from '../components/schueler/LernenKopf.vue'

const route = useRoute()
const router = useRouter()
const lektion = ref<Lektion | null>(null)
const fach = ref<SchuelerFach | null>(null)
const geladen = ref(false)
const nr = ref(0)
const stand = ref<LektionFortschritt[]>([])
const lektionId = computed(() => String(route.params.lektionId))
const niveau = computed<Niveau | null>(() => {
  const n = String(route.params.niveau ?? '')
  return NIVEAUS.some((x) => x.id === n) ? (n as Niveau) : null
})

watch(
  lektionId,
  async (id) => {
    geladen.value = false
    lektion.value = await api.getLektion(id)
    fach.value = lektion.value ? await api.getSchuelerFach(testSchuelerId.value, lektion.value.fachId) : null
    stand.value = await api.getLektionFortschritt(testSchuelerId.value)
    geladen.value = true
    startSeite()
  },
  { immediate: true },
)
/** Erledigte Seiten dieses Niveaus; wer schon alles gemacht hat, beginnt wieder vorne */
const erledigt = (n: Niveau | null) => (n ? stand.value.find((x) => x.lektionId === lektionId.value && x.niveau === n)?.erledigt ?? 0 : 0)
function startSeite() {
  const total = seiten.value.length
  const e = erledigt(niveau.value)
  nr.value = total > 0 && e < total ? e : 0
}
const prozentVon = (n: Niveau) => {
  const gesamt = lektion.value?.niveaus[n].seiten.length ?? 0
  return gesamt ? Math.min(100, Math.round((erledigt(n) / gesamt) * 100)) : 0
}
watch(niveau, async () => {
  stand.value = await api.getLektionFortschritt(testSchuelerId.value)
  startSeite()
})

/** Farbe der Niveau-Kacheln: leicht grün, mittel blau, schwer orange */
const NIVEAU_FARBE: Record<Niveau, string> = { leicht: 'farbe-mathe', mittel: 'farbe-deutsch', schwer: 'farbe-franzoesisch' }
const lernzielName = (id: string) => LERNZIELE.find((z) => z.id === id)?.name ?? id
const niveauName = computed(() => NIVEAUS.find((x) => x.id === niveau.value)?.name ?? '')
const seiten = computed(() => (lektion.value && niveau.value ? lektion.value.niveaus[niveau.value].seiten : []))
const seite = computed(() => seiten.value[nr.value] ?? null)
const letzte = computed(() => nr.value === seiten.value.length - 1)

/** Titel und kurzer Text einer Seite */
function beschreibe(s: LektionSeite): { art: string; titel: string; text: string } {
  switch (s.art) {
    case 'test':
      return { art: 'Einstufungstest', titel: 'Was kannst du schon?', text: 'Du darfst ihn überspringen.' }
    case 'erklaerung':
      return { art: 'Erklärung', titel: lernzielName(s.lernzielId), text: '' }
    case 'uebung':
      return { art: 'Üben', titel: lernzielName(s.lernzielId), text: `${s.anzahl} Aufgaben` }
    case 'spiel':
      return { art: 'Mini-Spiel', titel: lernzielName(s.lernzielId), text: '' }
    default:
      return { art: 'Lernkontrolle', titel: 'Kannst du alles?', text: 'Ein Stern heisst: alles erreicht.' }
  }
}
const aktuell = computed(() => (seite.value ? beschreibe(seite.value) : null))

const zurThema = () => (lektion.value ? router.push(`/schueler/lektionen/${lektion.value.fachId}/${lektion.value.themaId}`) : router.push('/schueler/kurse'))
const waehle = (n: Niveau) => router.push(`/schueler/lektion/${lektionId.value}/${n}`)
const andersWaehlen = () => router.push(`/schueler/lektion/${lektionId.value}`)
async function weiter() {
  if (!niveau.value) return
  /* Diese Seite ist erledigt. Der Fortschritt wird gespeichert, bevor es weitergeht. */
  await api.setzeLektionFortschritt(testSchuelerId.value, lektionId.value, niveau.value, nr.value + 1)
  stand.value = await api.getLektionFortschritt(testSchuelerId.value)
  if (letzte.value) zurThema()
  else nr.value++
}
function zurueck() {
  if (nr.value > 0) nr.value--
}
</script>

<template>
  <!-- Niveau wählen -->
  <div v-if="lektion && !niveau" class="lek" :class="fach ? `farbe-${fach.farbe}` : ''">
    <LernenKopf :klein="`${lektion.klasse} · Lektion`" :titel="lektion.name">
      <button type="button" class="lek__ende" @click="zurThema">Zurück</button>
    </LernenKopf>
    <h2 class="lek__frage">Welches Niveau möchtest du machen?</h2>
    <div class="lek__wahl">
      <button v-for="n in NIVEAUS" :key="n.id" type="button" class="lek__niveau" :class="NIVEAU_FARBE[n.id]" @click="waehle(n.id)">
        <span class="lek__sterne" role="img" :aria-label="`${prozentVon(n.id) >= 100 ? n.sterne : 0} von ${n.sterne} Sternen`">
          <img v-for="i in n.sterne" :key="i" :src="symbolBilder.stern" alt="" :class="{ aus: prozentVon(n.id) < 100 }" />
        </span>
        <span class="lek__niveau-name">{{ n.name }}</span>
        <span class="lek__niveau-ziele">{{ lektion.niveaus[n.id].lernziele.length }} {{ lektion.niveaus[n.id].lernziele.length === 1 ? 'Lernziel' : 'Lernziele' }}</span>
        <span class="lek__stand">
          <span class="lek__bahn" role="progressbar" :aria-valuenow="prozentVon(n.id)" aria-valuemin="0" aria-valuemax="100" :aria-label="`${prozentVon(n.id)} Prozent bearbeitet`"><span class="lek__fuell" :style="{ width: `${prozentVon(n.id)}%` }" /></span>
          <span class="lek__prozent">{{ prozentVon(n.id) }} %</span>
        </span>
      </button>
    </div>
  </div>

  <!-- Die Lektion -->
  <div v-else-if="lektion && niveau && seite && aktuell" class="lek" :class="fach ? `farbe-${fach.farbe}` : ''">
    <LernenKopf :klein="`${lektion.klasse} · Lektion · ${niveauName}`" :titel="lektion.name">
      <button type="button" class="lek__ende" @click="andersWaehlen">Niveau wechseln</button>
      <button type="button" class="lek__ende" @click="zurThema">Beenden</button>
    </LernenKopf>

    <div class="lek__balken" role="progressbar" :aria-valuenow="nr + 1" :aria-valuemin="1" :aria-valuemax="seiten.length" :aria-label="`Seite ${nr + 1} von ${seiten.length}`">
      <span v-for="(_, i) in seiten" :key="i" class="lek__teil" :class="{ 'lek__teil--da': i < nr, 'lek__teil--jetzt': i === nr }" />
    </div>

    <section :key="nr" class="lek__seite">
      <div class="lek__art">{{ aktuell.art }}</div>
      <h2>{{ aktuell.titel }}</h2>
      <p v-if="aktuell.text">{{ aktuell.text }}</p>
    </section>

    <footer class="lek__fuss">
      <button v-if="nr > 0" type="button" class="lek__zurueck" @click="zurueck">Zurück</button>
      <button type="button" class="lek__weiter" @click="weiter">{{ letzte ? 'Fertig' : seite.art === 'test' ? 'Starten' : 'Weiter' }}</button>
    </footer>
  </div>

  <div v-else-if="geladen" class="lek">
    <h1>Lektion nicht gefunden</h1>
    <button type="button" class="lek__zurueck" @click="router.push('/schueler/kurse')">Alle Kurse</button>
  </div>
</template>

<style scoped>
.lek { display: flex; flex-direction: column; gap: var(--abstand-5); color: var(--farbe-text-hell); }
button { font-family: inherit; cursor: pointer; }
.lek__ende { padding: var(--abstand-2) var(--abstand-4); border-radius: var(--radius); border: 2px solid rgba(255, 255, 255, 0.55); background: rgba(0, 0, 0, 0.12); color: var(--farbe-text-hell); font-weight: 700; font-size: var(--text-normal); }
.lek__ende:hover { background: rgba(0, 0, 0, 0.25); }
.lek__frage { margin: 0; font-size: var(--text-seite); }
.lek__wahl { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: var(--abstand-5); }
.lek__niveau {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--abstand-2);
  min-height: 240px; padding: var(--abstand-5); border: 0; border-radius: var(--radius-kachel); color: var(--farbe-text-hell);
  background: var(--kachel-glanz), linear-gradient(160deg, var(--k1) 0%, var(--k2) 45%, var(--k3) 100%);
  box-shadow: 0 0 26px 0 color-mix(in srgb, var(--kg) 30%, transparent), 0 0 60px -10px color-mix(in srgb, var(--kg) 24%, transparent), var(--kachel-schatten-aussen);
  transition: transform 0.22s ease, filter 0.22s ease;
}
.lek__niveau:hover, .lek__niveau:focus-visible { transform: translateY(-3px); filter: brightness(1.05); }
.lek__sterne { display: flex; gap: 4px; height: 56px; }
.lek__sterne img { height: 56px; width: auto; display: block; filter: var(--stat-schatten); }
.lek__sterne .aus { opacity: var(--stern-aus-deckkraft); filter: grayscale(1); }
.lek__niveau-name { font-size: 56px; font-weight: 700; line-height: 1.05; text-shadow: var(--kachel-text-schatten); }
.lek__niveau-ziele { font-size: var(--text-gross); font-weight: 700; color: var(--fach-kopf-text-leise); }
.lek__stand { align-self: stretch; display: flex; align-items: center; gap: var(--abstand-2); margin-top: var(--abstand-2); }
.lek__bahn { flex: 1; height: 12px; border-radius: 999px; background: rgba(0, 0, 0, 0.28); overflow: hidden; }
.lek__fuell { display: block; height: 100%; border-radius: 999px; background: var(--farbe-text-hell); }
.lek__prozent { min-width: 3.2em; text-align: right; font-size: var(--text-gross); font-weight: 700; text-shadow: var(--kachel-text-schatten); }
.lek__balken { display: flex; gap: var(--abstand-1); }
.lek__teil { flex: 1; height: 12px; border-radius: 999px; background: var(--thema-flaeche); border: 1px solid var(--thema-rand); }
.lek__teil--da { background: var(--k1); border-color: var(--k1); }
.lek__teil--jetzt { background: var(--aufg-gold-1); border-color: var(--aufg-gold-1); }
.lek__seite {
  display: flex; flex-direction: column; gap: var(--abstand-3); justify-content: center; align-items: center; text-align: center;
  min-height: 300px; padding: var(--abstand-5); border-radius: var(--radius-kachel);
  background: var(--kachel-glanz), linear-gradient(160deg, var(--k1) 0%, var(--k2) 45%, var(--k3) 100%);
  box-shadow: 0 0 26px 0 color-mix(in srgb, var(--kg) 30%, transparent), var(--kachel-schatten-aussen);
}
.lek__art { font-size: var(--text-gross); font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--fach-kopf-text-leise); }
.lek__seite h2 { margin: 0; font-size: 44px; line-height: 1.1; text-shadow: var(--kachel-text-schatten); max-width: 24ch; }
.lek__seite p { margin: 0; font-size: var(--text-seite); font-weight: 600; color: var(--fach-kopf-text-leise); }
.lek__fuss { display: flex; justify-content: space-between; gap: var(--abstand-3); }
.lek__zurueck { padding: var(--abstand-3) var(--abstand-4); border-radius: var(--radius); border: 0; background: transparent; color: var(--farbe-text-leise); font-weight: 600; font-size: var(--text-gross); }
.lek__weiter { margin-left: auto; min-width: 180px; padding: var(--abstand-3) var(--abstand-5); border-radius: var(--radius); border: 0; font-weight: 800; font-size: var(--text-seite); color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); }
.lek__weiter:active { transform: translateY(2px); box-shadow: 0 2px 0 var(--aufg-gold-kante); }
@media (prefers-reduced-motion: reduce) { .lek__niveau { transition: none; } }
</style>

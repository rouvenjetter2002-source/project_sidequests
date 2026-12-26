<script setup lang="ts">
/* Einstieg am Beamer: die Theorie eines Schritts gross für die ganze Klasse. Die Lehrperson steuert; bei einer Frage überlegt zuerst die Klasse,
   dann deckt die Lehrperson auf. Es wird nichts gespeichert und nichts von Kindern gezeigt. Die Bühne hat feste Masse und wird als Ganzes vergrössert. */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { LEKTIONEN } from '../api'
import { lektionSchritte } from '../api/lektionSchritte'
import TermText from '../components/schueler/TermText.vue'
import TheorieBildAnsicht from '../components/schueler/TheorieBildAnsicht.vue'

const BREITE = 960, HOEHE = 540
const route = useRoute()
const router = useRouter()
const lektionId = computed(() => String(route.params.lektionId))
const niveau = computed(() => (['leicht', 'mittel', 'schwer'] as const).find((n) => n === route.params.niveau) ?? 'mittel')
const schrittNr = computed(() => Number(route.params.schritt) || 1)
const samen = ref(1)
const lektion = computed(() => LEKTIONEN.find((l) => l.id === lektionId.value))
const schritt = computed(() => lektionSchritte(lektionId.value, niveau.value, 'beamer', samen.value, undefined, undefined, {})[schrittNr.value - 1])
const theorie = computed(() => schritt.value?.stationen.find((s) => s.theorie)?.theorie)
const saetze = computed(() => theorie.value?.schritte ?? [])

const nr = ref(0)
const offenGelegt = ref(false)
const tippDa = ref(false)
const amSchluss = computed(() => nr.value >= saetze.value.length)
const jetzt = computed(() => saetze.value[Math.min(nr.value, saetze.value.length - 1)])
const frageOffen = computed(() => !amSchluss.value && !!jetzt.value?.frage && !offenGelegt.value)
const bildVon = (i: number, l: boolean) => (l && saetze.value[i].geloest?.bild) || saetze.value[i].bild
const bild = computed(() => bildVon(Math.min(nr.value, saetze.value.length - 1), offenGelegt.value))
const vorher = computed(() => (nr.value > 0 ? bildVon(nr.value - 1, true) : null))
const tafel = computed(() => (offenGelegt.value && jetzt.value.geloest?.tafel) || jetzt.value.tafel || [])

function gehe(i: number, gelegt = false) { nr.value = i; offenGelegt.value = gelegt; tippDa.value = false }
function weiter() {
  if (frageOffen.value) { offenGelegt.value = true; tippDa.value = false } else if (!amSchluss.value) gehe(nr.value + 1)
}
function zurueck() {
  if (!amSchluss.value && jetzt.value?.frage && offenGelegt.value) offenGelegt.value = false
  else if (nr.value > 0) gehe(nr.value - 1, !!saetze.value[nr.value - 1].frage)
}
function andereZahlen() { samen.value += 1; gehe(0) }
function schliessen() { if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined); if (window.history.state?.back) router.back(); else router.push('/lehrperson') }

/** «Figur 3» bleibt auf einer Zeile */
const text = computed(() => jetzt.value.text.replace(/(Figur|n =) (\d)/g, '$1\u00a0$2'))
const alleBilder = computed(() => saetze.value.flatMap((s) => (s.geloest?.bild ? [s.bild, s.geloest.bild] : [s.bild])))
/** Alle Bilder werden unsichtbar gemessen: Das höchste bestimmt den Massstab, darum springt die Zeichnung nie */
const messung = ref<HTMLElement | null>(null)
const rahmen = ref<HTMLElement | null>(null)
const massstab = ref(1)
async function einpassen() {
  massstab.value = 1
  await nextTick()
  await new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)))
  const hoch = Math.max(1, ...[...(messung.value?.children ?? [])].map((e) => (e as HTMLElement).offsetHeight))
  massstab.value = Math.min(1.08, ((rahmen.value?.clientHeight ?? 260) - 24) / hoch)
}
watch([theorie], einpassen, { immediate: true, flush: 'post' })

/** Heller oder dunkler Hintergrund: Es kommt auf das Zimmer und den Beamer an, darum merkt es sich dieses Gerät */
const MERKE = 'sidequests-beamer-hell'
const hell = ref(localStorage.getItem(MERKE) === '1')
function farbeWechseln() { hell.value = !hell.value; localStorage.setItem(MERKE, hell.value ? '1' : '0') }

const zoom = ref(1)
const messen = () => { zoom.value = Math.min(window.innerWidth / BREITE, window.innerHeight / HOEHE) }
function taste(e: KeyboardEvent) {
  if (e.key === 'Escape') return schliessen()
  const vor = ['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)
  if (!vor && !['ArrowLeft', 'PageUp'].includes(e.key)) return
  /* Ein angewählter Knopf reagiert selbst auf Leertaste und Enter */
  if ((e.key === ' ' || e.key === 'Enter') && (e.target as HTMLElement).closest('button')) return
  e.preventDefault()
  if (vor) weiter(); else zurueck()
}
onMounted(() => { messen(); window.addEventListener('resize', messen); window.addEventListener('keydown', taste) })
onBeforeUnmount(() => { window.removeEventListener('resize', messen); window.removeEventListener('keydown', taste) })
</script>

<template>
  <main class="bm" data-thema="schueler" :data-beamer="hell ? 'hell' : undefined">
    <div v-if="theorie" class="bm__buehne" :style="{ zoom }">
      <header class="bm__kopf"><span>{{ lektion?.name }}</span><b>Schritt {{ schrittNr }}: {{ schritt.titel }}</b></header>

      <section v-if="amSchluss" class="bm__schluss">
        <p class="bm__marke">Merke dir</p>
        <p class="bm__merke"><TermText :text="theorie.merke" /></p>
        <div class="bm__auftrag"><p class="bm__marke">Jetzt du</p><p>Öffne «Lernen», dann «{{ lektion?.name }}». Starte mit Schritt {{ schrittNr }}.</p></div>
      </section>

      <template v-else>
        <p :key="nr" class="bm__satz"><TermText :text="text" /></p>
        <section ref="rahmen" class="bm__bild" :aria-label="theorie.bildText">
          <div class="bm__zeichnung" :style="{ zoom: massstab }"><TheorieBildAnsicht :key="samen" :bild="bild" :vorher="vorher" /></div>
          <div ref="messung" class="bm__messen" aria-hidden="true"><div v-for="(b, i) in alleBilder" :key="`${samen}-${i}`"><TheorieBildAnsicht :bild="b" /></div></div>
        </section>
        <div class="bm__unten">
          <div v-if="jetzt.frage" class="bm__frage">
            <p class="bm__luecke" :class="{ 'bm__luecke--lang': (jetzt.frage.vor + jetzt.frage.nach).length > 28 }"><TermText :text="jetzt.frage.vor" /><b :class="{ 'bm__loesung': offenGelegt }">{{ offenGelegt ? jetzt.frage.richtig : '?' }}</b>{{ jetzt.frage.nach }}</p>
            <p v-if="tippDa" class="bm__tipp"><TermText :text="jetzt.frage.tipp" /></p>
          </div>
          <ul v-if="tafel.length" class="bm__tafel" :class="{ 'bm__tafel--drei': tafel.length === 3, 'bm__tafel--vier': tafel.length > 3 }"><li v-for="t in tafel" :key="t"><TermText :text="t" /></li></ul>
        </div>
      </template>

      <footer class="bm__fuss">
        <button type="button" class="bm__knopf bm__knopf--leise" @click="schliessen">Schliessen</button>
        <button type="button" class="bm__knopf bm__knopf--leise" @click="andereZahlen">{{ lektion?.fachId === 'mathe' ? 'Andere Zahlen' : 'Andere Sätze' }}</button>
        <button type="button" class="bm__knopf bm__knopf--leise" @click="farbeWechseln">{{ hell ? 'Dunkel' : 'Hell' }}</button>
        <span class="bm__punkte" :aria-label="`Seite ${nr + 1} von ${saetze.length + 1}`"><i v-for="i in saetze.length + 1" :key="i" :class="{ an: i <= nr + 1 }" /></span>
        <button v-if="frageOffen && !tippDa" type="button" class="bm__knopf" @click="tippDa = true">Tipp</button>
        <button type="button" class="bm__knopf" :disabled="nr === 0 && !offenGelegt" @click="zurueck">Zurück</button>
        <button v-if="!amSchluss" type="button" class="bm__knopf bm__knopf--haupt" @click="weiter">{{ frageOffen ? 'Antwort zeigen' : 'Weiter' }}</button>
      </footer>
    </div>
    <div v-else class="bm__leer"><p>Zu diesem Schritt gibt es noch keinen Einstieg.</p><button type="button" class="bm__knopf" @click="schliessen">Schliessen</button></div>
  </main>
</template>

<style scoped>
.bm { position: fixed; inset: 0; display: grid; place-items: center; overflow: hidden; background: var(--farbe-seite); color: var(--aufg-frage-text); }
.bm__buehne { box-sizing: border-box; width: 960px; height: 540px; padding: 16px 32px 14px; display: flex; flex-direction: column; gap: 10px; }
.bm__kopf { display: flex; justify-content: space-between; font-size: 14px; color: var(--aufg-text-klein); }
.bm__kopf b { font-weight: 700; }
.bm__satz { display: grid; align-items: center; min-height: 72px; margin: 0; font-size: 27px; font-weight: 700; line-height: 1.3; text-align: center; text-wrap: balance; animation: bm-da 0.35s ease-out; }
.bm__bild { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 14px; background: var(--aufg-karte); }
.bm__zeichnung, .bm__messen > div { flex: none; width: 780px; }
.bm__messen { position: absolute; left: 0; top: 0; height: 0; overflow: hidden; visibility: hidden; }
.bm__tafel { margin: 0; padding: 0; list-style: none; text-align: center; color: var(--aufg-gold-text); font-size: 24px; font-weight: 700; line-height: 1.35; }
.bm__tafel--drei { font-size: 21px; }
.bm__tafel--vier { font-size: 18px; line-height: 1.25; }
.bm__zeichnung :deep(:is(.hrr__name, .hrr__anzahl, .th-name)), .bm__messen :deep(:is(.hrr__name, .hrr__anzahl, .th-name)) { font-size: 22px; }
.bm__zeichnung :deep(.hrr__anzahl b), .bm__messen :deep(.hrr__anzahl b) { font-size: 28px; }
.bm__bild :deep(.fo--tuerme) { --hoch: 38vh; --k-max: 44px; max-width: none; grid-template-columns: repeat(var(--platz), minmax(0, 130px)); }
.bm__bild :deep(.sf) { --hoch: 40vh; --k-max: 60px; }
.bm__bild :deep(.kw) { --hoch: 44vh; --k-max: 60px; }
.bm__bild :deep(.bf--1) { --karte: 100px; --halb: 84px; }
.bm__bild :deep(.bf--1 :is(.bf__karte, .bf__bogen small)) { font-size: 40px; line-height: 50px; }
.bm__bild :deep(.bf--4) { --karte: 68px; gap: 26px 48px; }
.bm__bild :deep(.bf--4 .bf__karte) { font-size: 30px; }
.bm__bild :deep(.bf--4 .bf__bogen small) { font-size: 24px; line-height: 30px; }
.bm__bild :deep(.bf__name) { font-size: 26px; }
.bm__bild :deep(.tb) { --sack-max: 150px; --sack-schrift: 32px; --rand: 220px; }
.bm__bild :deep(.tb__gruppe > b) { line-height: 40px; }
.bm__bild :deep(.tb__term) { font-size: 42px; line-height: 52px; }
.bm__bild :deep(.tb__wert) { font-size: 30px; line-height: 46px; border-radius: 26px; }
.bm__bild :deep(.kb) { --ware: 70px; --kb-schrift: 34px; --kb-term: 46px; --kb-klein: 30px; }
.bm__bild :deep(:is(.pa, .gs)) { --pa-breit: 700px; --pa-einheit: 32px; --pa-hoehe: 60px; --pa-schrift: 32px; --gs-breit: 700px; --gs-schrift: 34px; --gs-klein: 26px; }
.bm__bild :deep(.rf) { --rf-titel: 38px; }
.bm__bild :deep(.rf__text) { font-size: 23px; }
.bm__bild :deep(.ff), .bm__bild :deep(.kf), .bm__bild :deep(.sf), .bm__bild :deep(.kr), .bm__bild :deep(.pb), .bm__bild :deep(.bb), .bm__bild :deep(.vf) { --kr-mass: 1.9; --ff-mass: 1.9px; --ff-hoch: 44vh; --ff-term: 42px; --ff-wert: 30px; }
.bm__bild :deep(.sr) { --stab-einheit: 58px; --stab-hoehe: 84px; --stab-schrift: 42px; }
.bm__bild :deep(.kb__preis) { min-width: 120px; }
.bm__bild :deep(.tb__zeichen) { width: 40px; font-size: 38px; line-height: 40px; }
.bm__bild :deep(.fo__zahl) { font-size: 34px; line-height: 40px; }
.bm__bild :deep(.gf) { max-width: none; }
.bm__bild :deep(.gf__bild) { max-width: min(100%, 64vh); }
.bm__bild :deep(.hrr__plus--hell span) { color: var(--aufg-gold-text); }
.bm__bild :deep(.th-chip small) { font-size: 14px; }
/* Kassenzettel: Waren links, Zettel gross rechts, damit man ihn auch hinten lesen kann */
.bm__bild :deep(.ab--zettel) { flex-direction: row; min-height: 0; }
.bm__bild :deep(.ab--zettel .ab-waren) { flex: 0 0 150px; }
.bm__bild :deep(.ab--zettel .ab-zettel) { flex: 0 0 440px; width: 440px; font-size: 23px; }
.bm__tafel li { animation: bm-da 0.4s ease-out; }
.bm__unten { display: flex; align-items: center; justify-content: center; gap: 40px; height: 92px; }
.bm__frage { display: grid; justify-items: center; gap: 6px; }
.bm__frage p { margin: 0; text-align: center; }
.bm__luecke { font-size: 27px; font-weight: 700; }
.bm__luecke--lang { font-size: 22px; white-space: nowrap; }
.bm__luecke b { display: inline-block; min-width: 54px; padding: 2px 10px; border: 2px dashed var(--aufg-gold-rand); border-radius: 10px; color: var(--aufg-gold-text); }
.bm__luecke b.bm__loesung { border-style: solid; background: var(--aufg-gold-flaeche); color: var(--bm-auf-gold); animation: bm-da 0.35s ease-out; }
.bm__frage { max-width: 560px; }
.bm__tipp { font-size: 17px; line-height: 1.25; text-wrap: balance; color: var(--st-hinweis-text); }
.bm__fuss { display: flex; align-items: center; gap: 8px; }
.bm__knopf { min-height: 34px; padding: 0 14px; border: 0; border-radius: 9px; background: var(--knopf-kopf-flaeche); color: var(--aufg-frage-text); font: inherit; font-size: 14px; font-weight: 700; }
.bm__knopf--leise { background: none; color: var(--aufg-text-klein); }
.bm__knopf--haupt { min-width: 132px; background: var(--aufg-gold-flaeche); color: var(--bm-auf-gold); }
.bm__knopf:disabled { opacity: 0.35; }
.bm__punkte { flex: 1; display: flex; justify-content: center; gap: 6px; }
.bm__punkte i { width: 8px; height: 8px; border-radius: 50%; background: var(--knopf-kopf-flaeche); }
.bm__punkte i.an { background: var(--aufg-gold-2); }
.bm__schluss { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 12px; text-align: center; animation: bm-da 0.4s ease-out; }
.bm__schluss p { margin: 0; }
.bm__marke { font-size: 18px; font-weight: 700; color: var(--aufg-gold-text); }
.bm__merke { font-size: 34px; font-weight: 700; line-height: 1.3; text-wrap: balance; }
.bm__auftrag { margin-top: 22px; padding: 16px; border-radius: 14px; background: var(--aufg-karte); font-size: 23px; font-weight: 700; }
.bm__leer { display: grid; justify-items: center; gap: 12px; }
@keyframes bm-da { from { opacity: 0; transform: translateY(6px); } }
@media (prefers-reduced-motion: reduce) { .bm * { animation: none !important; } }
</style>

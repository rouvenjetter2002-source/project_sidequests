<script setup lang="ts">
/* Station «Das verdeckte Stück» (Lektion «Terme umformen», Schritt 1): Das Kind legt nach, was unter dem Tuch liegt. Ist die Antwort richtig, zieht es das Tuch weg und vergleicht. */
import { computed, ref } from 'vue'
import { kurzeVon, langeVon, latteBreite, latteTerm, type Brett, type Tuch } from '../../api/lernenL4'
import { termGleich } from '../../api/termPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import BretterBank from './BretterBank.vue'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { neuesBrett, brettBreite, type Liegt } from './bretter'
import { useEinstieg } from './einstieg'
import { massstabBei } from './ziehen'

const props = defineProps<{ daten: Tuch; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const liegt = ref<Liegt[]>(f.z<Brett[]>('liegt', []).map((b) => neuesBrett(b)))
const term = ref(f.z('term', ''))
function naechste() { liegt.value = []; term.value = '' }
const bretter = computed(() => liegt.value.map((x) => x.b))
const tippt = computed(() => jetzt.value.art !== 'legen')
const auf = computed(() => rede.value >= 2 && ausgang.value[Math.min(nr.value, aufgaben.length - 1)] !== 'offen')
const als = (l: Brett[]) => latteTerm(langeVon(l), kurzeVon(l))
const ganz = computed(() => (jetzt.value.art === 'ganz' && !auf.value ? '?' : als([...jetzt.value.offen, ...jetzt.value.verdeckt])))

/* ---------- Das Tuch: wegziehen prüft die Antwort. Stimmt sie nicht, rutscht es zurück. ---------- */
const zug = ref<{ x0: number; dx: number; mass: number } | null>(null)
const kannPruefen = computed(() => offen.value && (tippt.value ? term.value.trim() !== '' : liegt.value.length > 0))
function greif(e: PointerEvent) { if (!kannPruefen.value) return; zug.value = { x0: e.clientX, dx: 0, mass: massstabBei(e.currentTarget as HTMLElement) }; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId) }
function schieb(e: PointerEvent) { if (zug.value) zug.value.dx = Math.max(0, (e.clientX - zug.value.x0) / zug.value.mass) }
function lassLos(e: PointerEvent) { const weit = zug.value && zug.value.dx > 40; zug.value = null; if (weit && e.type === 'pointerup') pruefen() }

function loesen() { if (tippt.value) term.value = als(jetzt.value.art === 'ganz' ? [...jetzt.value.offen, ...jetzt.value.verdeckt] : jetzt.value.verdeckt); else liegt.value = jetzt.value.verdeckt.map((b) => neuesBrett(b)) }
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value, alles = [...a.offen, ...a.verdeckt], soll = a.art === 'ganz' ? alles : a.verdeckt
  const gleich = (l: Brett[]) => (tippt.value ? termGleich(term.value, als(l)) : langeVon(bretter.value) === langeVon(l) && kurzeVon(bretter.value) === kurzeVon(l))
  if (gleich(soll)) { f.richtig(); return }
  f.falsch(a.art === 'ganz' ? (gleich(a.offen) ? 'Das ist nur der sichtbare Teil.' : a.tipp)
    : gleich(alles) ? 'Das ist die ganze Latte. Einen Teil davon siehst du schon.'
      : gleich(a.offen) ? 'Das ist der Teil, den du schon siehst. Gesucht ist der Rest.'
        : !tippt.value && langeVon(bretter.value) === langeVon(soll) ? 'Die langen Bretter stimmen. Zähle die Zentimeter nochmals.'
          : !tippt.value ? 'Die langen Bretter stimmen noch nicht. Wie viele sind es im Ganzen, wie viele siehst du?'
            : 'Das passt noch nicht. Vergleiche zuerst die langen Bretter, dann die Zentimeter.', loesen)
}
const masszahl = computed(() => (auf.value && !tippt.value && liegt.value.length ? `${als(bretter.value)} cm` : '? cm'))
standMelden(() => ({ ...f.stand(), liegt: bretter.value, term: term.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st tu-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild" :aria-label="daten.bildText">
      <BretterBank v-model="liegt" :stuecke="daten.stuecke" :legt="offen" :masszahl="masszahl" leer="Hier legst du nach" :wackeln="wackeln && !tippt" @tipp="tipp = $event">
        <template #kopf>
          <div class="tu">
            <p class="tu__ganz">Ganze Latte: <b>{{ rede >= 2 ? `${ganz} cm` : '? cm' }}</b></p>
            <div :key="Math.min(nr, aufgaben.length - 1)" class="tu__latte">
              <span v-for="(b, k) in jetzt.offen" :key="k" class="st-brett" :class="b ? 'st-brett--kurz' : 'st-brett--lang'" :style="{ width: `${brettBreite(b)}%` }"><i /><b>{{ b || 'n' }}</b></span>
              <template v-if="auf"><span v-for="(b, k) in jetzt.verdeckt" :key="`v${k}`" class="st-brett" :class="b ? 'st-brett--kurz' : 'st-brett--lang'" :style="{ width: `${brettBreite(b)}%` }"><i /><b>{{ b || 'n' }}</b></span></template>
              <div
                class="tu__tuch" :class="{ 'tu__tuch--weg': auf, 'tu__tuch--bereit': kannPruefen, 'tu__tuch--zieht': zug }" :style="{ left: `${latteBreite(jetzt.offen)}%`, transform: zug ? `translateX(${zug.dx}px)` : undefined }"
                @pointerdown="greif" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos"
              ><b>{{ jetzt.art === 'ganz' && rede >= 2 ? `${als(jetzt.verdeckt)} cm` : '?' }}</b></div>
            </div>
          </div>
        </template>
      </BretterBank>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p class="st-satz">{{ a.art === 'legen' ? 'Lege die Bretter auf die Werkbank. Ziehe dann das Tuch weg.' : 'Die Bretter darfst du zum Überlegen brauchen.' }}</p>
          <p v-if="tippt" class="st-satz">Länge in cm: <input v-model="term" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="12" aria-label="Term für die Länge" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
          <div class="st-knoepfe">
            <button type="button" class="st-knopf" :disabled="!kannPruefen" @click="pruefen">Prüfen</button>
            <button type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= a.hinweise.length" @click="f.hinweis">Hinweis</button>
          </div>
        </template>
        <p v-if="i === nr && hinweisNr > 0 && ausgang[i] === 'offen'" class="st-meldung st-meldung--hinweis">{{ hinweisText }}</p>
        <p v-if="i === nr && tipp" :key="tipp" class="st-meldung st-meldung--tipp">{{ tipp }}</p>
      </section>
      <p v-if="alleFertig" class="st-meldung st-meldung--lob">{{ daten.lob }}</p>
    </template>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.tu { --tuch: color-mix(in srgb, var(--aufg-antwort-c-1) 55%, var(--aufg-karte)); display: flex; flex-direction: column; gap: 10px; }
.tu__ganz { margin: 0; font-size: 18px; font-weight: 600; color: var(--aufg-text-leise); }
.tu__ganz b { font-size: 21px; color: var(--aufg-gold-text); }
.tu__latte { position: relative; display: flex; height: 72px; padding: 8px 0; box-sizing: border-box; overflow: hidden; }
/* Das Tuch: Falten und ein Saum, reicht immer bis zum Rand der Werkbank */
.tu__tuch { position: absolute; top: 0; right: 0; height: 72px; box-sizing: border-box; display: grid; place-items: center; border-radius: 6px 6px 14px 14px; border-bottom: 5px solid color-mix(in srgb, var(--tuch) 60%, var(--farbe-kopf)); background: repeating-linear-gradient(100deg, transparent 0 22px, color-mix(in srgb, var(--farbe-kopf) 22%, transparent) 26px 30px, transparent 34px 44px), var(--tuch); color: var(--aufg-frage-text); font-size: 24px; transition: transform 0.45s ease-in, opacity 0.45s ease-in; }
.tu__tuch b { padding: 2px 12px; border-radius: 8px; background: color-mix(in srgb, var(--farbe-kopf) 55%, transparent); }
.tu__tuch--bereit { cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.tu__tuch--zieht { cursor: grabbing; transition: none; }
.tu__tuch--weg { transform: translateX(105%); }
@media (max-width: 760px) { .tu__tuch { font-size: 20px; } }
@media (prefers-reduced-motion: reduce) { .tu__tuch { transition: none; } }
</style>

<script setup lang="ts">
/* Eine Grundlage: Schritt für Schritt (zeigen, fragen, legen, ausrechnen). Nach einer falschen Antwort (oder wenn ein Hinweis nötig war)
   kommt ein anderes Beispiel, danach weitere Fragen, bis das Kind mehrmals hintereinander richtig hat.
   Der Stand (Schritt, Antworten, Hinweise) wird gemeldet und vom Elternteil gespeichert. */
import { computed } from 'vue'
import type { GrundlageSchritt, GrundlageStand } from '../../api'
import HoelzchenRaster from './HoelzchenRaster.vue'
import HoelzchenReihe from './HoelzchenReihe.vue'
import { hoelzchenAnzahl, hoelzchenMasse, hoelzchenPlaetze } from '../../api/hoelzchen'

/** Alle Bilder in der Tabelle gleich gross: die breiteste Figur füllt ihre Spalte */
const tabellenSpalte = (anzahl: number) => Math.min(150, (Math.min(window.innerWidth - 80, 1000) - 130) / anzahl)
function tabellenSkala(form: 'quadrate' | 'dreiecke', anzahl: number) {
  const spalte = tabellenSpalte(anzahl)
  return Math.min(1, (spalte - 16) / (hoelzchenMasse(form, anzahl).b * 64 + 36))
}

const props = defineProps<{ schritte: GrundlageSchritt[]; stand: GrundlageStand; titel: string }>()
const emit = defineEmits<{ stand: [GrundlageStand]; uebersicht: []; fertig: [] }>()

type Aufgabe = Exclude<GrundlageSchritt, { art: 'zeigen' } | { art: 'tabelle' }>
const istAufgabe = (s: GrundlageSchritt): s is Aufgabe => s.art !== 'zeigen' && s.art !== 'tabelle'
const hinweiseVon = (s: Aufgabe) => props.stand.h?.[s.id] ?? 0
/** Stimmt die gegebene Antwort? (ohne an Hinweise zu denken) */
function stimmt(s: Aufgabe): boolean {
  const a = props.stand.a[s.id]
  if (a === undefined) return false
  if (s.art === 'luecken') return a === 1
  return s.art === 'frage' ? s.optionen[a].richtig : a === s.soll
}
/** Richtig zählt nur, wenn die Antwort stimmt und das Kind keinen Hinweis gebraucht hat */
const zaehltRichtig = (s: Aufgabe) => stimmt(s) && hinweiseVon(s) === 0

interface Eintrag { s: GrundlageSchritt; nr: number; nochmal: boolean }
/** Die Schritte in der richtigen Reihenfolge, mit weiteren Beispielen nach jedem Fehler */
const flach = computed<Eintrag[]>(() => {
  const aus: Eintrag[] = []
  props.schritte.forEach((s, i) => {
    aus.push({ s, nr: i + 1, nochmal: false })
    /* Jede Frage braucht mehrere richtige Antworten hintereinander (mindestens 2, bei Rechnen 3), jedes Mal mit einem neuen Beispiel.
       Klappt die erste nicht, kommt zuerst eine kurze Erklärung. */
    if (istAufgabe(s) && props.stand.a[s.id] !== undefined) {
      const erste = zaehltRichtig(s)
      let reihe = erste ? 1 : 0
      const noetig = s.serie ?? 2
      if (reihe < noetig) {
        for (const n of s.nochmal ?? []) {
          if (!istAufgabe(n) && erste) continue
          aus.push({ s: n, nr: i + 1, nochmal: true })
          if (!istAufgabe(n)) continue
          if (props.stand.a[n.id] === undefined) break
          reihe = zaehltRichtig(n) ? reihe + 1 : 0
          if (reihe >= noetig) break
        }
      }
    }
  })
  return aus
})
const i = computed(() => Math.min(props.stand.i, flach.value.length - 1))
const aktuell = computed(() => flach.value[i.value])
const schritt = computed(() => aktuell.value.s)
const aufgabe = computed(() => (istAufgabe(schritt.value) ? schritt.value : null))
const letzter = computed(() => i.value === flach.value.length - 1)

const gewaehlt = computed(() => (aufgabe.value ? props.stand.a[aufgabe.value.id] : undefined))
const geprueft = computed(() => gewaehlt.value !== undefined)
const kannWeiter = computed(() => !aufgabe.value || geprueft.value)

/** Wie viele Hinweise bei dieser Frage geöffnet sind. Sie bleiben stehen (auch nach der Antwort und nach dem Neuladen). */
const hinweis = computed(() => (aufgabe.value ? hinweiseVon(aufgabe.value) : 0))
function hinweisOeffnen() {
  if (aufgabe.value && hinweis.value < 2) emit('stand', { ...props.stand, h: { ...props.stand.h, [aufgabe.value.id]: hinweis.value + 1 } })
}
function antworten(wert: number) {
  if (aufgabe.value && !geprueft.value) emit('stand', { ...props.stand, a: { ...props.stand.a, [aufgabe.value.id]: wert } })
}

/* Figuren: bei einer Frage leuchten die neuen Teile nach der Antwort oder beim zweiten Hinweis */
const folge = computed(() => {
  const s = schritt.value
  if (s.art === 'tabelle' || s.art === 'luecken') return null
  if (s.art !== 'frage') return s.folge
  return geprueft.value || hinweis.value >= 2 ? { ...s.folge, hell: s.hinweisLeuchten } : s.folge
})

/* Antworten wählen */
const BUCHSTABEN = ['A', 'B', 'C']

/* Hölzchen legen: Alle Plätze bis zur Figur «ziel». Gelegt = Reihe aus 0 und 1 */
const plaetze = computed(() => (aufgabe.value?.art === 'legen' ? hoelzchenPlaetze(aufgabe.value.folge.form, aufgabe.value.ziel) : []))
const gelegt = computed(() => {
  const gespeichert = aufgabe.value ? props.stand.ls?.[aufgabe.value.id] ?? '' : ''
  return plaetze.value.map((_, i) => gespeichert[i] === '1')
})
const anzahlGelegt = computed(() => gelegt.value.filter(Boolean).length)
const sollGelegt = computed(() => (aufgabe.value?.art === 'legen' ? hoelzchenAnzahl(aufgabe.value.folge.form, aufgabe.value.ziel) : 0))
/** Nach dem Prüfen: Hölzchen, die nicht zur Figur gehören, sind rot */
const zuViel = computed(() => {
  const a = aufgabe.value
  const ziel = a?.art === 'legen' ? a.ziel : 0
  return plaetze.value.map((p, i) => gelegt.value[i] && p.fig > ziel)
})
const legenStimmt = computed(() => {
  const a = aufgabe.value
  const ziel = a?.art === 'legen' ? a.ziel : 0
  return plaetze.value.every((p, i) => gelegt.value[i] === p.fig <= ziel)
})
function legeSetzen(i: number, wert: boolean) {
  if (!aufgabe.value || geprueft.value) return
  const l = [...gelegt.value]
  l[i] = wert
  emit('stand', { ...props.stand, ls: { ...props.stand.ls, [aufgabe.value.id]: l.map((x) => (x ? '1' : '0')).join('') } })
}

/* Zahl eingeben */
const text = computed(() => (aufgabe.value ? props.stand.t?.[aufgabe.value.id] ?? '' : ''))
function textSetzen(w: string) {
  if (aufgabe.value && !geprueft.value) emit('stand', { ...props.stand, t: { ...props.stand.t, [aufgabe.value.id]: w.replace(/\D/g, '').slice(0, 3) } })
}
/* Tabelle ergänzen: eine Zahl pro Lücke, gespeichert als «5,8,11» */
const lueckenWerte = computed(() => {
  const a = aufgabe.value
  if (a?.art !== 'luecken') return [] as string[]
  const teile = (props.stand.t?.[a.id] ?? '').split(',')
  return a.leer.map((_, k) => teile[k] ?? '')
})
function lueckeSetzen(k: number, w: string) {
  const a = aufgabe.value
  if (a?.art !== 'luecken' || geprueft.value) return
  const neu = [...lueckenWerte.value]
  neu[k] = w.replace(/\D/g, '').slice(0, 3)
  emit('stand', { ...props.stand, t: { ...props.stand.t, [a.id]: neu.join(',') } })
}
/** Pro Lücke: stimmt die Zahl? (erst nach dem Prüfen sichtbar) */
const lueckeStimmt = (k: number) => {
  const a = aufgabe.value
  return a?.art === 'luecken' && Number(lueckenWerte.value[k]) === a.zahlen[a.leer[k]]
}
const lueckenAlleStimmen = computed(() => lueckenWerte.value.length > 0 && lueckenWerte.value.every((_, k) => lueckeStimmt(k)))
const kannPruefen = computed(() => {
  const a = aufgabe.value
  if (a?.art === 'luecken') return lueckenWerte.value.every((w) => w !== '')
  return a?.art === 'legen' ? anzahlGelegt.value > 0 : text.value !== ''
})
function pruefen() {
  if (!aufgabe.value || geprueft.value || !kannPruefen.value) return
  if (aufgabe.value.art === 'luecken') antworten(lueckenAlleStimmen.value ? 1 : 0)
  else antworten(aufgabe.value.art === 'legen' ? (legenStimmt.value ? 1 : 0) : Number(text.value))
}

/* Rückmeldung */
const rueck = computed<{ ok: boolean; text: string } | null>(() => {
  const s = aufgabe.value
  if (!s || !geprueft.value) return null
  if (zaehltRichtig(s)) return { ok: true, text: flach.value[i.value + 1]?.nochmal ? `${s.richtigText} Jetzt kommt noch ein Beispiel mit anderen Zahlen.` : s.richtigText }
  if (stimmt(s)) return { ok: false, text: 'Richtig, aber du hast einen Hinweis gebraucht. Darum üben wir es noch einmal.' }
  const nochmalSatz = aktuell.value.nochmal ? '' : ' Schauen wir es noch einmal an.'
  if (s.art === 'frage') return { ok: false, text: `Nicht ganz. ${s.optionen[gewaehlt.value ?? 0].warum ?? ''} ${aktuell.value.nochmal ? s.hinweise[1] : 'Schauen wir es noch einmal an.'}` }
  if (s.art === 'legen') return { ok: false, text: `Nicht ganz. Figur ${s.ziel} hat ${sollGelegt.value} Hölzchen. Du hast ${anzahlGelegt.value} gelegt.${nochmalSatz}` }
  if (s.art === 'luecken') return { ok: false, text: `Nicht ganz. Von Zahl zu Zahl kommen immer ${s.plus} dazu. Es fehlen: ${s.leer.map((l) => s.zahlen[l]).join(', ')}.${nochmalSatz}` }
  const bekannt = s.falsch.find((f) => f.wert === gewaehlt.value)
  return { ok: false, text: `${bekannt ? 'Nicht ganz. ' + bekannt.text : s.falschStandard}${nochmalSatz}` }
})

function weiter() {
  if (!kannWeiter.value) return
  if (letzter.value) emit('fertig')
  else emit('stand', { ...props.stand, i: i.value + 1 })
}
function zurueck() {
  if (i.value > 0) emit('stand', { ...props.stand, i: i.value - 1 })
  else emit('uebersicht')
}
const schrittText = computed(() => (aktuell.value.nochmal ? (aktuell.value.s.id.endsWith('-z') ? 'Nochmal erklärt' : 'Noch ein Beispiel') : `Schritt ${aktuell.value.nr} von ${props.schritte.length}`))
</script>

<template>
  <section class="ga">
    <div class="ga__art">Grundlagen</div>
    <h2 class="ga__titel">{{ titel }}</h2>
    <div class="ga__punkte" aria-hidden="true">
      <span v-for="(_, k) in schritte" :key="k" class="ga__punkt" :class="{ 'ga__punkt--da': k + 1 < aktuell.nr, 'ga__punkt--jetzt': k + 1 === aktuell.nr }" />
    </div>
    <div class="ga__schritt">{{ schrittText }}</div>

    <div class="ga__mitte">
      <p v-if="schritt.art === 'zeigen' || schritt.art === 'tabelle'" class="ga__oben">{{ schritt.oben }}</p>
      <h3 v-else class="ga__oben ga__oben--frage">{{ schritt.frage }}</h3>

      <HoelzchenReihe v-if="folge" :folge="folge" />

      <div v-if="schritt.art === 'tabelle'" class="ga__tabelle-rahmen">
        <table class="ga__tabelle" :style="{ '--spalte': `${tabellenSpalte(schritt.zahlen.length)}px` }">
          <tbody>
            <tr class="ga__kopfzeile">
              <th scope="row">Figur</th>
              <td v-for="(_, k) in schritt.zahlen" :key="k">{{ k + 1 }}</td>
            </tr>
            <tr class="ga__bildzeile">
              <th scope="row">Bild</th>
              <td v-for="(_, k) in schritt.zahlen" :key="k"><HoelzchenRaster :form="schritt.form" :figur="k + 1" :skala="tabellenSkala(schritt.form, schritt.zahlen.length)" /></td>
            </tr>
            <tr>
              <th scope="row">{{ schritt.name }}</th>
              <td v-for="(n, k) in schritt.zahlen" :key="k" class="ga__zahl">{{ n }}</td>
            </tr>
            <tr class="ga__plus-zeile">
              <th scope="row">Dazu</th>
              <td v-for="(_, k) in schritt.zahlen" :key="k"><template v-if="k > 0">+{{ schritt.plus }}</template><template v-else>–</template></td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="schritt.art === 'zeigen' || schritt.art === 'tabelle'" class="ga__unten">{{ schritt.unten }}</p>

      <template v-else>
        <div v-if="schritt.art === 'frage'" class="ga__wahl" role="radiogroup" :aria-label="schritt.frage">
          <button
            v-for="(o, k) in schritt.optionen"
            :key="k"
            type="button"
            role="radio"
            :aria-checked="gewaehlt === k"
            class="ga__option"
            :class="[
              `ga__option--${BUCHSTABEN[k].toLowerCase()}`,
              geprueft ? { 'ga__option--richtig': o.richtig, 'ga__option--falsch': gewaehlt === k && !o.richtig, 'ga__option--blass': !o.richtig && gewaehlt !== k } : {},
            ]"
            :disabled="geprueft"
            @click="antworten(k)"
          >
            <span class="ga__buchstabe">{{ BUCHSTABEN[k] }}</span>
            <span>{{ o.text }}</span>
          </button>
        </div>

        <template v-else-if="schritt.art === 'legen'">
          <section class="ga__lege" aria-label="Dein Feld">
            <div class="ga__lege-kopf">{{ geprueft ? 'Deine Figur' : `Lege hier Figur ${schritt.ziel}` }}</div>
            <div class="ga__lege-bild"><HoelzchenRaster :form="schritt.folge.form" :m="schritt.ziel" :gelegt="gelegt" :gesperrt="geprueft" :falsch="geprueft ? zuViel : undefined" @setzen="legeSetzen" /></div>
          </section>
          <p v-if="!geprueft" class="ga__tipp">Tippe auf einen Platz oder streiche darüber. Hölzchen: <b>{{ anzahlGelegt }}</b></p>
        </template>

        <div v-else-if="schritt.art === 'luecken'" class="ga__tabelle-rahmen">
          <table class="ga__tabelle" :style="{ '--spalte': `${tabellenSpalte(schritt.zahlen.length)}px` }">
            <tbody>
              <tr class="ga__kopfzeile">
                <th scope="row">Figur</th>
                <td v-for="(_, k) in schritt.zahlen" :key="k">{{ k + 1 }}</td>
              </tr>
              <tr class="ga__bildzeile">
                <th scope="row">Bild</th>
                <td v-for="(_, k) in schritt.zahlen" :key="k"><HoelzchenRaster :form="schritt.form" :figur="k + 1" :skala="tabellenSkala(schritt.form, schritt.zahlen.length)" /></td>
              </tr>
              <tr>
                <th scope="row">Hölzchen</th>
                <td v-for="(n, k) in schritt.zahlen" :key="k" :class="{ 'ga__zahl': !schritt.leer.includes(k) }">
                  <template v-if="schritt.leer.includes(k)">
                    <input
                      class="ga__luecke"
                      :class="geprueft ? (lueckeStimmt(schritt.leer.indexOf(k)) ? 'ga__luecke--richtig' : 'ga__luecke--falsch') : ''"
                      type="text"
                      inputmode="numeric"
                      autocomplete="off"
                      :aria-label="`Hölzchen bei Figur ${k + 1}`"
                      :value="lueckenWerte[schritt.leer.indexOf(k)]"
                      :disabled="geprueft"
                      @input="lueckeSetzen(schritt.leer.indexOf(k), ($event.target as HTMLInputElement).value)"
                      @keydown.enter="pruefen"
                    />
                  </template>
                  <template v-else>{{ n }}</template>
                </td>
              </tr>
              <tr class="ga__plus-zeile">
                <th scope="row">Dazu</th>
                <td v-for="(_, k) in schritt.zahlen" :key="k"><template v-if="k > 0">+{{ schritt.plus }}</template><template v-else>–</template></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="ga__eingabe">
          <input class="ga__feld" type="text" inputmode="numeric" autocomplete="off" aria-label="Deine Antwort" :value="text" :disabled="geprueft" @input="textSetzen(($event.target as HTMLInputElement).value)" @keydown.enter="pruefen" />
        </div>

        <button v-if="schritt.art !== 'frage' && !geprueft" type="button" class="ga__pruefen" :disabled="!kannPruefen" @click="pruefen">Prüfen</button>
        <button v-if="!geprueft && hinweis < 2" type="button" class="ga__hinweisknopf" @click="hinweisOeffnen">{{ hinweis === 0 ? 'Hinweis' : 'Noch ein Hinweis' }}</button>
        <p v-for="h in hinweis" :key="h" class="ga__hinweis">{{ schritt.hinweise[h - 1] }}</p>
        <p v-if="rueck" class="ga__rueck" :class="rueck.ok ? 'ga__rueck--richtig' : 'ga__rueck--falsch'" role="status">{{ rueck.text }}</p>
      </template>
    </div>
  </section>

  <footer class="ga__unten-leiste">
    <button type="button" class="ga__zweit" @click="zurueck">Zurück</button>
    <button type="button" class="ga__weiter" :disabled="!kannWeiter" @click="weiter">{{ letzter ? 'Zur Übersicht' : 'Weiter' }}</button>
  </footer>
</template>

<style scoped>
.ga { display: flex; flex-direction: column; gap: 14px; box-sizing: border-box; min-height: 640px; padding: 28px 32px; border-radius: 12px; background: var(--aufg-karte); box-shadow: var(--aufg-buehne-schatten); }
.ga__art { font-size: 15px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--aufg-fach); }
.ga__titel { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-text-leise); }
.ga__punkte { display: flex; gap: 8px; }
.ga__punkt { flex: 1; height: 8px; border-radius: 4px; background: var(--aufg-chip-flaeche); }
.ga__punkt--da { background: var(--farbe-akzent-dunkel); }
.ga__punkt--jetzt { background: var(--aufg-chip-akzent); }
.ga__schritt { font-size: 16px; font-weight: 700; color: var(--aufg-text-klein); }
/* Alles genau in der Mitte, Fenster immer gleich hoch */
.ga__mitte { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 26px; text-align: center; }
.ga__oben { margin: 0; max-width: 780px; font-size: 32px; font-weight: 700; line-height: 1.2; text-wrap: balance; color: var(--aufg-frage-text); }
.ga__oben--frage { font-size: 30px; }
.ga__unten { margin: 0; max-width: 780px; font-size: 24px; font-weight: 500; line-height: 1.3; text-wrap: balance; color: var(--aufg-text-leise); }
.ga__wahl { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; width: 100%; max-width: 640px; }
.ga__option {
  --a1: var(--aufg-antwort-a-1); --a2: var(--aufg-antwort-a-2); --kante: var(--aufg-antwort-a-kante); --bu: var(--aufg-antwort-a-buchstabe);
  display: flex; align-items: center; justify-content: center; gap: 14px; height: 72px; box-sizing: border-box; padding: 0 16px; border: 0; border-radius: 12px;
  background: linear-gradient(180deg, var(--a1), var(--a2)); box-shadow: 0 4px 0 var(--kante); color: var(--aufg-frage-text);
  font-family: inherit; font-size: 30px; font-weight: 700; cursor: pointer; transition: transform 0.12s ease, filter 0.12s ease, opacity 0.15s ease;
}
.ga__option--b { --a1: var(--aufg-antwort-b-1); --a2: var(--aufg-antwort-b-2); --kante: var(--aufg-antwort-b-kante); --bu: var(--aufg-antwort-b-buchstabe); }
.ga__option--c { --a1: var(--aufg-antwort-c-1); --a2: var(--aufg-antwort-c-2); --kante: var(--aufg-antwort-c-kante); --bu: var(--aufg-antwort-c-buchstabe); }
.ga__option:hover:not(:disabled) { transform: translateY(-2px); filter: brightness(1.05); }
.ga__option:disabled { cursor: default; }
.ga__buchstabe { flex: none; width: 40px; height: 40px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; font-size: 22px; background: var(--aufg-buchstabe-flaeche); color: var(--bu); }
.ga__option--richtig { outline: 5px solid var(--aufg-richtig-ring); outline-offset: 3px; }
.ga__option--falsch { outline: 5px solid var(--aufg-falsch-ring); outline-offset: 3px; }
.ga__option--blass { opacity: 0.6; }
.ga__lege { display: flex; flex-direction: column; align-items: center; gap: 8px; width: min(520px, 100%); padding: 10px 14px 14px; box-sizing: border-box; border-radius: 16px; background: var(--aufg-faerbe-leer); }
.ga__lege-kopf { font-size: 17px; font-weight: 700; color: var(--aufg-gold-text); }
.ga__lege-bild { width: 100%; }
.ga__tipp { margin: 0; font-size: 18px !important; color: var(--aufg-text-klein); }
.ga__eingabe { display: flex; justify-content: center; }
.ga__feld { width: 160px; height: 72px; box-sizing: border-box; padding: 0 16px; line-height: 1; border-radius: 12px; border: 2px solid var(--aufg-zweit-rand); background: var(--aufg-chip-flaeche); color: var(--aufg-frage-text); font-family: inherit; font-size: 38px; font-weight: 700; text-align: center; }
.ga__feld:focus { outline: none; border-color: var(--farbe-akzent); }
.ga__feld:disabled { opacity: 1; -webkit-text-fill-color: var(--aufg-frage-text); }
.ga__pruefen { display: inline-flex; align-items: center; justify-content: center; min-width: 200px; height: 56px; padding: 0 24px; border-radius: 12px; border: 0; background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font-family: inherit; font-size: 20px; font-weight: 700; cursor: pointer; }
.ga__pruefen:disabled { opacity: 0.4; cursor: default; }
.ga__tabelle-rahmen { max-width: 100%; overflow-x: auto; }
/* Eine richtige Tabelle: Linien zwischen allen Feldern, Kopfzeile und Beschriftung links */
.ga__tabelle { border-collapse: collapse; margin: 0 auto; font-size: 24px; font-weight: 700; color: var(--aufg-frage-text); border: 2px solid var(--aufg-chip-rand); border-radius: 12px; overflow: hidden; background: var(--aufg-chip-flaeche); }
.ga__tabelle th, .ga__tabelle td { border: 1px solid var(--aufg-chip-rand); text-align: center; vertical-align: middle; }
.ga__tabelle th { padding: 10px 18px; text-align: left; font-size: 18px; font-weight: 700; color: var(--aufg-text-klein); background: rgba(255, 255, 255, 0.05); white-space: nowrap; }
.ga__tabelle td { width: var(--spalte, 100px); min-width: 0; padding: 10px 8px; }
.ga__kopfzeile td { background: rgba(255, 255, 255, 0.08); }
.ga__bildzeile td { padding: 14px 8px; }
.ga__bildzeile td > :deep(svg) { display: block; margin: 0 auto; }
.ga__tabelle .ga__plus-zeile td { color: var(--aufg-gold-text); font-size: 20px; }
.ga__luecke { width: 100%; max-width: 78px; height: 48px; box-sizing: border-box; text-align: center; font-family: inherit; font-size: 24px; font-weight: 700; color: var(--aufg-frage-text); background: rgba(8, 14, 26, 0.7); border: 2px dashed var(--aufg-gold-rand); border-radius: 10px; }
.ga__luecke:focus { outline: none; border-style: solid; border-color: var(--farbe-akzent); }
.ga__luecke:disabled { opacity: 1; -webkit-text-fill-color: var(--aufg-frage-text); }
.ga__luecke--richtig { border-style: solid; border-color: var(--aufg-richtig); }
.ga__luecke--falsch { border-style: solid; border-color: var(--aufg-falsch); }
.ga__zahl { color: var(--aufg-chip-akzent); }
.ga__hinweisknopf { display: inline-flex; align-items: center; justify-content: center; height: 48px; padding: 0 22px; border-radius: 12px; border: 2px solid var(--aufg-zweit-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-chip-text); font-family: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.ga__hinweisknopf:hover { filter: brightness(1.15); }
.ga__hinweis, .ga__rueck { margin: 0; max-width: 700px; padding: 12px 18px; border-radius: 12px; font-size: 21px; font-weight: 600; line-height: 1.3; text-wrap: balance; }
.ga__hinweis { background: var(--aufg-hinweis-karte); border: 2px solid var(--aufg-hinweis-rand); color: var(--aufg-hinweis-etikett); }
.ga__rueck--richtig { background: var(--aufg-chip-flaeche); border: 2px solid var(--aufg-richtig-2); color: var(--aufg-frage-text); }
.ga__rueck--falsch { background: var(--aufg-chip-flaeche); border: 2px solid var(--aufg-falsch-2); color: var(--aufg-frage-text); }
.ga__unten-leiste { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }
.ga__weiter { display: inline-flex; align-items: center; justify-content: center; min-width: 260px; height: 66px; padding: 0 24px; border-radius: 12px; border: 0; background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font-family: inherit; font-size: 22px; font-weight: 700; cursor: pointer; }
.ga__weiter:disabled { opacity: 0.4; cursor: default; }
.ga__weiter:hover:not(:disabled) { filter: brightness(1.04); }
.ga__zweit { display: inline-flex; align-items: center; justify-content: center; min-width: 200px; height: 66px; padding: 0 24px; border-radius: 12px; border: 2px solid var(--aufg-zweit-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-chip-text); font-family: inherit; font-size: 20px; font-weight: 700; cursor: pointer; }
.ga__zweit:hover { filter: brightness(1.15); }
@media (max-width: 760px) {
  .ga { padding: 20px 16px; min-height: 0; }
  .ga__oben { font-size: 24px; }
  .ga__oben--frage { font-size: 22px; }
  .ga__unten { font-size: 19px; }
  .ga__wahl { grid-template-columns: 1fr; }
  .ga__weiter, .ga__zweit { width: 100%; min-width: 0; }
}
</style>

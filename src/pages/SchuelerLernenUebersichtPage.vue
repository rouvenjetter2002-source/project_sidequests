<script setup lang="ts">
/*
  «Lernen»: alle Themen deiner Kurse, zu denen es Lektionen gibt.
  Eigene Seite, getrennt von «Sidequests» (kein Üben, keine Sterne, keine Coins).
*/
import { computed, inject, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { api, farbKlasse, farbStil, kindFachFarbeSetzen, NIVEAUS, type KursFarbe, type ZuletztEintrag } from '../api'
import FachFarbeFenster from '../components/schueler/FachFarbeFenster.vue'
import { lehrpersonModus, startKey, testSchuelerId } from '../composables/testSchueler'

interface ThemaMitLektionen { themaId: string; name: string; anzahl: number; angefangen: number; prozent: number }
interface FachMitThemen { fachId: string; name: string; farbe: KursFarbe; themen: ThemaMitLektionen[] }

const start = inject(startKey)
const router = useRouter()
const faecher = ref<FachMitThemen[]>([])
const weiter = ref<ZuletztEintrag | null>(null)
const geladen = ref(false)
const fehler = ref(false)
const kurse = computed(() => start?.value?.kurse ?? [])

async function laden(kind: string) {
  if (faecher.value.length === 0) geladen.value = false
  fehler.value = false
  try {
    const laeufe = await api.getLektionLaeufe(kind)
    /* Eine Lektion zeigt den weitesten Stand über alle Niveaus */
    const stand = (lektionId: string) => Math.max(0, ...NIVEAUS.map((n) => laeufe.find((x) => x.lektionId === lektionId && x.niveau === n.id)?.prozent ?? 0))
    const ergebnis = await Promise.all(
      kurse.value.map(async (k) => {
        const fach = await api.getSchuelerFach(kind, k.fachId)
        const themen = await Promise.all(
          (fach?.themen ?? []).map(async (t) => {
            const lektionen = (await api.getLektionen(k.fachId, t.themaId)).filter((l) => !l.inArbeit || lehrpersonModus.value)
            const staende = lektionen.map((l) => stand(l.id))
            const summe = staende.reduce((a, b) => a + b, 0)
            return {
              themaId: t.themaId,
              name: t.name,
              anzahl: lektionen.length,
              angefangen: staende.filter((x) => x > 0).length,
              prozent: lektionen.length ? Math.round(summe / lektionen.length) : 0,
            }
          }),
        )
        return { fachId: k.fachId, name: k.name, farbe: k.farbe, themen: themen.filter((t) => t.anzahl > 0) }
      }),
    )
    faecher.value = ergebnis.filter((f) => f.themen.length > 0)
    weiter.value = (await api.getZuletzt(kind).catch(() => [])).find((z) => z.id.startsWith('lektion:')) ?? null
  } catch {
    faecher.value = []
    weiter.value = null
    fehler.value = true
  }
  geladen.value = true
}
/* Neu laden, sobald das Kind und seine Kurse bekannt sind */
watch([testSchuelerId, kurse], ([kind]) => void laden(kind), { immediate: true })

/* ---------- Farbe des Fachs ändern (dieselbe Farbe wie bei «Sidequests») ---------- */
const farbeFach = ref<FachMitThemen | null>(null)
const farbeLaeuft = ref(false)
const eigeneFarben = ref<Set<string>>(new Set())
let farbeVorher: KursFarbe | null = null
const setzeFarbe = (fachId: string, farbe: KursFarbe) => {
  faecher.value = faecher.value.map((f) => (f.fachId === fachId ? { ...f, farbe } : f))
  if (farbeFach.value?.fachId === fachId) farbeFach.value = { ...farbeFach.value, farbe }
}
function farbeOeffnen(f: FachMitThemen) {
  farbeVorher = f.farbe
  farbeFach.value = f
}
function farbeAbbrechen() {
  if (farbeFach.value && farbeVorher) setzeFarbe(farbeFach.value.fachId, farbeVorher)
  farbeFach.value = null
}
/** Nach dem Speichern den Stand neu holen, damit «Sidequests» dieselbe Farbe zeigt */
async function startNeu() {
  if (start) start.value = await api.getSchuelerStart(testSchuelerId.value)
}
async function farbeFertig(hex: string) {
  const f = farbeFach.value
  if (!f || farbeLaeuft.value) return
  farbeLaeuft.value = true
  const ok = await kindFachFarbeSetzen(f.fachId, hex)
  farbeLaeuft.value = false
  if (!ok) return farbeAbbrechen()
  eigeneFarben.value.add(f.fachId)
  farbeFach.value = null
  void startNeu().catch(() => undefined)
}
async function farbeStandard() {
  const f = farbeFach.value
  if (!f || farbeLaeuft.value) return
  farbeLaeuft.value = true
  const ok = await kindFachFarbeSetzen(f.fachId, null)
  if (ok) {
    eigeneFarben.value.delete(f.fachId)
    await startNeu().catch(() => undefined)
    const neu = start?.value?.kurse.find((k) => k.fachId === f.fachId)
    if (neu) setzeFarbe(f.fachId, neu.farbe)
  }
  farbeLaeuft.value = false
  if (ok) farbeFach.value = null
}

const lektionenText = (n: number) => (n === 1 ? '1 Lektion' : `${n} Lektionen`)
const alle = computed(() => faecher.value.flatMap((f) => f.themen))
const anzahlLektionen = computed(() => alle.value.reduce((a, t) => a + t.anzahl, 0))
const anzahlAngefangen = computed(() => alle.value.reduce((a, t) => a + t.angefangen, 0))
</script>

<template>
  <div class="lernen">
    <header class="hero farbe-tuerkis">
      <span class="hero__innen"></span>
      <div class="hero__text">
        <h1>Lernen</h1>
        <p>Schritt für Schritt verstehen. Du bestimmst das Tempo.</p>
      </div>
      <div v-if="geladen && anzahlLektionen" class="hero__stand">
        <span class="hero__zahl">{{ anzahlAngefangen }} von {{ anzahlLektionen }}</span>
        <span class="hero__klein">Lektionen angefangen</span>
      </div>
    </header>

    <button v-if="weiter" type="button" class="weiter" :class="farbKlasse(weiter.farbe)" :style="farbStil(weiter.farbe)" @click="router.push(weiter.pfad)">
      <span class="weiter__text">
        <span class="weiter__klein">Weitermachen</span>
        <span class="weiter__titel">{{ weiter.titel }}</span>
        <span class="weiter__unter">{{ weiter.unter }}</span>
      </span>
      <svg class="weiter__pfeil" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
    </button>

    <p v-if="!geladen" class="leise">Wird geladen …</p>
    <div v-else-if="fehler" role="alert" class="leise">
      <p>Die Themen konnten nicht geladen werden.</p>
      <button type="button" class="nochmal" @click="laden(testSchuelerId)">Nochmals versuchen</button>
    </div>
    <p v-else-if="faecher.length === 0" class="leise">Für deine Kurse gibt es noch keine Lektionen.</p>

    <section v-for="f in faecher" :key="f.fachId" class="fach" :class="farbKlasse(f.farbe)" :style="farbStil(f.farbe)" :aria-labelledby="`fach-${f.fachId}`">
      <div class="fach__kopf">
        <h2 :id="`fach-${f.fachId}`"><span class="fach__punkt" aria-hidden="true"></span>{{ f.name }}</h2>
        <button type="button" class="farb-knopf" :aria-label="`Farbe von ${f.name} ändern`" title="Farbe ändern" @click="farbeOeffnen(f)">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.9 1.5-1.9-.3-1 .4-2.1 1.5-2.1H17a4 4 0 0 0 4-4c0-5-4-10-9-10z" /><circle cx="7.5" cy="11" r="1.1" fill="currentColor" /><circle cx="10.5" cy="7" r="1.1" fill="currentColor" /><circle cx="15" cy="7.5" r="1.1" fill="currentColor" /></svg>
        </button>
      </div>
      <div class="kacheln">
        <button v-for="t in f.themen" :key="t.themaId" type="button" class="kurs" @click="router.push(`/schueler/lektionen/${f.fachId}/${t.themaId}`)">
          <span class="kurs__innen"></span>
          <span class="kurs__chip">{{ lektionenText(t.anzahl) }}</span>
          <span class="kurs__mitte">
            <span class="kurs__name">{{ t.name }}</span>
          </span>
          <span class="kurs__unten">
            <span class="kurs__prozent">{{ t.prozent === 0 ? 'Noch nicht angefangen' : `${t.prozent} %` }}</span>
            <span class="balken" role="progressbar" :aria-valuenow="t.prozent" aria-valuemin="0" aria-valuemax="100" :aria-label="`${t.name}: ${t.prozent} Prozent`">
              <span v-if="t.prozent > 0" class="balken__voll" :style="{ width: `calc(${t.prozent}% - 3px)` }"></span>
            </span>
          </span>
        </button>
      </div>
    </section>

    <FachFarbeFenster
      v-if="farbeFach"
      :fach-name="farbeFach.name"
      :farbe="farbeFach.farbe"
      :eigene-farbe="eigeneFarben.has(farbeFach.fachId) || farbeFach.farbe.startsWith('#')"
      :laeuft="farbeLaeuft"
      @live="(hex: string) => setzeFarbe(farbeFach!.fachId, hex as KursFarbe)"
      @fertig="farbeFertig"
      @standard="farbeStandard"
      @zu="farbeAbbrechen"
    />
  </div>
</template>

<style scoped>
.lernen {
  display: flex;
  flex-direction: column;
  gap: 28px;
  padding: 28px 0 56px;
}

.hero {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
  min-height: 190px;
  padding: 28px 44px;
  box-sizing: border-box;
  border-radius: var(--radius-held);
  color: var(--farbe-text-hell);
  background: var(--kachel-glanz), linear-gradient(160deg, var(--k1) 0%, var(--k2) 48%, var(--k3) 100%);
  box-shadow:
    0 0 26px 0 color-mix(in srgb, var(--kg) 30%, transparent),
    0 0 60px -10px color-mix(in srgb, var(--kg) 24%, transparent),
    var(--kachel-schatten-aussen);
}

.hero__innen {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: var(--kachel-schatten-innen);
  pointer-events: none;
}

.hero__text h1 {
  margin: 0;
  font-size: 76px;
  line-height: 1.05;
  font-weight: 700;
  text-shadow: var(--kachel-text-schatten);
}

.hero__text p {
  margin: 8px 0 0;
  font-size: 24px;
  font-weight: 600;
  opacity: 0.95;
  text-shadow: var(--kachel-text-schatten);
}

.hero__stand {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 16px 28px;
  border-radius: var(--radius-held);
  background: rgba(0, 0, 0, 0.2);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18);
}

.hero__zahl {
  font-size: 36px;
  font-weight: 700;
  line-height: 1.1;
}

.hero__klein {
  font-size: 18px;
  font-weight: 600;
  opacity: 0.95;
}

.weiter {
  --akzent: var(--k1);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  padding: 20px 28px;
  border: 0;
  border-left: 8px solid var(--akzent);
  border-radius: var(--radius-held);
  background: var(--flaeche-verlauf);
  box-shadow: 0 0 30px -8px color-mix(in srgb, var(--akzent) 45%, transparent), var(--schatten-karte);
  color: var(--farbe-text);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: transform 0.2s ease, background 0.2s ease;
}

.weiter:hover,
.weiter:focus-visible {
  transform: translateY(-2px);
  background: var(--flaeche-verlauf-hover);
}

.weiter__text {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.weiter__klein {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--akzent);
}

.weiter__titel {
  font-size: 32px;
  font-weight: 700;
  line-height: 1.15;
}

.weiter__unter {
  font-size: 20px;
  color: var(--farbe-text-leise);
}

.weiter__pfeil {
  flex: none;
  color: var(--akzent);
}

.leise {
  margin: 0;
  font-size: 20px;
  color: var(--farbe-text-leise);
}

.nochmal {
  min-height: 44px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--farbe-text-leise);
  font-family: inherit;
  font-size: 18px;
  text-decoration: underline;
  cursor: pointer;
}

.fach {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.fach__kopf {
  display: flex;
  align-items: center;
  gap: 14px;
}

.farb-knopf {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid var(--sammlung-rand);
  background: var(--karte-flaeche);
  color: var(--farbe-text);
  cursor: pointer;
  transition: transform 160ms ease;
}

.farb-knopf:hover {
  transform: translateY(-2px);
}

.farb-knopf:focus-visible {
  outline: 3px solid var(--farbe-fokus);
  outline-offset: 4px;
}

h2 {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
  font-size: 32px;
  font-weight: 700;
}

.fach__punkt {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--k1);
  box-shadow: 0 0 14px 2px color-mix(in srgb, var(--kg) 60%, transparent);
}

.kacheln {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.kurs {
  position: relative;
  height: 250px;
  padding: 0;
  border: 0;
  font-family: inherit;
  cursor: pointer;
  border-radius: var(--radius-kachel);
  overflow: hidden;
  color: var(--farbe-text-hell);
  background: var(--kachel-glanz), linear-gradient(160deg, var(--k1) 0%, var(--k2) 48%, var(--k3) 100%);
  box-shadow:
    0 0 26px 0 color-mix(in srgb, var(--kg) 30%, transparent),
    0 0 60px -10px color-mix(in srgb, var(--kg) 24%, transparent),
    var(--kachel-schatten-aussen);
  transition: transform 0.2s ease, filter 0.2s ease;
}

.kurs:hover,
.kurs:focus-visible {
  transform: translateY(-3px);
  filter: brightness(1.05);
}

.kurs__innen {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: var(--kachel-schatten-innen);
}

.kurs__chip {
  position: absolute;
  top: 20px;
  left: 22px;
  font-size: 18px;
  font-weight: 700;
  text-shadow: var(--kachel-text-schatten);
  opacity: 0.95;
}

.kurs__mitte {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 36px 22px 60px;
  text-align: center;
}

.kurs__name {
  font-size: 38px;
  line-height: 1.12;
  font-weight: 700;
  text-shadow: var(--kachel-text-schatten);
}

.kurs__unten {
  position: absolute;
  left: 22px;
  right: 22px;
  bottom: 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.kurs__prozent {
  font-size: 19px;
  font-weight: 700;
  text-shadow: var(--kachel-text-schatten);
}

.balken {
  position: relative;
  display: block;
  width: 100%;
  height: 10px;
  border-radius: 10px;
  background: var(--balken-leer);
  box-shadow: var(--balken-leer-schatten);
}

.balken__voll {
  position: absolute;
  left: 1.5px;
  top: 1.5px;
  bottom: 1.5px;
  min-width: 10px;
  border-radius: 10px;
  background: var(--balken-voll);
  box-shadow: var(--balken-voll-schatten);
}

@media (max-width: 1100px) {
  .kacheln { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 760px) {
  .lernen { gap: 20px; padding-top: 20px; }
  .hero { min-height: 0; padding: 22px 22px; gap: 16px; }
  .hero__text h1 { font-size: 48px; }
  .hero__text p { font-size: 19px; }
  .hero__stand { align-self: stretch; flex-direction: row; justify-content: center; gap: 10px; padding: 12px 16px; }
  .hero__zahl { font-size: 26px; }
  .hero__klein { font-size: 16px; }
  .weiter { padding: 16px 18px; }
  .weiter__titel { font-size: 26px; }
  .weiter__unter { font-size: 17px; }
  h2 { font-size: 26px; }
  .kacheln { grid-template-columns: 1fr; gap: 16px; }
  .kurs { height: 200px; }
  .kurs__name { font-size: 30px; }
}
</style>

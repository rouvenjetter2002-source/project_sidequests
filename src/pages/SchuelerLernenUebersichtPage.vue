<script setup lang="ts">
/*
  «Lernen»: alle Themen deiner Kurse, zu denen es Lektionen gibt.
  Eigene Seite, getrennt von «Sidequests» (kein Üben, keine Sterne, keine Coins).
*/
import { computed, inject, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { api, lernMaterialienLaden, materialienText, type LernMaterial, farbKlasse, farbStil, kindFachFarbeSetzen, NIVEAUS, type KursFarbe, type ZuletztEintrag, istLernen, mitFachfarbe } from '../api'
import FachFarbeFenster from '../components/schueler/FachFarbeFenster.vue'
import { useAuffrischen } from '../composables/auffrischen'
import { lehrpersonModus, startKey, testSchuelerId } from '../composables/testSchueler'

interface ThemaMitLektionen { themaId: string; name: string; anzahl: number; angefangen: number; prozent: number; materialien: number }
interface FachMitThemen { fachId: string; name: string; farbe: KursFarbe; themen: ThemaMitLektionen[] }

const start = inject(startKey)
const router = useRouter()
const faecher = ref<FachMitThemen[]>([])
const weiter = ref<ZuletztEintrag | null>(null)
/* Immer in der heutigen Farbe des Fachs, auch gleich nach dem Ändern */
const weiterFarbig = computed(() => weiter.value && mitFachfarbe(weiter.value, faecher.value))
const geladen = ref(false)
const fehler = ref(false)
const kurse = computed(() => start?.value?.kurse ?? [])

async function laden(kind: string, leise = false) {
  if (faecher.value.length === 0) geladen.value = false
  fehler.value = false
  try {
    /* Ohne Verbindung fehlen nur die Materialien, die Lektionen gehen trotzdem */
    const [laeufe, materialien] = await Promise.all([api.getLektionLaeufe(kind), lernMaterialienLaden().catch((): LernMaterial[] => [])])
    /* Eine Lektion zeigt den weitesten Stand über alle Niveaus */
    const stand = (lektionId: string) => Math.max(0, ...NIVEAUS.map((n) => laeufe.find((x) => x.lektionId === lektionId && x.niveau === n.id)?.prozent ?? 0))
    const ergebnis = await Promise.all(
      kurse.value.map(async (k) => {
        const fach = await api.getSchuelerFach(kind, k.fachId, 'lernen')
        const themen = await Promise.all(
          (fach?.themen ?? []).map(async (t) => {
            const lektionen = (await api.getLektionen(k.fachId, t.themaId)).filter((l) => !l.ersetzt && (!l.inArbeit || lehrpersonModus.value))
            const staende = lektionen.map((l) => stand(l.id))
            const summe = staende.reduce((a, b) => a + b, 0)
            return {
              themaId: t.themaId,
              name: t.name,
              anzahl: lektionen.length,
              angefangen: staende.filter((x) => x > 0).length,
              prozent: lektionen.length ? Math.round(summe / lektionen.length) : 0,
              materialien: 0,
            }
          }),
        )
        return { fachId: k.fachId, name: k.name, farbe: k.farbe, themen }
      }),
    )
    /* Material der Lehrperson: zählt beim Thema dazu, eigene Themen (und eigene Kurse) kommen als weitere Kacheln */
    for (const m of materialien) {
      let f = ergebnis.find((x) => x.fachId === m.fachId)
      if (!f && m.fachName && m.fachFarbe) ergebnis.push((f = { fachId: m.fachId, name: m.fachName, farbe: m.fachFarbe, themen: [] }))
      let t = f?.themen.find((x) => x.themaId === m.themaId)
      if (f && !t && m.themaName) f.themen.push((t = { themaId: m.themaId, name: m.themaName, anzahl: 0, angefangen: 0, prozent: 0, materialien: 0 }))
      if (t) t.materialien++
    }
    faecher.value = ergebnis.map((f) => ({ ...f, themen: f.themen.filter((t) => t.anzahl || t.materialien) })).filter((f) => f.themen.length)
    weiter.value = (await api.getZuletzt(kind).catch(() => [])).find(istLernen) ?? null
  } catch {
    if (leise && faecher.value.length) return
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

/* Neues Material der Lehrperson erscheint von selbst */
useAuffrischen(() => (farbeFach.value ? undefined : laden(testSchuelerId.value, true)), 30_000)

const lektionenText = (n: number) => (n === 1 ? '1 Lektion' : `${n} Lektionen`)
const alle = computed(() => faecher.value.flatMap((f) => f.themen))
/** Unten auf der Karte: was es gibt und was schon geschafft ist, ohne Prozentzahl */
const standText = (t: ThemaMitLektionen) => (!t.anzahl ? materialienText(t.materialien) : t.prozent >= 100 ? 'Alles geschafft' : t.angefangen === 0 ? lektionenText(t.anzahl) : `${t.angefangen} von ${lektionenText(t.anzahl)} angefangen`)
const anzahlLektionen = computed(() => alle.value.reduce((a, t) => a + t.anzahl, 0))
const anzahlAngefangen = computed(() => alle.value.reduce((a, t) => a + t.angefangen, 0))
</script>

<template>
  <div class="lernen">
    <header class="hero farbe-tuerkis">
            <div class="hero__text">
        <h1>Lernen</h1>
        <p>Schritt für Schritt verstehen. Du bestimmst das Tempo.</p>
      </div>
      <div v-if="geladen && anzahlLektionen" class="hero__stand">
        <span class="hero__zahl">{{ anzahlAngefangen }} von {{ anzahlLektionen }}</span>
        <span class="hero__klein">Lektionen angefangen</span>
      </div>
    </header>

    <button v-if="weiterFarbig" type="button" class="stein weiter" :class="farbKlasse(weiterFarbig.farbe)" :style="farbStil(weiterFarbig.farbe)" @click="router.push(weiterFarbig.pfad)">
      <span class="weiter__text">
        <span class="weiter__klein">{{ anzahlAngefangen ? 'Weitermachen' : 'Zuletzt geöffnet' }}</span>
        <span class="weiter__titel">{{ weiterFarbig.titel }}</span>
        <span class="weiter__unter">{{ weiterFarbig.unter }}</span>
      </span>
      <span class="stein-knopf">Weiter</span>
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
        <button v-for="(t, i) in f.themen" :key="t.themaId" type="button" class="stein thema" :style="{ '--i': i }" @click="router.push(`/schueler/lektionen/${f.fachId}/${t.themaId}`)">
          <span class="stein__feld"><span class="stein__name">{{ t.name }}</span></span>
          <span class="stein__fuss">{{ standText(t) }}</span>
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
  border-radius: var(--stein-radius);
  color: var(--farbe-text-hell);
  background: linear-gradient(var(--stein-winkel), color-mix(in srgb, var(--k1) 45%, var(--k2)) 0 57%, var(--k2) 57.2%);
  box-shadow: 0 var(--stein-kante) 0 color-mix(in srgb, var(--k3) 55%, #000);
}

.hero__text h1 {
  margin: 0;
  font-size: 76px;
  line-height: 1.05;
  font-weight: 700;
  text-shadow: var(--stein-text-schatten);
}

.hero__text p {
  margin: 8px 0 0;
  font-size: 24px;
  font-weight: 600;
  opacity: 0.95;
  text-shadow: var(--stein-text-schatten);
}

.hero__stand {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 16px 28px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--k3) 84%, #000);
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
  flex-direction: row;
  align-items: center;
  gap: 16px;
  padding: 18px 28px;
  cursor: pointer;
}

.weiter__text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.weiter__klein {
  font-size: 16px;
  font-weight: 700;
}

.weiter__titel {
  font-size: 32px;
  font-weight: 700;
  line-height: 1.15;
}

.weiter__unter {
  font-size: 20px;
  font-weight: 600;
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
  border-radius: var(--stein-radius);
  border: 0;
  background: var(--knopf-kopf-flaeche);
  box-shadow: var(--knopf-kopf-schatten);
  color: var(--farbe-text-hell);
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
  border-radius: 4px;
  background: var(--k1);
}

.kacheln {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.thema { min-height: 200px; cursor: pointer; }
.thema .stein__name { font-size: 32px; }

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
  .kacheln { gap: 14px; }
  .thema { min-height: 128px; }
  .thema .stein__name { font-size: 20px; }
}
</style>

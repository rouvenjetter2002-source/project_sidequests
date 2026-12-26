<script setup lang="ts">
/* Modus «Lernen»: die Lektionen eines Themas, gruppiert nach Klasse (1., 2. und 3. Sek). Keine Level. Wenig Text, grosse Kacheln. */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { abschnitteVon, api, lernMaterialienLaden, MATERIAL_ARTNAMEN, materialGesehen, NIVEAUS, PRUEFUNG_BEI_LERNEN, type LernMaterial, type Lektion, type LektionLauf, type SchuelerFach, farbKlasse, farbStil } from '../api'
import { anzahlSchritte } from '../api/lektionen'
import { kachelDauerText, lektionDauerText } from '../api/lernDauer'
import { lehrpersonModus, testSchuelerId } from '../composables/testSchueler'
import MaterialAnsehen from '../components/MaterialAnsehen.vue'
import { useAuffrischen } from '../composables/auffrischen'
import AuswahlPopup from '../components/schueler/AuswahlPopup.vue'
import Krumen from '../components/schueler/Krumen.vue'

const route = useRoute()
const router = useRouter()
const fach = ref<SchuelerFach | null>(null)
const lektionen = ref<Lektion[]>([])
const laeufe = ref<LektionLauf[]>([])
const geladen = ref(false)
const materialien = ref<LernMaterial[]>([])
const zeigen = ref<LernMaterial | null>(null)
const fachId = computed(() => String(route.params.fachId))
const themaId = computed(() => String(route.params.themaId))
const KLASSEN = ['1. Sek', '2. Sek', '3. Sek'] as const

watch(
  [fachId, themaId, testSchuelerId],
  async ([f, t, kind]) => {
    geladen.value = false
    fach.value = await api.getSchuelerFach(kind, f, 'lernen')
    /* Ein bei «Lernen» ausgeschaltetes Thema zeigt keine Lektionen (zum Beispiel über einen alten Link) */
    const aus = !!fach.value && !fach.value.themen.some((x) => x.themaId === t)
    lektionen.value = (aus ? [] : await api.getLektionen(f, t)).filter((l) => !l.ersetzt && (!l.inArbeit || lehrpersonModus.value))
    laeufe.value = await api.getLektionLaeufe(kind)
    /* Ohne Verbindung fehlen nur die Materialien, die Lektionen gehen trotzdem */
    materialien.value = (await lernMaterialienLaden().catch(() => [])).filter((m) => m.fachId === f && m.themaId === t)
    geladen.value = true
    /* Von einem Auftrag her: das Material gleich öffnen. Links brauchen dort noch einen Klick, sonst blockiert der Browser den neuen Tab. */
    const m = materialien.value.find((x) => x.id === route.query.material)
    if (route.query.material) void router.replace({ path: route.path })
    if (!m) return
    zeigen.value = m
    if (!m.url) angesehen(m)
  },
  { immediate: true },
)
/* Neues Material der Lehrperson erscheint von selbst */
useAuffrischen(async () => {
  const [f, t] = [fachId.value, themaId.value]
  const neu = await lernMaterialienLaden()
  if (geladen.value && !zeigen.value && f === fachId.value && t === themaId.value) materialien.value = neu.filter((m) => m.fachId === f && m.themaId === t)
}, 30_000)
const thema = computed(() => fach.value?.themen.find((t) => t.themaId === themaId.value) ?? null)
/** Wie viel Prozent in einem Niveau schon gelöst sind (gespeicherter Stand des Kindes) */
const prozent = (l: Lektion, n: (typeof NIVEAUS)[number]['id']) => laeufe.value.find((x) => x.lektionId === l.id && x.niveau === n)?.prozent ?? 0
/** Die Lektion zeigt den weitesten Stand über alle Niveaus. Für Lektionen gibt es keine Sterne. */
const weitester = (l: Lektion) => Math.max(...NIVEAUS.map((n) => prozent(l, n.id)))
/** Ohne Prozentzahl: Ein Kind sieht nur, ob es angefangen hat oder fertig ist */
const standText = (p: number) => (p >= 100 ? 'Geschafft' : p > 0 ? 'Angefangen' : 'Neu')
/** Pro Klasse ist die nächste Lektion farbig. Was noch nicht dran war, bleibt ruhig. */
const naechste = (liste: Lektion[]) => liste.find((l) => weitester(l) < 100)
/** Die Lektion, bei der gerade das Niveau-Fenster offen ist */
const offen = ref<{ lektion: Lektion; anker: HTMLElement } | null>(null)
const oeffne = (lektion: Lektion, e: MouseEvent) => (offen.value = { lektion, anker: e.currentTarget as HTMLElement })
const starte = (l: Lektion, n: (typeof NIVEAUS)[number]['id']) => {
  offen.value = null
  router.push(`/schueler/lektion/${l.id}/${n}`)
}
/* ---------- Abschlussprüfung: nur in der Ansicht der Lehrperson, Kinder sehen sie erst, wenn sie im Hub gestartet wird ---------- */
const pruefungVon = (klasse: string) => (lehrpersonModus.value ? PRUEFUNG_BEI_LERNEN.find((p) => p.themaId === themaId.value && p.klasse === klasse) : undefined)
const pruefung = ref<{ vorlageId: string; anker: HTMLElement } | null>(null)
const pruefungAnsehen = (niveau: string) => router.push({ path: '/schueler/pruefung/probe', query: { vorlage: pruefung.value?.vorlageId, niveau } })
const gruppen = computed(() => (lektionen.value.length ? KLASSEN.map((k) => ({ klasse: k, lektionen: lektionen.value.filter((l) => l.klasse === k) })) : []))

/* ---------- Material der Lehrperson: nach den Lektionen, vor den Klassen ohne Lektionen ---------- */
const eigenes = computed(() => materialien.value[0]?.themaName ?? null)
const materialGruppen = computed(() => abschnitteVon(materialien.value).map((a) => ({ ...a, titel: a.titel || (eigenes.value ? '' : 'Von deiner Lehrperson') })))
const vorMaterial = computed(() => gruppen.value.filter((g) => g.lektionen.length))
const nachMaterial = computed(() => gruppen.value.filter((g) => !g.lektionen.length))
/** Ein eigener Kurs nur mit Material steht nicht bei den Fächern des Kindes: Name und Farbe kommen dann vom Material */
const kopf = computed(() => {
  const m = materialien.value[0]
  const titel = thema.value?.name ?? m?.themaName
  const name = fach.value?.name ?? m?.fachName
  return titel && name ? { titel, name, farbe: fach.value?.farbe ?? m?.fachFarbe ?? ('tuerkis' as const) } : null
})
function materialOeffnen(m: LernMaterial) {
  if (m.url) window.open(m.url, '_blank', 'noopener,noreferrer')
  else zeigen.value = m
  angesehen(m)
}
function angesehen(m: LernMaterial) {
  m.gesehen = true
  void materialGesehen(m.id).catch(() => undefined)
}
</script>

<template>
  <div v-if="kopf" class="lekt" :class="farbKlasse(kopf.farbe)" :style="farbStil(kopf.farbe)">
    <Krumen kurz :weg="[{ name: 'Lernen', ziel: '/schueler/lernen' }, { name: kopf.name, ziel: '/schueler/lernen' }, { name: kopf.titel }]" />
    <h1>{{ kopf.titel }}</h1>
    <section v-for="g in vorMaterial" :key="g.klasse" class="lekt__gruppe">
      <h2>{{ g.klasse }}</h2>
      <div class="lekt__liste">
        <button v-for="(l, i) in g.lektionen" :key="l.id" type="button" class="stein lekt__kachel" :class="{ 'lekt__kachel--ruhig': weitester(l) === 0 && l !== naechste(g.lektionen) }" :style="{ '--i': i }" @click="oeffne(l, $event)">
          <span class="stein__feld"><span class="stein__oben lekt__oben"><span>Lektion {{ i + 1 }}</span><span class="lekt__dauer">{{ kachelDauerText(l.id, laeufe) }}</span></span><span class="stein__name">{{ l.name }}</span></span>
          <span class="stein__fuss">
            <svg v-if="weitester(l) >= 100" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            {{ standText(weitester(l)) }}
            <span v-if="weitester(l) > 0 && weitester(l) < 100" class="lekt__balken" aria-hidden="true"><span :style="{ width: `${weitester(l)}%` }" /></span>
          </span>
        </button>
        <button v-if="pruefungVon(g.klasse)" type="button" class="stein lekt__kachel lekt__kachel--ruhig" :style="{ '--i': g.lektionen.length }" @click="pruefung = { vorlageId: pruefungVon(g.klasse)!.vorlageId, anker: $event.currentTarget as HTMLElement }">
          <span class="stein__feld"><span class="stein__oben">10 Aufgaben</span><span class="stein__name">Abschluss&shy;prüfung</span></span>
          <span class="stein__fuss">Siehst nur du</span>
        </button>
      </div>
    </section>
    <section v-for="g in materialGruppen" :key="g.titel" class="lekt__gruppe" :aria-label="g.titel || 'Material'">
      <h2 v-if="g.titel">{{ g.titel }}</h2>
      <div class="lekt__liste">
        <button v-for="(m, i) in g.materialien" :key="m.id" type="button" class="stein lekt__kachel" :style="{ '--i': i }" @click="materialOeffnen(m)">
          <span class="stein__feld"><span class="stein__oben">{{ MATERIAL_ARTNAMEN[m.art] }}</span><span class="stein__name">{{ m.name }}</span></span>
          <span class="stein__fuss">{{ m.gesehen ? 'Angesehen' : 'Neu' }}</span>
        </button>
      </div>
    </section>
    <section v-for="g in nachMaterial" :key="g.klasse" class="lekt__gruppe lekt__gruppe--leer">
      <h2>{{ g.klasse }}</h2>
      <p class="lekt__bald">Kommt bald</p>
    </section>
    <p v-if="geladen && !lektionen.length && !materialien.length" class="lekt__bald">Hier gibt es noch nichts.</p>
  </div>
  <MaterialAnsehen v-if="zeigen" :key="zeigen.id" :material="zeigen" @zu="zeigen = null" @geoeffnet="angesehen(zeigen)" />
  <AuswahlPopup v-if="fach && offen" :anker="offen.anker" titel="Niveau wählen" :farbe="farbKlasse(fach.farbe)" :farbe-stil="farbStil(fach.farbe)" @zu="offen = null">
    <button v-for="(n, i) in NIVEAUS" :key="n.id" type="button" class="ap-zeile" @click="starte(offen.lektion, n.id)">
      <span class="ap-sym ap-balken" role="img" :aria-label="`Stufe ${i + 1} von 3`">
        <span v-for="b in 3" :key="b" :class="{ an: b <= i + 1 }" :style="{ height: `${6 + b * 5}px` }" />
      </span>
      <span class="ap-text"><b>{{ n.name }}</b><small>{{ anzahlSchritte(offen.lektion, n.id) }} {{ anzahlSchritte(offen.lektion, n.id) === 1 ? 'Schritt' : 'Schritte' }}<template v-if="lektionDauerText(offen.lektion.id, n.id, prozent(offen.lektion, n.id))"> · {{ lektionDauerText(offen.lektion.id, n.id, prozent(offen.lektion, n.id)) }}</template></small></span>
      <span class="ap-rechts">
        <svg v-if="prozent(offen.lektion, n.id) >= 100" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Fertig"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        <template v-else-if="prozent(offen.lektion, n.id) > 0">Angefangen</template>
      </span>
    </button>
  </AuswahlPopup>
  <AuswahlPopup v-if="fach && pruefung" :anker="pruefung.anker" titel="Prüfung ansehen" :farbe="farbKlasse(fach.farbe)" :farbe-stil="farbStil(fach.farbe)" @zu="pruefung = null">
    <button v-for="(n, i) in NIVEAUS" :key="n.id" type="button" class="ap-zeile" @click="pruefungAnsehen(n.id)">
      <span class="ap-sym ap-balken" role="img" :aria-label="`Stufe ${i + 1} von 3`">
        <span v-for="b in 3" :key="b" :class="{ an: b <= i + 1 }" :style="{ height: `${6 + b * 5}px` }" />
      </span>
      <span class="ap-text"><b>{{ n.name }}</b></span>
    </button>
  </AuswahlPopup>
  <div v-if="geladen && !kopf" class="lekt">
    <h1>{{ lehrpersonModus ? 'Noch nichts zu sehen' : 'Thema nicht gefunden' }}</h1>
    <p v-if="lehrpersonModus" class="lekt__bald">Dieses Thema hat noch kein veröffentlichtes Material. Entwürfe siehst nur du im Lehrer-Hub.</p>
    <Krumen :weg="[{ name: 'Lernen', ziel: '/schueler/lernen' }, { name: 'Nicht gefunden' }]" />
  </div>
</template>

<style scoped>
.lekt { display: flex; flex-direction: column; gap: var(--abstand-5); color: var(--farbe-text-hell); }
button { font-family: inherit; cursor: pointer; }
.lekt h1 { margin: 0; font-size: 50px; line-height: 1; }
.lekt__gruppe { display: flex; flex-direction: column; gap: var(--abstand-3); }
.lekt__gruppe h2 { margin: 0; font-size: 26px; }
.lekt__gruppe--leer { flex-direction: row; align-items: baseline; }
.lekt__liste { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)); gap: 16px; }
.lekt__kachel { min-height: 178px; }
.lekt__oben { display: flex; justify-content: space-between; gap: 8px; }
.lekt__kachel--ruhig .lekt__dauer { color: var(--farbe-text-leise); }
.lekt__kachel--ruhig { background: var(--stein-ruhig); box-shadow: 0 var(--stein-kante) 0 var(--stein-ruhig-kante); }
.lekt__kachel--ruhig .stein__fuss { background: var(--stein-ruhig-kante); color: var(--farbe-text-leise); }
.lekt__balken { flex: 1; height: 9px; margin-left: 8px; border-radius: 5px; overflow: hidden; background: color-mix(in srgb, var(--k3) 55%, #000); }
.lekt__balken span { display: block; height: 100%; border-radius: inherit; background: var(--farbe-text-hell); }
.lekt__kachel .stein__name { padding-top: 26px; }
@media (max-width: 760px) {
  /* Am Handy flache Zeilen: Name links, Stand rechts */
  .lekt h1 { font-size: 32px; }
  .lekt__liste { gap: 14px; }
  .lekt__kachel { flex-direction: row; min-height: 84px; }
  .lekt__kachel .stein__feld { justify-content: center; gap: 3px; padding: 10px 14px; }
  .lekt__kachel .stein__oben { position: static; }
  .lekt__kachel .stein__name { padding-top: 0; font-size: 21px; }
  .lekt__kachel .stein__fuss { width: 122px; justify-content: center; padding: 0 8px; border-radius: 0 var(--stein-radius) var(--stein-radius) 0; }
  .lekt__balken { display: none; }
}
.lekt__bald { margin: 0; font-size: var(--text-normal); color: var(--farbe-text-leise); }
</style>
<style>
/* Schwierigkeit als 1, 2 oder 3 Balken (Teil des Niveau-Fensters) */
.ap-balken { display: flex !important; align-items: flex-end; justify-content: center; gap: 3px; padding-bottom: 8px; box-sizing: border-box; }
.ap-balken span { width: 5px; border-radius: 2px; background: color-mix(in srgb, var(--k1) 35%, transparent); }
.ap-balken span.an { background: var(--k1); }
</style>

<script setup lang="ts">
/* Mix: Das Kind wählt Lernziele aus (nach Themen als Reiter) und übt genau diese. Keine Level, keine Sterne. */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, type MixAuswahl } from '../api'
import { testSchuelerId } from '../composables/testSchueler'
import BruchText from '../components/schueler/BruchText.vue'

const route = useRoute()
const router = useRouter()
const auswahl = ref<MixAuswahl | null>(null)
const geladen = ref(false)
const aktiv = ref('')
const gewaehlt = ref<Set<string>>(new Set())

watch(
  [() => route.params.fachId, testSchuelerId],
  async ([fachId, kind]) => {
    geladen.value = false
    auswahl.value = await api.getMixAuswahl(kind, String(fachId))
    const erstes = auswahl.value?.themen.find((t) => t.ziele.length > 0) ?? auswahl.value?.themen[0]
    aktiv.value = erstes?.themaId ?? ''
    gewaehlt.value = new Set()
    geladen.value = true
  },
  { immediate: true },
)

const thema = computed(() => auswahl.value?.themen.find((t) => t.themaId === aktiv.value) ?? null)
const anzahlGewaehlt = computed(() => gewaehlt.value.size)
const imThema = (themaId: string) => auswahl.value?.themen.find((t) => t.themaId === themaId)?.ziele.filter((z) => gewaehlt.value.has(z.id)).length ?? 0

function umschalten(id: string) {
  const neu = new Set(gewaehlt.value)
  if (neu.has(id)) neu.delete(id)
  else neu.add(id)
  gewaehlt.value = neu
}
function alleImThema(an: boolean) {
  const neu = new Set(gewaehlt.value)
  for (const z of thema.value?.ziele ?? []) {
    if (an) neu.add(z.id)
    else neu.delete(z.id)
  }
  gewaehlt.value = neu
}
function los() {
  if (!auswahl.value || anzahlGewaehlt.value === 0) return
  router.push({ path: `/schueler/aufgabe/${auswahl.value.fachId}/mix`, query: { ziele: [...gewaehlt.value].join(',') } })
}
</script>

<template>
  <div v-if="auswahl" class="mix" :class="`farbe-${auswahl.farbe}`">
    <button type="button" class="zurueck" @click="router.push(`/schueler/kurse/${auswahl.fachId}`)">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M15 5l-7 7 7 7" />
      </svg>
      {{ auswahl.fachName }}
    </button>

    <header class="titel">
      <h1>Mix aus {{ auswahl.fachName }}</h1>
      <p>Wähle aus, was du üben willst. Im Mix gibt es keine Level und keine Sterne, nur Coins.</p>
    </header>

    <div class="reiter" role="tablist" aria-label="Themen">
      <button
        v-for="t in auswahl.themen"
        :key="t.themaId"
        type="button"
        role="tab"
        class="reiter__knopf"
        :class="{ 'reiter__knopf--aktiv': t.themaId === aktiv, 'reiter__knopf--leer': t.ziele.length === 0 }"
        :aria-selected="t.themaId === aktiv"
        @click="aktiv = t.themaId"
      >
        {{ t.name }}
        <span v-if="imThema(t.themaId) > 0" class="reiter__zahl">{{ imThema(t.themaId) }}</span>
      </button>
    </div>

    <section v-if="thema && thema.ziele.length > 0" class="liste" role="tabpanel" :aria-label="thema.name">
      <div class="liste__kopf">
        <span>{{ thema.ziele.length }} Lernziele</span>
        <span class="liste__knoepfe">
          <button type="button" class="klein" @click="alleImThema(true)">Alle</button>
          <button type="button" class="klein" @click="alleImThema(false)">Keine</button>
        </span>
      </div>
      <div class="karten">
        <button
          v-for="z in thema.ziele"
          :key="z.id"
          type="button"
          class="ziel"
          :class="{ 'ziel--an': gewaehlt.has(z.id) }"
          role="checkbox"
          :aria-checked="gewaehlt.has(z.id)"
          @click="umschalten(z.id)"
        >
          <span class="ziel__haken" aria-hidden="true">
            <svg v-if="gewaehlt.has(z.id)" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10" /></svg>
          </span>
          <span class="ziel__text">
            <span class="ziel__name">{{ z.name }}</span>
            <span class="ziel__info">{{ z.stufen }}</span>
            <span class="ziel__vorschau">
              <span class="ziel__vorschau-titel">Das kommt dran:</span>
              <span class="ziel__arten">
                <span v-for="a in z.arten" :key="a" class="ziel__art">{{ a }}</span>
              </span>
              <span v-if="z.beispiel" class="ziel__beispiel"><BruchText :text="z.beispiel" /></span>
            </span>
          </span>
        </button>
      </div>
    </section>
    <section v-else class="leer">
      <p>In diesem Thema gibt es noch keine Aufgaben.</p>
    </section>

    <div class="leiste">
      <span class="leiste__text">{{ anzahlGewaehlt === 0 ? 'Noch nichts gewählt' : anzahlGewaehlt === 1 ? '1 Lernziel gewählt' : `${anzahlGewaehlt} Lernziele gewählt` }}</span>
      <button type="button" class="los" :disabled="anzahlGewaehlt === 0" @click="los">Los</button>
    </div>
  </div>
  <div v-else-if="geladen" class="fehlt">
    <h1>Fach nicht gefunden</h1>
    <button type="button" class="zurueck" @click="router.push('/schueler/kurse')">Alle Kurse</button>
  </div>
</template>

<style scoped>
.mix {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
  min-height: 0;
  color: var(--farbe-text-hell);
}
button { font-family: inherit; cursor: pointer; }

.zurueck {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-1);
  align-self: flex-start;
  padding: 0;
  border: 0;
  background: none;
  font-size: var(--text-alle-kurse);
  font-weight: 600;
  color: var(--farbe-text-leise);
}
.zurueck:hover { color: var(--farbe-text-hell); }

.titel h1 { margin: 0; font-size: var(--text-titel); }
.titel p { margin: var(--abstand-1) 0 0; color: var(--thema-stufe); font-size: var(--text-normal); }

.reiter {
  flex: none;
  display: flex;
  gap: var(--abstand-2);
  overflow-x: auto;
  padding-bottom: var(--abstand-1);
}
.reiter__knopf {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  padding: var(--abstand-2) var(--abstand-4);
  border-radius: var(--radius-rund);
  border: 2px solid var(--thema-rand);
  background: var(--thema-flaeche);
  color: var(--farbe-text-hell);
  font-size: var(--text-normal);
  font-weight: 600;
}
.reiter__knopf--aktiv { border-color: var(--k1); box-shadow: 0 0 0 2px var(--k1); }
.reiter__knopf--leer { opacity: 0.55; }
.reiter__zahl {
  min-width: 22px;
  padding: 0 var(--abstand-1);
  border-radius: var(--radius-rund);
  background: var(--k1);
  color: var(--farbe-text-hell);
  font-size: var(--text-klein);
  text-align: center;
}

.liste__kopf { display: flex; justify-content: space-between; align-items: center; color: var(--thema-stufe); font-size: var(--text-normal); margin-bottom: var(--abstand-2); }
.liste__knoepfe { display: flex; gap: var(--abstand-2); }
.klein {
  padding: var(--abstand-1) var(--abstand-3);
  border-radius: var(--radius-klein);
  border: 2px solid var(--thema-rand);
  background: var(--thema-flaeche);
  color: var(--farbe-text-hell);
  font-size: var(--text-klein);
  font-weight: 600;
}

.karten { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: var(--abstand-3); }
.ziel {
  display: flex;
  align-items: flex-start;
  gap: var(--abstand-3);
  padding: var(--abstand-4);
  border-radius: var(--radius-gross);
  border: 2px solid var(--thema-rand);
  background: var(--thema-flaeche);
  box-shadow: var(--thema-schatten);
  color: var(--farbe-text-hell);
  text-align: left;
  min-width: 0;
}
.ziel--an { border-color: var(--k1); box-shadow: 0 0 0 2px var(--k1); }
.ziel__haken {
  flex: none;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-klein);
  border: 2px solid var(--thema-rand);
}
.ziel--an .ziel__haken { background: var(--k1); border-color: var(--k1); }
.ziel__text { display: flex; flex-direction: column; gap: var(--abstand-1); min-width: 0; }
.ziel__name { font-size: var(--text-gross); font-weight: 700; overflow-wrap: anywhere; }
.ziel__info { font-size: var(--text-klein); color: var(--thema-stufe); }
.ziel__vorschau { display: flex; flex-direction: column; gap: var(--abstand-1); margin-top: var(--abstand-2); padding-top: var(--abstand-2); border-top: 1px solid var(--thema-rand); }
.ziel__vorschau-titel { font-size: var(--text-klein); color: var(--thema-stufe); font-weight: 600; }
.ziel__arten { display: flex; flex-wrap: wrap; gap: var(--abstand-1); }
.ziel__art { padding: 2px var(--abstand-2); border-radius: var(--radius-rund); border: 1px solid var(--thema-rand); font-size: var(--text-klein); color: var(--farbe-text-leise); }
.ziel__beispiel { font-style: italic; font-size: var(--text-normal); color: var(--farbe-text-leise); overflow-wrap: anywhere; }

.leer { padding: var(--abstand-6) 0; color: var(--thema-stufe); text-align: center; }

.leiste {
  position: sticky;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-3);
  padding: var(--abstand-3) var(--abstand-4);
  border-radius: var(--radius-gross);
  border: 2px solid var(--thema-rand);
  background: var(--thema-flaeche);
}
.leiste__text { font-size: var(--text-normal); font-weight: 600; }
.los {
  padding: var(--abstand-3) var(--abstand-6);
  border: 0;
  border-radius: var(--radius-rund);
  background: linear-gradient(180deg, var(--kurs-gold-1), var(--kurs-gold-2));
  color: var(--kurs-gold-3);
  font-size: var(--text-gross);
  font-weight: 800;
}
.los:disabled { opacity: 0.4; cursor: not-allowed; }

.fehlt { display: flex; flex-direction: column; gap: var(--abstand-3); align-items: flex-start; }
</style>

<style>
/* Auf dem Handy liegt unten das Menü: die Leiste «Los» sitzt darüber */
.aussen--handy .mix .leiste { bottom: calc(var(--hoehe-menue-handy) + var(--abstand-3) + env(safe-area-inset-bottom)); }
</style>

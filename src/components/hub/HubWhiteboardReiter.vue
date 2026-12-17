<script setup lang="ts">
/* Reiter «Whiteboard»: Liste der Blätter einer Klasse und das offene Blatt (?blatt=…). Speichert von selbst. */
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import { useRoute, useRouter } from "vue-router";
import AppIcon from "../../icons/AppIcon.vue";
import AppButton from "../ui/AppButton.vue";
import AppLeer from "../ui/AppLeer.vue";
import HubWhiteboard from "./HubWhiteboard.vue";
import {
  BLATT_NAME_MAX,
  HINTERGRUND_NAME,
  neuerBlattName,
  tafelBlaetterLaden,
  tafelBlattAnlegen,
  tafelBlattLaden,
  tafelBlattLoeschen,
  tafelBlattSpeichern,
  tagText,
  uhrzeit,
  type HubKlasse,
  type TafelBlatt,
  type TafelBlattKurz,
  type TafelHintergrund,
  type TafelTeil,
} from "../../api";

const props = defineProps<{ klasse: HubKlasse }>();
const route = useRoute();
const router = useRouter();

const wurzel = ref<HTMLElement | null>(null);
const blattId = computed(() =>
  typeof route.query.blatt === "string" ? route.query.blatt : "",
);

/* ---------- Liste ---------- */
const blaetter = ref<TafelBlattKurz[]>([]);
const laedt = ref(true);
const fehler = ref("");
const loeschenId = ref("");
const legtAn = ref(false);

async function listeLaden() {
  laedt.value = true;
  fehler.value = "";
  try {
    blaetter.value = await tafelBlaetterLaden(props.klasse.id);
  } catch (e) {
    fehler.value =
      e instanceof Error
        ? e.message
        : "Die Blätter konnten nicht geladen werden.";
  } finally {
    laedt.value = false;
  }
}

function oeffnen(id: string) {
  router.push({ query: { ...route.query, blatt: id } });
}

async function neuesBlatt() {
  if (legtAn.value) return;
  legtAn.value = true;
  fehler.value = "";
  try {
    const b = await tafelBlattAnlegen(
      props.klasse.id,
      neuerBlattName(blaetter.value.map((x) => x.name)),
    );
    blaetter.value.unshift(b);
    oeffnen(b.id);
  } catch (e) {
    fehler.value =
      e instanceof Error
        ? e.message
        : "Das Blatt konnte nicht angelegt werden.";
  } finally {
    legtAn.value = false;
  }
}

async function loeschen(id: string) {
  fehler.value = "";
  try {
    await tafelBlattLoeschen(id);
    blaetter.value = blaetter.value.filter((b) => b.id !== id);
  } catch (e) {
    fehler.value =
      e instanceof Error
        ? e.message
        : "Das Blatt konnte nicht gelöscht werden.";
  } finally {
    loeschenId.value = "";
  }
}

const geaendertText = (iso: string) => `${tagText(iso)}, ${uhrzeit(iso)}`;

/* ---------- Offenes Blatt ---------- */
const blatt = ref<TafelBlatt | null>(null);
const teile = ref<TafelTeil[]>([]);
const hintergrund = ref<TafelHintergrund>("leer");
const name = ref("");
const blattLaedt = ref(false);
type Stand = "gespeichert" | "speichert" | "offen" | "fehler";
const stand = ref<Stand>("gespeichert");
let zeitgeber: ReturnType<typeof setTimeout> | undefined;
let ausstehend: {
  name?: string;
  hintergrund?: TafelHintergrund;
  teile?: TafelTeil[];
} = {};
let laeuft: Promise<void> | null = null;
/* Beim Laden eines Blattes nicht gleich wieder speichern */
let stumm = false;

async function speichernJetzt() {
  clearTimeout(zeitgeber);
  if (laeuft) await laeuft;
  const id = blatt.value?.id;
  if (!id || !Object.keys(ausstehend).length) return;
  const aenderung = ausstehend;
  ausstehend = {};
  stand.value = "speichert";
  laeuft = tafelBlattSpeichern(id, aenderung)
    .then(() => {
      if (!Object.keys(ausstehend).length) stand.value = "gespeichert";
      const eintrag = blaetter.value.find((b) => b.id === id);
      if (eintrag) {
        if (aenderung.name !== undefined)
          eintrag.name = aenderung.name.trim() || eintrag.name;
        if (aenderung.hintergrund) eintrag.hintergrund = aenderung.hintergrund;
        eintrag.geaendertAm = new Date().toISOString();
      }
    })
    .catch(() => {
      // Nicht verlieren: beim nächsten Versuch nochmals mitschicken
      ausstehend = { ...aenderung, ...ausstehend };
      stand.value = "fehler";
    })
    .finally(() => {
      laeuft = null;
    });
  await laeuft;
}

function spaeterSpeichern(aenderung: typeof ausstehend) {
  if (!blatt.value || stumm) return;
  ausstehend = { ...ausstehend, ...aenderung };
  stand.value = "offen";
  clearTimeout(zeitgeber);
  zeitgeber = setTimeout(speichernJetzt, 1000);
}

watch(teile, (t) => spaeterSpeichern({ teile: t }));
watch(hintergrund, (h) => spaeterSpeichern({ hintergrund: h }));

function nameFertig() {
  const n = name.value.replace(/\s+/g, " ").trim();
  if (!blatt.value) return;
  if (!n) {
    name.value = blatt.value.name;
    return;
  }
  if (n === blatt.value.name) return;
  blatt.value.name = n;
  name.value = n;
  spaeterSpeichern({ name: n });
}

watch(
  blattId,
  async (id, altId) => {
    if (altId) await speichernJetzt();
    blatt.value = null;
    if (!id) {
      if (!blaetter.value.length || altId) await listeLaden();
      return;
    }
    blattLaedt.value = true;
    fehler.value = "";
    try {
      const b = await tafelBlattLaden(id);
      blatt.value = b;
      if (b) {
        // Erst die Werte setzen, dann das Speichern wieder freigeben
        stumm = true;
        teile.value = b.teile;
        hintergrund.value = b.hintergrund;
        name.value = b.name;
        await nextTick();
        stumm = false;
        stand.value = "gespeichert";
      }
    } catch (e) {
      fehler.value =
        e instanceof Error
          ? e.message
          : "Das Blatt konnte nicht geladen werden.";
    } finally {
      blattLaedt.value = false;
    }
    if (blatt.value) {
      // Die Zeichenfläche ganz zeigen: Werkzeugleiste oben am Fenster
      await nextTick();
      wurzel.value?.scrollIntoView({ block: "start" });
    }
  },
  { immediate: true },
);

const STAND_TEXT: Record<Stand, string> = {
  gespeichert: "Gespeichert",
  speichert: "Speichert …",
  offen: "Speichert …",
  fehler: "Nicht gespeichert",
};

function zurueck() {
  const { blatt: _weg, ...rest } = route.query;
  router.push({ query: rest });
}

function vorVerlassen(e: BeforeUnloadEvent) {
  if (stand.value === "gespeichert") return;
  void speichernJetzt();
  e.preventDefault();
}
onMounted(() => window.addEventListener("beforeunload", vorVerlassen));
onBeforeUnmount(() => {
  window.removeEventListener("beforeunload", vorVerlassen);
  void speichernJetzt();
});
</script>

<template>
  <div ref="wurzel" class="tafelreiter">
    <p v-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>

    <!-- Ein Blatt ist offen -->
    <template v-if="blattId">
      <p v-if="blattLaedt" class="leise">Blatt wird geladen …</p>
      <AppLeer
        v-else-if="!blatt && !fehler"
        icon="tafel"
        titel="Dieses Blatt gibt es nicht mehr."
      >
        <AppButton
          text="Alle Blätter"
          variante="sekundaer"
          icon="winkel-links"
          @click="zurueck"
        />
      </AppLeer>
      <template v-else-if="blatt">
        <div class="blattkopf">
          <button
            type="button"
            class="blattkopf__zurueck"
            title="Alle Blätter"
            aria-label="Alle Blätter"
            @click="zurueck"
          >
            <AppIcon name="winkel-links" :size="20" />
          </button>
          <input
            v-model="name"
            class="blattkopf__name"
            :maxlength="BLATT_NAME_MAX"
            aria-label="Name des Blattes"
            @blur="nameFertig"
            @keydown.enter="($event.target as HTMLInputElement).blur()"
          />
          <span class="stand" :class="`stand--${stand}`" role="status">
            <AppIcon
              :name="
                stand === 'fehler'
                  ? 'warnung'
                  : stand === 'gespeichert'
                    ? 'haken'
                    : 'uhr'
              "
              :size="14"
            />
            {{ STAND_TEXT[stand] }}
          </span>
          <button
            v-if="stand === 'fehler'"
            type="button"
            class="stand__nochmal"
            @click="speichernJetzt"
          >
            Nochmals
          </button>
        </div>
        <HubWhiteboard
          v-model:teile="teile"
          v-model:hintergrund="hintergrund"
        />
      </template>
    </template>

    <!-- Liste der Blätter -->
    <template v-else>
      <div class="kopf">
        <p class="kopf__text">
          Zeichne am Beamer, zum Beispiel um Fehler zu besprechen. Nur du siehst
          die Blätter, die Kinder nicht.
        </p>
        <AppButton
          text="Neues Blatt"
          icon="plus"
          :gesperrt="legtAn"
          @click="neuesBlatt"
        />
      </div>

      <p v-if="laedt" class="leise">Blätter werden geladen …</p>
      <AppLeer
        v-else-if="!blaetter.length && !fehler"
        icon="tafel"
        titel="Noch keine Blätter"
        text="Lege ein Blatt an und zeichne mit Stift, Text und Radierer. Alles wird von selbst gespeichert."
      />
      <ul v-else class="liste">
        <li v-for="b in blaetter" :key="b.id" class="blatt">
          <button type="button" class="blatt__oeffnen" @click="oeffnen(b.id)">
            <span
              class="blatt__bild"
              :class="`blatt__bild--${b.hintergrund}`"
              aria-hidden="true"
            >
              <AppIcon
                v-if="b.hintergrund === 'leer'"
                name="tafel"
                :size="28"
              />
            </span>
            <span class="blatt__text">
              <span class="blatt__name">{{ b.name }}</span>
              <span class="blatt__info"
                >{{ HINTERGRUND_NAME[b.hintergrund] }} ·
                {{ geaendertText(b.geaendertAm) }}</span
              >
            </span>
          </button>
          <div v-if="loeschenId === b.id" class="blatt__frage">
            <span>Löschen?</span>
            <button type="button" class="blatt__ja" @click="loeschen(b.id)">
              Ja, löschen
            </button>
            <button type="button" class="blatt__nein" @click="loeschenId = ''">
              Nein
            </button>
          </div>
          <button
            v-else
            type="button"
            class="blatt__loeschen"
            :aria-label="`${b.name} löschen`"
            title="Löschen"
            @click="loeschenId = b.id"
          >
            <AppIcon name="papierkorb" :size="18" />
          </button>
        </li>
      </ul>
    </template>
  </div>
</template>

<style scoped>
.tafelreiter {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
  /* Beim Öffnen eines Blattes nicht unter dem Seitenkopf verschwinden */
  scroll-margin-top: calc(var(--hoehe-kopf) + var(--abstand-3));
}

.meldung {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  margin: 0;
  color: var(--farbe-fehler);
  font-weight: var(--gewicht-halbfett);
}

.leise {
  margin: 0;
  color: var(--farbe-text-leise);
}

.kopf {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-3);
}

.kopf__text {
  max-width: 40rem;
  margin: 0;
  color: var(--farbe-text-leise);
}

.liste {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: var(--abstand-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.blatt {
  position: relative;
  display: flex;
  flex-direction: column;
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-gross);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
  overflow: hidden;
}

.blatt:hover {
  border-color: var(--farbe-akzent);
}

.blatt__oeffnen {
  display: flex;
  flex-direction: column;
  gap: 0;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  text-align: left;
  font: inherit;
  cursor: pointer;
}

.blatt__oeffnen:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: calc(-1 * var(--abstand-1));
}

.blatt__bild {
  display: grid;
  place-items: center;
  aspect-ratio: 16 / 9;
  color: var(--tafel-linie-stark);
  background-color: var(--tafel-flaeche);
}

.blatt__bild--karo,
.blatt__bild--koordinaten {
  background-image:
    linear-gradient(
      var(--tafel-linie) var(--linie-duenn),
      transparent var(--linie-duenn)
    ),
    linear-gradient(
      90deg,
      var(--tafel-linie) var(--linie-duenn),
      transparent var(--linie-duenn)
    );
  background-size: var(--abstand-3) var(--abstand-3);
}

.blatt__bild--koordinaten {
  background-image:
    linear-gradient(var(--tafel-achse), var(--tafel-achse)),
    linear-gradient(var(--tafel-achse), var(--tafel-achse)),
    linear-gradient(
      var(--tafel-linie) var(--linie-duenn),
      transparent var(--linie-duenn)
    ),
    linear-gradient(
      90deg,
      var(--tafel-linie) var(--linie-duenn),
      transparent var(--linie-duenn)
    );
  background-size:
    100% var(--linie-mittel),
    var(--linie-mittel) 100%,
    var(--abstand-3) var(--abstand-3),
    var(--abstand-3) var(--abstand-3);
  background-position:
    0 50%,
    50% 0,
    0 0,
    0 0;
  background-repeat: no-repeat, no-repeat, repeat, repeat;
}

.blatt__bild--zahlenstrahl {
  background-image: linear-gradient(var(--tafel-achse), var(--tafel-achse));
  background-size: 80% var(--linie-mittel);
  background-position: 50% 50%;
  background-repeat: no-repeat;
}

.blatt__text {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-1);
  padding: var(--abstand-3) var(--abstand-4);
  padding-right: calc(var(--abstand-4) + var(--hoehe-bedienelement));
  border-top: var(--linie-duenn) solid var(--farbe-rand-sanft);
}

.blatt__name {
  font-weight: var(--gewicht-halbfett);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.blatt__info {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.blatt__loeschen {
  position: absolute;
  right: var(--abstand-2);
  bottom: var(--abstand-2);
  display: grid;
  place-items: center;
  width: var(--hoehe-bedienelement);
  height: var(--hoehe-bedienelement);
  border: 0;
  border-radius: var(--radius);
  background: none;
  color: var(--farbe-text-leise);
  cursor: pointer;
}

.blatt__loeschen:hover {
  color: var(--farbe-fehler);
  background: var(--farbe-flaeche-hover);
}

.blatt__frage {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  padding: 0 var(--abstand-4) var(--abstand-3);
  font-size: var(--text-klein);
}

.blatt__ja,
.blatt__nein {
  min-height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-rund);
  background: none;
  color: inherit;
  font: inherit;
  font-weight: var(--gewicht-halbfett);
  cursor: pointer;
}

.blatt__ja {
  border-color: var(--farbe-fehler);
  color: var(--farbe-fehler);
}

/* Kopf im offenen Blatt (in der Werkzeugleiste) */
.blattkopf {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  min-width: 0;
}

.blattkopf__zurueck {
  display: grid;
  place-items: center;
  width: var(--tafel-knopf);
  height: var(--tafel-knopf);
  border: 0;
  border-radius: var(--radius);
  background: none;
  color: inherit;
  cursor: pointer;
}

.blattkopf__zurueck:hover {
  background: var(--farbe-flaeche-hover);
}

.blattkopf__name {
  width: 12rem;
  min-width: 0;
  min-height: var(--tafel-knopf);
  padding: 0 var(--abstand-2);
  border: var(--linie-duenn) solid transparent;
  border-radius: var(--radius);
  background: none;
  color: inherit;
  font: inherit;
  font-weight: var(--gewicht-halbfett);
}

.blattkopf__name:hover,
.blattkopf__name:focus {
  border-color: var(--farbe-rand-sanft);
}

.stand {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-1);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  white-space: nowrap;
}

.stand--fehler {
  color: var(--farbe-fehler);
  font-weight: var(--gewicht-halbfett);
}

.stand__nochmal {
  border: 0;
  background: none;
  color: var(--farbe-akzent);
  font: inherit;
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  text-decoration: underline;
  cursor: pointer;
}
</style>

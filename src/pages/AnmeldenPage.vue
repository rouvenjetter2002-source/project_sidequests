<script setup lang="ts">
/* Anmeldung der Kinder: Klassen-Code -> eigenen Namen antippen -> Passwort. Oder direkt mit Benutzername. */
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/ui/AppButton.vue'
import AppInput from '../components/ui/AppInput.vue'
import AppIcon from '../icons/AppIcon.vue'
import LogoMarke from '../components/schueler/LogoMarke.vue'
import { aktuellesKind, codeBereinigen, eindeutigeNamen, klasseZumCode, meldeKindAn, namenVorschlaege, type KlasseZumCode, type KlassenKind } from '../api'

const router = useRouter()

type Schritt = 'code' | 'name' | 'passwort' | 'benutzername'
const schritt = ref<Schritt>('code')
const laeuft = ref(false)
const fehler = ref('')
const karte = ref<HTMLElement | null>(null)

/* Den zuletzt benutzten Code merken (praktisch an Schulcomputern) */
const GEMERKT = 'sidequests-letzter-klassencode'
function leseCode(): string {
  try {
    return localStorage.getItem(GEMERKT) ?? ''
  } catch {
    return ''
  }
}

/* Ein Link mit ?code=K7F3QA geht direkt zur Namenswahl dieser Klasse */
const route = useRoute()
const ausLink = typeof route.query.code === 'string' ? codeBereinigen(route.query.code) : ''
const code = ref(ausLink.length === 6 ? ausLink : leseCode())
const klasse = ref<KlasseZumCode | null>(null)
const kind = ref<KlassenKind | null>(null)
const passwort = ref('')
const benutzername = ref('')
/** Was das Kind bei «Wer bist du?» eintippt */
const suche = ref('')

onMounted(async () => {
  /* Schon angemeldet? Dann direkt weiter */
  try {
    if (await aktuellesKind()) {
      await router.replace('/schueler')
      return
    }
  } catch {
    /* keine Verbindung: Anmeldeseite trotzdem zeigen */
  }
  /* Der Code ist schon bekannt (zuletzt benutzt oder aus einem Link): gleich zur Namenswahl.
     Klappt das nicht, bleibt die Code-Eingabe stehen, ohne Fehlermeldung. */
  if (codeBereinigen(code.value).length === 6) {
    await codePruefen()
    if (schritt.value === 'code') fehler.value = ''
  }
})

async function gehe(neu: Schritt) {
  schritt.value = neu
  fehler.value = ''
  await nextTick()
  karte.value?.querySelector<HTMLElement>('input, .name-knopf')?.focus()
}

async function codePruefen() {
  fehler.value = ''
  if (codeBereinigen(code.value).length !== 6) {
    fehler.value = 'Der Klassen-Code hat 6 Zeichen, zum Beispiel K7F3QA.'
    return
  }
  if (laeuft.value) return
  laeuft.value = true
  try {
    const gefunden = await klasseZumCode(code.value)
    if (!gefunden) {
      fehler.value = 'Diesen Code gibt es nicht. Prüfe ihn nochmals.'
      return
    }
    klasse.value = gefunden
    suche.value = ''
    code.value = codeBereinigen(code.value)
    try {
      localStorage.setItem(GEMERKT, code.value)
    } catch {
      /* ohne Speicher geht es auch */
    }
    await gehe('name')
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}

/** Kürzester eindeutiger Name jedes Kindes: «Mia», bei gleichen Vornamen «Julian G.» oder «Julian We.» */
const kurzNamen = computed(() => {
  const kinder = klasse.value?.kinder ?? []
  const namen = eindeutigeNamen(kinder)
  return new Map(kinder.map((k, i) => [k.benutzername, namen[i] ?? k.vorname]))
})
const kurzName = (k: KlassenKind) => kurzNamen.value.get(k.benutzername) ?? k.vorname
/** Bleibt ein Name trotzdem doppelt (gleiche Buchstaben), hilft der Benutzername */
const doppelteNamen = computed(() => {
  const anzahl = new Map<string, number>()
  for (const name of kurzNamen.value.values()) anzahl.set(name, (anzahl.get(name) ?? 0) + 1)
  return new Set([...anzahl].filter(([, n]) => n > 1).map(([name]) => name))
})

/** Passende Namen zur Eingabe (erst ab dem ersten Buchstaben) */
const vorschlaege = computed(() => namenVorschlaege(klasse.value?.kinder ?? [], suche.value))

/** Enter im Suchfeld: weiter, wenn genau ein Name passt */
function sucheAbschicken() {
  const [erster] = vorschlaege.value
  if (vorschlaege.value.length === 1 && erster) waehle(erster)
}

function waehle(k: KlassenKind) {
  kind.value = k
  passwort.value = ''
  gehe('passwort')
}

async function anmelden(name: string) {
  fehler.value = ''
  if (!passwort.value) {
    fehler.value = 'Bitte gib dein Passwort ein.'
    return
  }
  if (laeuft.value) return
  laeuft.value = true
  try {
    await meldeKindAn(name, passwort.value)
    await router.push('/schueler')
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}
</script>

<template>
  <main class="konto-seite" data-thema="schueler">
    <section ref="karte" class="konto-karte">
      <div class="marke">
        <LogoMarke :size="34" />
        <span>Sidequests</span>
      </div>

      <!-- 1. Klassen-Code -->
      <template v-if="schritt === 'code'">
        <h1>Anmelden</h1>
        <p class="leise">Gib den Code deiner Klasse ein. Du bekommst ihn von deiner Lehrperson.</p>
        <form class="formular" novalidate @submit.prevent="codePruefen">
          <AppInput v-model="code" label="Klassen-Code" platzhalter="z. B. K7F3QA" autocomplete="off" pflicht />
          <p v-if="fehler" class="meldung" role="alert">
            <AppIcon name="warnung" :size="18" />
            {{ fehler }}
          </p>
          <AppButton :text="laeuft ? 'Einen Moment …' : 'Weiter'" icon="pfeil-rechts" icon-rechts typ="submit" :gesperrt="laeuft" />
        </form>
        <p class="wechsel">
          <button type="button" class="textknopf" @click="gehe('benutzername')">Mit Benutzername anmelden</button>
        </p>
      </template>

      <!-- 2. Eigenen Namen antippen -->
      <template v-else-if="schritt === 'name' && klasse">
        <button type="button" class="zurueck" @click="gehe('code')">
          <AppIcon name="winkel-links" :size="18" />
          Anderer Code
        </button>
        <h1>Wer bist du?</h1>
        <p class="leise">Klasse {{ klasse.name }}</p>
        <p v-if="klasse.kinder.length === 0" class="leer">In dieser Klasse gibt es noch keine Kinder.</p>
        <template v-else>
          <form class="formular" novalidate @submit.prevent="sucheAbschicken">
            <AppInput v-model="suche" label="Dein Vorname" platzhalter="Tippe die ersten Buchstaben" autocomplete="off" />
          </form>
          <ul v-if="vorschlaege.length" class="namen" aria-label="Passende Namen">
            <li v-for="k in vorschlaege" :key="k.benutzername">
              <button type="button" class="name-knopf" @click="waehle(k)">
                <span class="name-knopf__name">{{ kurzName(k) }}</span>
                <span v-if="doppelteNamen.has(kurzName(k))" class="name-knopf__zusatz">{{ k.benutzername }}</span>
              </button>
            </li>
          </ul>
          <p v-else-if="suche.trim()" class="leer" role="status">Diesen Namen gibt es in der Klasse nicht. Prüfe, ob du richtig geschrieben hast.</p>
        </template>
      </template>

      <!-- 3. Passwort -->
      <template v-else-if="schritt === 'passwort' && kind">
        <button type="button" class="zurueck" @click="gehe('name')">
          <AppIcon name="winkel-links" :size="18" />
          Das bin ich nicht
        </button>
        <h1>Hallo {{ kind.vorname }}</h1>
        <form class="formular" novalidate @submit.prevent="anmelden(kind.benutzername)">
          <AppInput v-model="passwort" label="Passwort" typ="password" autocomplete="current-password" pflicht />
          <p v-if="fehler" class="meldung" role="alert">
            <AppIcon name="warnung" :size="18" />
            {{ fehler }}
          </p>
          <AppButton :text="laeuft ? 'Einen Moment …' : 'Los geht\'s'" typ="submit" :gesperrt="laeuft" />
        </form>
        <p class="leise klein">Passwort vergessen? Frag deine Lehrperson nach einem neuen.</p>
      </template>

      <!-- Direkt mit Benutzername -->
      <template v-else-if="schritt === 'benutzername'">
        <button type="button" class="zurueck" @click="gehe('code')">
          <AppIcon name="winkel-links" :size="18" />
          Mit Klassen-Code anmelden
        </button>
        <h1>Anmelden</h1>
        <form class="formular" novalidate @submit.prevent="anmelden(benutzername)">
          <AppInput v-model="benutzername" label="Benutzername" platzhalter="z. B. simon.p" autocomplete="username" pflicht />
          <AppInput v-model="passwort" label="Passwort" typ="password" autocomplete="current-password" pflicht />
          <p v-if="fehler" class="meldung" role="alert">
            <AppIcon name="warnung" :size="18" />
            {{ fehler }}
          </p>
          <AppButton :text="laeuft ? 'Einen Moment …' : 'Los geht\'s'" typ="submit" :gesperrt="laeuft" />
        </form>
      </template>

      <p class="fuss klein">
        <RouterLink to="/lehrperson/anmelden">Für Lehrpersonen</RouterLink>
      </p>
    </section>
  </main>
</template>

<style scoped src="./konto-seite.css"></style>

<style scoped>
/* Gleicher Stil wie die Kinderseite. Die Anmeldung der Lehrpersonen bleibt ruhig (konto-seite.css). */
.konto-seite { background: var(--farbe-seite); color: var(--farbe-text); }
.konto-karte { border: 0; border-radius: var(--stein-radius); background: var(--karte-flaeche); box-shadow: var(--karte-schatten); }
.konto-karte :deep(.knopf--primaer) { min-height: 52px; border: 0; border-radius: var(--stein-radius); background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font-size: 20px; font-weight: 700; }
.konto-karte :deep(.feld__eingabe) { min-height: 52px; border: 2px solid var(--karte-rand); border-radius: var(--stein-radius); font-size: 20px; }

.marke {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  margin-bottom: var(--abstand-5);
  font-size: var(--text-titel);
  font-weight: var(--gewicht-fett);
}

.klein {
  font-size: var(--text-klein);
}

.textknopf,
.zurueck {
  border: 0;
  padding: 0;
  background: none;
  color: var(--farbe-akzent);
  font: inherit;
  cursor: pointer;
}

.textknopf {
  min-height: var(--hoehe-bedienelement);
  text-decoration: underline;
}

.zurueck {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-1);
  min-height: var(--hoehe-bedienelement);
  margin-bottom: var(--abstand-2);
  color: var(--farbe-text-leise);
  font-weight: var(--gewicht-halbfett);
}

.zurueck:hover {
  color: var(--farbe-text);
}

.leer {
  margin-top: var(--abstand-5);
  color: var(--farbe-text-leise);
}

.namen {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  margin: var(--abstand-4) 0 0;
  padding: 0;
  list-style: none;
}

.name-knopf {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  width: 100%;
  min-height: var(--hoehe-bedienelement);
  padding: var(--abstand-3) var(--abstand-4);
  border: 0;
  border-radius: var(--stein-radius);
  background: var(--knopf-kopf-flaeche);
  box-shadow: var(--knopf-kopf-schatten);
  color: var(--farbe-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.name-knopf:hover {
  filter: brightness(1.12);
}

.name-knopf:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.name-knopf__name {
  font-size: var(--text-gross);
  font-weight: var(--gewicht-halbfett);
}

.name-knopf__zusatz {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.fuss {
  margin: var(--abstand-6) 0 0;
  color: var(--farbe-text-leise);
  text-align: center;
}
</style>

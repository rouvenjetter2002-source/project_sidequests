<script setup lang="ts">
import ChatPost from "../components/ChatPost.vue"
/* Rahmen des neuen Lehrer-Hubs: Kopfzeile mit Logo, Menü, Hilfe und Abmelden */
import { computed, ref } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import AppIcon from '../icons/AppIcon.vue'
import AppModal from '../components/ui/AppModal.vue'
import LogoMarke from '../components/schueler/LogoMarke.vue'
import { meldeLehrpersonAb } from '../api'

const route = useRoute()
const router = useRouter()

const menu = [
  { id: 'klassen', label: 'Klassen', to: '/lehrperson' },
  { id: 'kurse', label: 'Kurse', to: '/lehrperson/kurse' },
  { id: 'live-quiz', label: 'Live-Quiz', to: '/lehrperson/live-quiz' },
  { id: 'testen', label: 'Seite testen', to: '/lehrperson/testen' },
  { id: 'abo', label: 'Abo', to: '/lehrperson/abo' },
] as const

const hilfeOffen = ref(false)

/* Kurze Anleitung für die Seite, auf der man gerade ist (das Fragezeichen oben rechts) */
const HILFE = {
  klassen: ['Hier siehst du alle deine Klassen.', 'Mit «Neue Klasse» legst du eine an. Klicke auf eine Klasse, um ihre Kinder zu sehen.', 'Unten auf der Karte kommst du direkt zu Fortschritt, Aktivität und Whiteboard.', 'Über «⋯» lädst du Schüler ein oder bearbeitest eine Klasse.'],
  klasse: ['Klicke oben auf den Namen der Klasse, um in eine andere Klasse zu wechseln. Du bleibst im gleichen Reiter.', 'Im Reiter «Schüler» siehst du die Kinder und ihre Passwörter, im Reiter «Kurse», was die Klasse sieht. Die «Rangliste» zählt Sterne.', 'Beim «Fortschritt» wählst du mit «Themen wählen», was du siehst. Bei «Lernen» öffnet ein Klick auf den Namen der Lektion die einzelnen Teile. Fahre mit der Maus über ein Kästchen für Einzelheiten. Ein Klick öffnet die Seite des Kindes, bei Orange und Rot gleich die nicht gelösten Aufgaben.', 'Mit «Schüler einladen» zeigst du den Klassen-Code und den Anmelde-Link. In den «Klassenwerkzeugen» findest du Gruppen, Zufallsauswahl, Whiteboard und Aktuelles.', 'Unter «Aktuelles» gibst du Aufträge: ein Level bei Sidequests oder eine Lektion bei Lernen. Du siehst, wer fertig ist. Beim «Fortschritt» kannst du Kinder anwählen und ihnen direkt einen Auftrag geben.'],
  pruefungen: ['Mit «Neue Prüfung» startest du eine Prüfung am Gerät. Vorher sehen die Schüler nichts davon.', 'Während der Prüfung siehst du, wer schreibt und wer abgegeben hat. Mit «Beenden» geben alle ab.', 'Die Seite schlägt die Punkte vor. Du kannst sie ändern und Kommentare schreiben. Erst mit «Allen zurückgeben» sehen die Schüler ihr Ergebnis.', 'Noten werden nicht gespeichert. Jede Prüfung wird nach 90 Tagen von selbst gelöscht.'],
  kurse: ['Grundkurse gibt es für alle Klassen. Eigene Kurse siehst nur du.', 'Klicke auf einen Kurs, um seine Themen zu sehen.', 'In einem Thema erstellst du die Aufgaben.'],
  kurs: ['Ein Kurs besteht aus Themen. Jedes Thema ist ein Lernziel.', 'Die Kinder sehen die Themen in dieser Reihenfolge, aber nur solche mit Aufgaben.', 'Mit «Neues Thema» legst du ein Thema an.'],
  thema: ['Hier stehen die Aufgaben dieses Themas.', 'Klicke auf eine Aufgabe, um sie zu bearbeiten.', 'Mit «Neue Aufgabe» wählst du zuerst die Aufgabenart, danach füllst du das Formular aus. Rechts siehst du, wie es das Kind sieht.'],
  testen: ['Unter «Aufgaben prüfen» siehst du jede Aufgabe so, wie ein Kind sie sieht, daneben Lösung, Rückmeldungen und Hinweise. Mit den Pfeiltasten blätterst du weiter.', 'Klicke «Passt», wenn alles stimmt. Bei «Stimmt nicht» schreibst du eine Notiz. Mit «Notizen kopieren» bekommst du alle Notizen auf einmal.', 'Unter «Als Kind ansehen» wählst du ein Test-Kind. Es wird nichts in der Datenbank gespeichert, echte Kinder bleiben unberührt. «Zurück zum Lehrer-Hub» steht auf der Schüler-Seite.', 'Unter «Lektionen» öffnest du eine ganze Lektion oder einen einzelnen Schritt. Bei jedem Öffnen kommen neue Aufgaben.'],
  'live-quiz': ['Beim Live-Quiz spielen alle Kinder einer Klasse gleichzeitig auf ihrem Gerät.', 'Wähle Klasse, Thema, Anzahl Fragen und Zeit, dann starte das Quiz.', 'Aus eigenen Kursen kommen Auswahl-, Stimmt- und Mehrfachauswahl-Aufgaben, aus den Grundkursen alle Aufgaben, bei denen man eine Antwort antippt. Du siehst, wer schon geantwortet hat, und am Ende die Rangliste. Es gibt dafür keine Coins und keine Sterne.'],
  abo: ['Hier wählst du dein Abo und bezahlst es.', 'Wähle «Monatlich» oder «Jährlich». Im Jahr ist es günstiger.', 'Zurzeit ist das nur eine Vorschau: Es wird nichts bezahlt.'],
} as const

const hilfeText = computed(() => {
  const pfad = route.path
  if (pfad.includes('/thema/')) return HILFE.thema
  if (/\/kurse\/[^/]+$/.test(pfad)) return HILFE.kurs
  if (pfad.endsWith('/pruefungen')) return HILFE.pruefungen
  if (pfad.includes('/klasse/')) return HILFE.klasse
  const m = route.meta.menu
  return m === 'kurse' ? HILFE.kurse : m === 'testen' ? HILFE.testen : m === 'live-quiz' ? HILFE['live-quiz'] : m === 'abo' ? HILFE.abo : HILFE.klassen
})

async function abmelden() {
  await meldeLehrpersonAb()
  await router.push('/lehrperson/anmelden')
}
</script>

<template>
  <div class="hub">
    <header class="kopf">
      <div class="kopf__innen">
        <RouterLink to="/lehrperson" class="logo" aria-label="Sidequests, zu meinen Klassen">
          <LogoMarke :size="30" />
          <span>Sidequests</span>
        </RouterLink>

        <nav class="menu" aria-label="Hauptmenü">
          <RouterLink
            v-for="punkt in menu"
            :key="punkt.id"
            :to="punkt.to"
            class="menu__punkt"
            :class="{ 'menu__punkt--aktiv': route.meta.menu === punkt.id }"
            :aria-current="route.meta.menu === punkt.id ? 'page' : undefined"
          >
            {{ punkt.label }}
          </RouterLink>
        </nav>

        <div class="kopf__rechts">
          <ChatPost lehrer />
          <button type="button" class="icon-knopf" aria-label="Hilfe" title="Hilfe" @click="hilfeOffen = true">
            <AppIcon name="hilfe" :size="22" />
          </button>
          <button type="button" class="icon-knopf" aria-label="Abmelden" title="Abmelden" @click="abmelden">
            <AppIcon name="abmelden" :size="22" />
          </button>
        </div>
      </div>
    </header>

    <main class="inhalt">
      <RouterView v-slot="{ Component, route: seite }">
        <Transition name="hubwechsel" mode="out-in">
          <!-- Reiter der gleichen Klasse bleiben dieselbe Seite: nur ihr Inhalt wechselt -->
          <div :key="seite.meta.reiter ? 'klasse' : seite.matched.at(-1)?.path" class="wechsel"><component :is="Component" /></div>
        </Transition>
      </RouterView>
    </main>

    <AppModal v-model:offen="hilfeOffen" titel="So geht es hier">
      <p v-for="satz in hilfeText" :key="satz" class="hilfe-satz">{{ satz }}</p>
    </AppModal>
  </div>
</template>

<style scoped>
.hub {
  min-height: 100vh;
  background: var(--hub-hintergrund);
  background-attachment: fixed;
}

/* Titel etwas enger gesetzt: wirkt ruhiger und hochwertiger */
.hub :deep(h1),
.hub :deep(h2) {
  letter-spacing: var(--buchstaben-titel);
}

.kopf {
  position: sticky;
  top: 0;
  z-index: var(--ebene-kopf);
  background: var(--farbe-kopf-glas);
  backdrop-filter: var(--unschaerfe-kopf);
  -webkit-backdrop-filter: var(--unschaerfe-kopf);
  border-bottom: var(--linie-duenn) solid var(--farbe-rand-sanft);
}

.kopf__innen {
  display: flex;
  align-items: center;
  gap: var(--abstand-6);
  max-width: var(--breite-inhalt);
  min-height: var(--hoehe-kopf);
  margin: 0 auto;
  padding: 0 var(--abstand-5);
}

.logo {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  color: var(--farbe-text);
  font-size: var(--text-titel);
  font-weight: var(--gewicht-fett);
  text-decoration: none;
}

.menu {
  display: flex;
  align-items: center;
  gap: var(--abstand-1);
}

.menu__punkt {
  display: flex;
  align-items: center;
  min-height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-3);
  border-radius: var(--radius-klein);
  color: var(--farbe-text-leise);
  font-weight: var(--gewicht-halbfett);
  text-decoration: none;
  transition: background var(--dauer-mittel) ease, color var(--dauer-mittel) ease;
}

.menu__punkt:hover {
  color: var(--farbe-text);
  background: var(--farbe-zeile-hover);
}

.menu__punkt--aktiv {
  color: var(--farbe-akzent);
  background: var(--farbe-menue-aktiv);
}

.kopf__rechts {
  display: flex;
  gap: var(--abstand-2);
  margin-left: auto;
}

.icon-knopf {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--hoehe-bedienelement);
  height: var(--hoehe-bedienelement);
  color: var(--farbe-text-leise);
  cursor: pointer;
  transition: color var(--dauer-mittel) ease;
  border: 0;
  border-radius: var(--hub-knopf-radius);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
}

.icon-knopf:hover {
  color: var(--farbe-text);
  background: var(--hub-knopf-ruhig-hover);
}

.icon-knopf:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.inhalt {
  max-width: var(--breite-inhalt);
  margin: 0 auto;
  padding: var(--abstand-6) var(--abstand-5) var(--abstand-6);
}

/* Gleiches Gefühl wie bei den Kinderseiten: die alte Seite blendet schnell aus, die neue gleitet sanft ein */
@media (prefers-reduced-motion: no-preference) {
  .hubwechsel-leave-active { transition: opacity 90ms ease-in; }
  .hubwechsel-leave-to { opacity: 0; }
  .hubwechsel-enter-active { animation: hub-ein 380ms cubic-bezier(0.16, 1, 0.3, 1); }
}
@keyframes hub-ein { from { opacity: 0; transform: translateY(var(--abstand-3)); } }

.hilfe-satz {
  margin: 0 0 var(--abstand-3);
}

@media (max-width: 760px) {
  /* Zeile 1: Logo und Knöpfe, Zeile 2: Menü zum seitlichen Wischen */
  .kopf__innen {
    flex-wrap: wrap;
    gap: 0 var(--abstand-3);
    padding: 0 var(--abstand-3);
    min-height: 0;
  }
  .logo {
    min-height: var(--hoehe-kopf);
  }
  .kopf__rechts {
    order: 2;
  }
  .menu {
    order: 3;
    flex: 1 0 100%;
    overflow-x: auto;
    gap: var(--abstand-4);
    scrollbar-width: none;
  }
  .menu__punkt {
    flex: none;
    min-height: var(--hoehe-bedienelement);
    white-space: nowrap;
  }
  .inhalt {
    padding: var(--abstand-4) var(--abstand-3) var(--abstand-6);
  }
}

/* Sehr schmale Handys: nur das Zeichen, damit die drei Knöpfe daneben Platz haben */
@media (max-width: 340px) {
  .logo span {
    display: none;
  }
}
</style>

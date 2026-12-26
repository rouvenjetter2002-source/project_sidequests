import { createRouter, createWebHistory } from 'vue-router'
import SchuelerLayout from '../layouts/SchuelerLayout.vue'
import { aktuelleLehrperson, aktuellesKind } from '../api'
import { ortAus, ortGesperrt, sperreFrischen } from '../composables/sperre'

declare module 'vue-router' {
  interface RouteMeta {
    /** Titel im Browser-Reiter */
    titel: string
    /** Welcher Punkt im Hauptmenü aktiv ist */
    menu?: 'klassen' | 'live-quiz' | 'testen' | 'abo' | 'themen' | 'start' | 'kurse' | 'fortschritt' | 'rangliste' | 'shop'
    /** Welcher Reiter auf den Klassen-Seiten aktiv ist */
    reiter?: 'schueler' | 'kurse' | 'fortschritt' | 'aktivitaet' | 'whiteboard' | 'aufgaben' | 'pruefungen' | 'rangliste' | 'aktuelles' | 'einstellungen'
    /** Auf dem Handy ohne Menü unten (z. B. bei den Aufgaben) */
    fokus?: boolean
    /** Füllt beim Kind den ganzen Bildschirm, ohne Kopfzeile und Menü (Live-Quiz) */
    vollbild?: boolean
    /** Am Computer darf die Seite länger als das Fenster sein und scrollt (das Menü bleibt) */
    scrollt?: boolean
    /* Kopfleiste nur mit Logo: ohne Menü, Coins und Profil (Startbildschirm «Sidequests oder Lernen») */
    schlicht?: boolean
    /** Neuer Lehrer-Hub: nur für angemeldete Lehrpersonen */
    nurLehrperson?: boolean
    /** Anmelden/Registrieren: wer schon angemeldet ist, kommt direkt in den Hub */
    nurAbgemeldet?: boolean
  }
}

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    /* Die normale Adresse führt zur Anmeldung der Kinder; wer schon angemeldet ist, kommt von dort direkt weiter. Die Lehrpersonen gehen bewusst auf /lehrperson. */
    { path: '/', redirect: '/anmelden' },
    /* Alte Adresse (blieb bei manchen Geräten gespeichert): leitet auf den alten Lehrer-Bereich um */
    { path: '/lehrer/:rest(.*)*', redirect: '/lehrperson' },
    {
      path: '/anmelden',
      component: () => import('../pages/AnmeldenPage.vue'),
      meta: { titel: 'Anmelden' },
    },
    /* Neuer Lehrer-Hub (im Aufbau), nur für angemeldete Lehrpersonen */
    {
      path: '/lehrperson',
      component: () => import('../layouts/HubLayout.vue'),
      meta: { titel: 'Lehrer-Hub', nurLehrperson: true },
      children: [
        { path: '', component: () => import('../pages/HubKlassenPage.vue'), meta: { titel: 'Meine Klassen', menu: 'klassen' } },
        {
          path: 'klasse/:klasseId',
          component: () => import('../pages/HubKlassePage.vue'),
          meta: { titel: 'Klasse', menu: 'klassen', reiter: 'schueler' },
        },
        {
          path: 'klasse/:klasseId/kind/:schuelerId',
          component: () => import('../pages/HubKindPage.vue'),
          meta: { titel: 'Kind', menu: 'klassen' },
        },
        {
          path: 'klasse/:klasseId/kurse',
          component: () => import('../pages/HubKlassePage.vue'),
          meta: { titel: 'Klasse', menu: 'klassen', reiter: 'kurse' },
        },
        {
          path: 'klasse/:klasseId/fortschritt',
          component: () => import('../pages/HubKlassePage.vue'),
          meta: { titel: 'Klasse', menu: 'klassen', reiter: 'fortschritt' },
        },
        {
          path: 'klasse/:klasseId/aufgaben',
          component: () => import('../pages/HubKlassePage.vue'),
          meta: { titel: 'Klasse', menu: 'klassen', reiter: 'aufgaben' },
        },
        {
          path: 'klasse/:klasseId/pruefungen',
          component: () => import('../pages/HubKlassePage.vue'),
          meta: { titel: 'Klasse', menu: 'klassen', reiter: 'pruefungen' },
        },
        {
          path: 'klasse/:klasseId/aktivitaet',
          component: () => import('../pages/HubKlassePage.vue'),
          meta: { titel: 'Klasse', menu: 'klassen', reiter: 'aktivitaet' },
        },
        {
          path: 'klasse/:klasseId/whiteboard',
          component: () => import('../pages/HubKlassePage.vue'),
          meta: { titel: 'Klasse', menu: 'klassen', reiter: 'whiteboard' },
        },
        {
          path: 'klasse/:klasseId/rangliste',
          component: () => import('../pages/HubKlassePage.vue'),
          meta: { titel: 'Klasse', menu: 'klassen', reiter: 'rangliste' },
        },
        {
          path: 'klasse/:klasseId/aktuelles',
          component: () => import('../pages/HubKlassePage.vue'),
          meta: { titel: 'Klasse', menu: 'klassen', reiter: 'aktuelles' },
        },
        {
          path: 'klasse/:klasseId/einstellungen',
          component: () => import('../pages/HubKlassePage.vue'),
          meta: { titel: 'Klasse', menu: 'klassen', reiter: 'einstellungen' },
        },
        { path: 'nachrichten', redirect: { path: '/lehrperson', query: { chat: '1' } } },
        { path: 'live-quiz', component: () => import('../pages/HubQuizPage.vue'), meta: { titel: 'Live-Quiz', menu: 'live-quiz' } },
        { path: 'abo', component: () => import('../pages/HubAboPage.vue'), meta: { titel: 'Abo', menu: 'abo' } },
        { path: 'testen', component: () => import('../pages/HubTestenPage.vue'), meta: { titel: 'Seite testen', menu: 'testen' } },
        { path: 'testen/aufgaben', redirect: '/lehrperson/testen/pruefen' },
        { path: 'testen/pruefen', component: () => import('../pages/PruefseitePage.vue'), meta: { titel: 'Aufgaben prüfen', menu: 'testen' } },
        { path: 'kurse', component: () => import('../pages/HubKursePage.vue'), meta: { titel: 'Kurse', menu: 'kurse' } },
        { path: 'kurse/:kursId', component: () => import('../pages/HubKursPage.vue'), meta: { titel: 'Kurs', menu: 'kurse' } },
        {
          path: 'kurse/:kursId/thema/:themaId',
          component: () => import('../pages/HubThemaPage.vue'),
          meta: { titel: 'Thema', menu: 'kurse' },
        },
        /* Alte Adresse */
        { path: 'kurse/:kursId/schlussprojekt/:ansicht(standort|beurteilung|material)?', component: () => import('../pages/HubSchlussprojektPage.vue'), meta: { titel: 'Schlussprojekt', menu: 'kurse' } },
        { path: 'kurse/:fachId/material/:themaId', component: () => import('../pages/HubMaterialPage.vue'), meta: { titel: 'Material', menu: 'kurse' } },
        { path: 'themen', redirect: '/lehrperson/kurse' },
      ],
    },
    {
      path: '/lehrperson/anmelden',
      component: () => import('../pages/LehrerAnmeldenPage.vue'),
      meta: { titel: 'Anmelden', nurAbgemeldet: true },
    },
    {
      path: '/lehrperson/registrieren',
      component: () => import('../pages/LehrerRegistrierenPage.vue'),
      meta: { titel: 'Konto erstellen', nurAbgemeldet: true },
    },
    {
      path: '/lehrperson/passwort-vergessen',
      component: () => import('../pages/LehrerPasswortVergessenPage.vue'),
      meta: { titel: 'Passwort vergessen', nurAbgemeldet: true },
    },
    /* Ziel des Links aus der E-Mail. Supabase meldet die Person dabei an, darum kein «nurAbgemeldet». */
    {
      path: '/lehrperson/neues-passwort',
      component: () => import('../pages/LehrerNeuesPasswortPage.vue'),
      meta: { titel: 'Neues Passwort' },
    },
    /* Einstieg am Beamer: ganzer Bildschirm, ohne Menü */
    { path: '/lehrperson/beamer/:lektionId/:niveau/:schritt', component: () => import('../pages/BeamerPage.vue'), meta: { titel: 'Einstieg am Beamer' } },
    /* Alte Adressen (Lesezeichen): führen in den neuen Lehrer-Hub */
    { path: '/lehrperson-test/:rest(.*)*', redirect: '/lehrperson' },
    { path: '/schueler/waehlen', redirect: '/lehrperson/testen' },
    {
      path: '/schueler',
      component: SchuelerLayout,
      children: [
        { path: '', component: () => import('../pages/SchuelerWahlPage.vue'), meta: { titel: 'Start', menu: 'start', scrollt: true, schlicht: true } },
        { path: 'sidequests', component: () => import('../pages/SchuelerStartPage.vue'), meta: { titel: 'Sidequests', menu: 'start', scrollt: true } },
        { path: 'quiz/:quizId', component: () => import('../pages/SchuelerQuizPage.vue'), meta: { titel: 'Live-Quiz', menu: 'start', fokus: true, vollbild: true } },
        /* Prüfung am Gerät. «probe» = Lehrperson probiert sie selbst aus */
        { path: 'pruefung/:pruefungId', component: () => import('../pages/SchuelerPruefungPage.vue'), meta: { titel: 'Prüfung', menu: 'start', fokus: true, schlicht: true, pruefung: true } },
        { path: 'kurse', component: () => import('../pages/SchuelerKursePage.vue'), meta: { titel: 'Kurse', menu: 'kurse', scrollt: true } },
        /* Vorschau im Editor der Lehrperson (im Fenster rechts neben dem Formular) */
        { path: 'vorschau', component: () => import('../pages/SchuelerAufgabePage.vue'), meta: { titel: 'Vorschau', menu: 'kurse', fokus: true, vorschau: true } },
        { path: 'aufgabe/:fachId/:themaId', component: () => import('../pages/SchuelerAufgabePage.vue'), meta: { titel: 'Aufgabe', menu: 'kurse', fokus: true } },
    { path: 'kurse/:fachId', component: () => import('../pages/SchuelerFachPage.vue'), meta: { titel: 'Fach', menu: 'kurse', scrollt: true } },
        { path: 'thema/:fachId/:themaId', redirect: (to) => `/schueler/kurse/${to.params.fachId}` },
        { path: 'lektionen/:fachId/:themaId', component: () => import('../pages/SchuelerLektionenPage.vue'), meta: { titel: 'Lektionen', menu: 'kurse', scrollt: true, schlicht: true } },
        /* Aufträge und «Zuletzt» verlinken auf diese kurze Adresse. Ohne Niveau geht es zur Übersicht der Lektionen. */
        { path: 'lektion/:lektionId/:niveau?', redirect: (to) => `/schueler/lernen/${[to.params.lektionId, to.params.niveau].filter(Boolean).join('/')}` },
        { path: 'lernen', component: () => import('../pages/SchuelerLernenUebersichtPage.vue'), meta: { titel: 'Lernen', menu: 'kurse', scrollt: true, schlicht: true } },
        { path: 'lernen/:lektionId/:niveau?', component: () => import('../pages/SchuelerLernenPage.vue'), meta: { titel: 'Lektion', menu: 'kurse', fokus: true, schlicht: true } },
        { path: 'soundcheck/:kursId/:ansicht(song)?', component: () => import('../pages/SchuelerSoundcheckPage.vue'), meta: { titel: 'Soundcheck', menu: 'kurse', scrollt: true, schlicht: true } },
        { path: 'schlussprojekt/:kursId/:seite?', component: () => import('../pages/SchuelerSchlussprojektPage.vue'), meta: { titel: 'Schlussprojekt', menu: 'kurse', scrollt: true, schlicht: true } },
        { path: 'duell/:fachId/:themaId', component: () => import('../pages/SchuelerDuellPage.vue'), meta: { titel: 'Duell', menu: 'kurse', scrollt: true } },
        { path: 'fortschritt', redirect: '/schueler/kurse' },
        { path: 'fortschritt/:fachId/:themaId', component: () => import('../pages/SchuelerThemaFortschrittPage.vue'), meta: { titel: 'Fortschritt', menu: 'kurse', scrollt: true } },
        { path: 'rangliste', component: () => import('../pages/SchuelerRanglistePage.vue'), meta: { titel: 'Rangliste', menu: 'rangliste', scrollt: true } },
        { path: 'shop', component: () => import('../pages/SchuelerShopPage.vue'), meta: { titel: 'Shop', menu: 'shop', scrollt: true } },
        { path: 'profil', redirect: '/schueler/shop' },
      ],
    },
    {
      path: '/:pfad(.*)*',
      component: () => import('../pages/NichtGefundenPage.vue'),
      meta: { titel: 'Seite nicht gefunden' },
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

/* Kinder-Seiten: nur für ein angemeldetes Kind oder für eine angemeldete Lehrperson (zum Testen). Geprüft wird beim Betreten. */
router.beforeEach(async (to, from) => {
  if (!to.path.startsWith('/schueler') || from.path.startsWith('/schueler')) return true
  try {
    if ((await aktuellesKind()) !== null || (await aktuelleLehrperson()) !== null) return true
  } catch {
    /* nicht erreichbar: wie nicht angemeldet */
  }
  return '/anmelden'
})

/* Neuer Lehrer-Hub: ohne Anmeldung geht es zur Anmeldeseite */
router.beforeEach(async (to) => {
  if (!to.meta.nurLehrperson && !to.meta.nurAbgemeldet) return true
  let angemeldet = false
  try {
    angemeldet = (await aktuelleLehrperson()) !== null
  } catch {
    angemeldet = false
  }
  if (to.meta.nurLehrperson && !angemeldet) return '/lehrperson/anmelden'
  if (to.meta.nurAbgemeldet && angemeldet) return '/lehrperson'
  return true
})

router.afterEach((to) => {
  document.title = `${to.meta.titel} – Sidequests`
})

/* Gesperrte Bereiche («Sidequests» oder «Lernen», von der Lehrperson pro Klasse): das Kind landet auf dem Startbildschirm */
router.beforeEach(async (to) => {
  if (!to.path.startsWith('/schueler')) return true
  await sperreFrischen()
  return ortGesperrt(to) ? '/schueler' : ortAus(to) ? '/schueler/sidequests' : true
})

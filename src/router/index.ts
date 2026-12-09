import { createRouter, createWebHistory } from 'vue-router'
import LehrerLayout from '../layouts/LehrerLayout.vue'
import SchuelerLayout from '../layouts/SchuelerLayout.vue'
import { aktuelleLehrperson } from '../api'

declare module 'vue-router' {
  interface RouteMeta {
    /** Titel im Browser-Reiter */
    titel: string
    /** Welcher Punkt im Hauptmenü aktiv ist */
    menu?: 'klassen' | 'live-quiz' | 'themen' | 'start' | 'kurse' | 'fortschritt' | 'rangliste' | 'shop'
    /** Welcher Reiter auf den Klassen-Seiten aktiv ist */
    reiter?: 'schueler' | 'kurse' | 'fortschritt' | 'rangliste'
    /** Auf dem Handy ohne Menü unten (z. B. bei den Aufgaben) */
    fokus?: boolean
    /** Am Computer darf die Seite länger als das Fenster sein und scrollt (das Menü bleibt) */
    scrollt?: boolean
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
    { path: '/lehrer/:rest(.*)*', redirect: (to) => `/lehrperson-test/${[to.params.rest].flat().filter(Boolean).join('/')}` },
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
          path: 'klasse/:klasseId/rangliste',
          component: () => import('../pages/HubKlassePage.vue'),
          meta: { titel: 'Klasse', menu: 'klassen', reiter: 'rangliste' },
        },
        { path: 'live-quiz', component: () => import('../pages/HubLiveQuizPage.vue'), meta: { titel: 'Live-Quiz', menu: 'live-quiz' } },
        { path: 'kurse', component: () => import('../pages/HubKursePage.vue'), meta: { titel: 'Kurse', menu: 'kurse' } },
        { path: 'kurse/:kursId', component: () => import('../pages/HubKursPage.vue'), meta: { titel: 'Kurs', menu: 'kurse' } },
        {
          path: 'kurse/:kursId/thema/:themaId',
          component: () => import('../pages/HubThemaPage.vue'),
          meta: { titel: 'Thema', menu: 'kurse' },
        },
        /* Alte Adresse */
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
    /* Alter Lehrer-Bereich, bleibt zum Testen */
    {
      path: '/lehrperson-test',
      component: LehrerLayout,
      children: [
        {
          path: '',
          component: () => import('../pages/KlassenPage.vue'),
          meta: { titel: 'Meine Klassen', menu: 'klassen' },
        },
        {
          path: 'klasse/:klasseId',
          component: () => import('../pages/KlasseSchuelerPage.vue'),
          meta: { titel: 'Schüler', menu: 'klassen', reiter: 'schueler' },
        },
        {
          path: 'klasse/:klasseId/kurse',
          component: () => import('../pages/KlasseKursePage.vue'),
          meta: { titel: 'Kurse', menu: 'klassen', reiter: 'kurse' },
        },
        {
          path: 'klasse/:klasseId/rangliste',
          component: () => import('../pages/KlasseRanglistePage.vue'),
          meta: { titel: 'Rangliste', menu: 'klassen', reiter: 'rangliste' },
        },
        {
          path: 'klasse/:klasseId/schueler/:schuelerId',
          component: () => import('../pages/SchuelerDetailPage.vue'),
          meta: { titel: 'Schüler', menu: 'klassen', reiter: 'schueler' },
        },
        {
          path: 'test',
          component: () => import('../pages/TestAufgabentypenPage.vue'),
          meta: { titel: 'Test: Aufgabentypen', menu: 'klassen' },
        },
        {
          path: 'live-quiz',
          component: () => import('../pages/LiveQuizPage.vue'),
          meta: { titel: 'Live-Quiz', menu: 'live-quiz' },
        },
        {
          path: 'themen',
          component: () => import('../pages/ThemenPage.vue'),
          meta: { titel: 'Themen', menu: 'themen' },
        },
      ],
    },
    {
      path: '/schueler/waehlen',
      component: () => import('../pages/SchuelerWaehlenPage.vue'),
      meta: { titel: 'Beispiel-Kind wählen' },
    },
    {
      path: '/schueler',
      component: SchuelerLayout,
      children: [
        { path: '', component: () => import('../pages/SchuelerStartPage.vue'), meta: { titel: 'Start', menu: 'start', scrollt: true } },
        { path: 'quiz/:quizId', component: () => import('../pages/SchuelerQuizPage.vue'), meta: { titel: 'Live-Quiz', menu: 'start', fokus: true } },
        { path: 'kurse', component: () => import('../pages/SchuelerKursePage.vue'), meta: { titel: 'Kurse', menu: 'kurse' } },
        { path: 'aufgabe/:fachId/:themaId', component: () => import('../pages/SchuelerAufgabePage.vue'), meta: { titel: 'Aufgabe', menu: 'kurse', fokus: true } },
    { path: 'kurse/:fachId', component: () => import('../pages/SchuelerFachPage.vue'), meta: { titel: 'Fach', menu: 'kurse', scrollt: true } },
        { path: 'thema/:fachId/:themaId', redirect: (to) => `/schueler/kurse/${to.params.fachId}` },
        { path: 'lektionen/:fachId/:themaId', component: () => import('../pages/SchuelerLektionenPage.vue'), meta: { titel: 'Lektionen', menu: 'kurse' } },
        { path: 'lektion/:lektionId/:niveau?', component: () => import('../pages/SchuelerLektionPage.vue'), meta: { titel: 'Lektion', menu: 'kurse', fokus: true } },
        { path: 'duell/:fachId/:themaId', component: () => import('../pages/SchuelerDuellPage.vue'), meta: { titel: 'Duell', menu: 'kurse', scrollt: true } },
        { path: 'mix/:fachId', component: () => import('../pages/SchuelerMixPage.vue'), meta: { titel: 'Mix', menu: 'kurse', scrollt: true } },
        { path: 'fortschritt', component: () => import('../pages/SchuelerFortschrittPage.vue'), meta: { titel: 'Fortschritt', menu: 'fortschritt', scrollt: true } },
        { path: 'rangliste', component: () => import('../pages/SchuelerRanglistePage.vue'), meta: { titel: 'Rangliste', menu: 'rangliste', scrollt: true } },
        { path: 'shop', component: () => import('../pages/SchuelerShopPage.vue'), meta: { titel: 'Shop', menu: 'shop', scrollt: true } },
        { path: 'profil', redirect: '/schueler/shop' },
      ],
    },
    {
      path: '/bausteine',
      component: LehrerLayout,
      children: [
        { path: '', component: () => import('../pages/BausteinePage.vue'), meta: { titel: 'Bausteine' } },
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

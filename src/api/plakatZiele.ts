/* Lernziele, die ein Lernplakat (Zusammenfassung) haben. Ein neues Lernziel mit Plakat kommt hier und in INHALT (Lernplakat.vue) dazu. */
export const PLAKAT_ZIELE = ['tv-1-1', 'tv-1-2', 'tv-3-2', 'tv-2-4', 'tv-6-1', 'tv-6-6', 'tv-6-8', 'tv-6-7', 'tv-3-6', 'tv-3-7', 'tv-3-8', 'tv-3-9', 'tv-4-3', 'tv-4-1', 'tv-4-2', 'tv-5-1', 'tv-5-6', 'tv-5-2', 'tv-7-7', 'tv-7-1', 'tv-1-3', 'tv-3-1', 'tv-3-3', 'tv-3-4', 'tv-6-5-fibonacci', 'tv-6-5-treppen', 'tv-6-5-regeln', 'tv-7-3', 'tv-5-3']
export const hatPlakatFuer = (lernziel: string | undefined) => PLAKAT_ZIELE.includes(lernziel ?? '')

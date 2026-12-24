import type { InjectionKey } from 'vue'

/** Öffnet ein Blatt im Whiteboard, das schon auf der Seite liegt (Klassenseite) */
export const BLATT_OEFFNEN: InjectionKey<(blattId: string) => void> = Symbol('blattOeffnen')

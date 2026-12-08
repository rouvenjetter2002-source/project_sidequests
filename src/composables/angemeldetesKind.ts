/*
  Das echt angemeldete Kind (über /anmelden). null, wenn niemand angemeldet ist
  (dann läuft der Kinderbereich mit einem Beispiel-Kind zum Ausprobieren).
*/
import type { InjectionKey, Ref } from 'vue'
import type { AngemeldetesKind } from '../api'

export const kindKey: InjectionKey<Ref<AngemeldetesKind | null>> = Symbol('angemeldetesKind')

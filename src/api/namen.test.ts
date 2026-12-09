import { describe, expect, it } from 'vitest'
import { eindeutigeNamen } from './hubSchueler'

const kind = (vorname: string, initial: string) => ({ vorname, initial })

describe('eindeutigeNamen', () => {
  it('zeigt nur den Vornamen, wenn er einmal vorkommt', () => {
    expect(eindeutigeNamen([kind('Mia', 'B'), kind('Leon', 'R')])).toEqual(['Mia', 'Leon'])
  })
  it('hängt bei gleichen Vornamen einen Buchstaben des Nachnamens an', () => {
    expect(eindeutigeNamen([kind('Julian', 'G'), kind('Julian', 'R'), kind('Mia', 'B')])).toEqual(['Julian G.', 'Julian R.', 'Mia'])
  })
  it('nimmt einen zweiten Buchstaben dazu, wenn der erste gleich ist', () => {
    expect(eindeutigeNamen([kind('Julian', 'We'), kind('Julian', 'Wi')])).toEqual(['Julian We.', 'Julian Wi.'])
  })
  it('nur wer es braucht, bekommt mehr Buchstaben', () => {
    expect(eindeutigeNamen([kind('Julian', 'G'), kind('Julian', 'We'), kind('Julian', 'Wi')])).toEqual(['Julian G.', 'Julian We.', 'Julian Wi.'])
  })
  it('Gross- und Kleinschreibung beim Vornamen spielt keine Rolle', () => {
    expect(eindeutigeNamen([kind('mia', 'B'), kind('Mia', 'K')])).toEqual(['mia B.', 'Mia K.'])
  })
  it('bei ganz gleichen Anfängen bleibt es bei allen Buchstaben', () => {
    expect(eindeutigeNamen([kind('Eva', 'Sch'), kind('Eva', 'Sch')])).toEqual(['Eva Sch.', 'Eva Sch.'])
  })
})

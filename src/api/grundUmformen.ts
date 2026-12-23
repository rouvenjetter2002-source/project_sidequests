import type { GrundUmformung } from './types'
const produkt = (a: number, b: number) => `${a} · ${b}`
const vorzeichen = (minus: boolean) => minus ? '−' : '+'

export function umformung(daten: GrundUmformung) {
  const { a, b } = daten
  if (daten.art === 'faktoren') {
    const links = a / daten.teiler
    const rechts = b * daten.teiler
    return {
      original: produkt(a, b), neu: produkt(links, rechts), wert: a * b,
      regel: 'Teile einen Faktor und multipliziere den anderen mit derselben Zahl. Das Produkt bleibt gleich.',
    }
  }
  const { faktor, minus } = daten
  const zeichen = vorzeichen(minus)
  const zusammen = a + (minus ? -b : b)
  const klammer = `(${a} ${zeichen} ${b}) · ${faktor}`
  const verteilt = `${produkt(a, faktor)} ${zeichen} ${produkt(b, faktor)}`
  return daten.art === 'klammer'
    ? { original: verteilt, neu: klammer, wert: zusammen * faktor, regel: 'Beide Rechnungen haben denselben Faktor. Du kannst die anderen Zahlen zuerst zusammenzählen oder voneinander abziehen.' }
    : { original: produkt(zusammen, faktor), neu: verteilt, wert: zusammen * faktor, regel: 'Rechne zuerst mit der runden Zahl. Multipliziere auch den kleinen Teil und rechne ihn dazu oder ziehe ihn ab.' }
}

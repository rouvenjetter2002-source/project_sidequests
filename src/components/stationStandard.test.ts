import { describe, expect, it } from 'vitest'

const quellen = import.meta.glob('./schueler/*Station.vue', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

/** Stationen, die schon nach docs/STATIONS-STANDARD.md gebaut sind */
const MIGRIERT = ['TheorieStation', 'FolgeStation', 'TermStation', 'FigurStation', 'KlammerStation', 'PotenzStation', 'BruchStation', 'UmstellStation', 'RaumStation', 'SatzStation', 'FelderStation', 'BeetStation', 'GartenStation', 'RandStation', 'ZerlegStation', 'VerbindeStation', 'TrickStation', 'LegenStation', 'TrickBauStation', 'BeweisStation', 'RegelStation', 'BeobachtenStation', 'BauenStation', 'ZuwachsStation', 'VorhersageStation', 'RueckwaertsStation', 'FehlerStation', 'EigeneReiheStation', 'AbschlussStation', 'AbschlussLeichtStation', 'KasseStation', 'MaschineStation', 'PreisschildStation', 'DoppeltStation', 'ZettelStation', 'TurmStation', 'SchilderStation', 'AngebotStation', 'KundenStation', 'RueckmaschineStation', 'BudgetStation', 'TermPasstStation', 'ZweiStaendeStation', 'KipppunktStation', 'RatStation', 'LatteStation', 'LaengeStation', 'TuchStation', 'RahmenStation', 'ZweiLattenStation', 'GegenStation', 'PaareStation', 'EigenTermStation', 'SortierStation', 'SaegeStation', 'RechenwegStation', 'MauerStation', 'TabelleStation', 'SprungStation', 'PaketStation', 'PackenStation', 'StimmtStation']

describe('Stations-Standard', () => {
  for (const name of MIGRIERT) {
    const quelle = quellen[`./schueler/${name}.vue`]
    it(`${name}: Datei gefunden`, () => expect(quelle).toBeTruthy())
    const stil = quelle.slice(quelle.indexOf('<style'))
    it(`${name}: nutzt die Standard-Bausteine`, () => {
      for (const k of ['class="st ', 'st-rede', 'st-aufgabe', 'st-knopf', 'st-meldung']) expect(quelle).toContain(k)
    })
    it(`${name}: keine eigenen Farben, nur Design-Tokens`, () => {
      expect(stil).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
      expect(stil).not.toMatch(/rgba?\(/)
    })
    it(`${name}: Hinweise lila, keine Etiketten, keine Kopfzeile, kein Beispiel-Kasten`, () => {
      for (const k of ['st-etikett', 'st-kopfzeile', 'st-beispiel', 'Mit Hilfe', 'Beispiel mit anderen Zahlen']) expect(quelle).not.toContain(k)
      const hinweise = quelle.split('\n').filter((z) => /hinweise\.slice|hinweisText|satz\.hinweis|f\.hinweis\b/.test(z) && z.includes('class="st-meldung'))
      for (const z of hinweise) expect(z, z.trim().slice(0, 80)).toContain('st-meldung--hinweis')
    })
    it(`${name}: Auftrag nur im gelben Kasten, nie darüber`, () => {
      expect(quelle).toContain('st-auftrag st-auftrag--karte')
      expect(quelle).not.toMatch(/class="st-rede"><p class="st-auftrag">/)
      expect(quelle).not.toMatch(/<p (v-if="[^"]*" )?class="st-auftrag">/)
    })
    it(`${name}: kein v-else hinter einem Tipp- oder Hinweis-Kasten (sonst steht er immer da)`, () => {
      const z = quelle.split('\n')
      z.forEach((zeile, i) => { if (/^\s*<p v-else/.test(zeile) && i > 0) expect(z[i - 1], `Zeile ${i + 1}`).not.toMatch(/st-meldung--(tipp|hinweis)">\{\{ (tipp|qTipp|sTipp|wTipp|daten\.hinweise)/) })
    })
    it(`${name}: keine eigenen Knöpfe, Rückmeldungen oder Rede-Kästen`, () => {
      expect(stil).not.toMatch(/\.\w+__(pruefen|hinweisknopf|tipp|schluss|zeile|knoepfe)\b/)
    })
  }
})

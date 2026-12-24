import { describe, expect, it } from 'vitest'
import { pruefeSpielS, spielLoesungS, wortSchluessel, type SpracheSpiel } from './spracheSpiel'
import { verbenAufgaben, VERBEN_VORLAGEN } from './verben'
import { partizip } from './verben2'
import { wortartenWeg } from './wortarten'

type Art<A> = Extract<SpracheSpiel, { art: A }>
const STUFE7 = VERBEN_VORLAGEN.filter((v) => v.startsWith('verben7')), [GEMEINT, PASST, SPRUNG, FEHLER] = STUFE7
const von = <A extends SpracheSpiel['art']>(v: string, s: number) => verbenAufgaben(v).filter((a) => a.schwierigkeit === s).map((a) => ({ a, s: a.spiel as Art<A> }))
/** Der ganze Satz, die Lücken gefüllt */
const text = (a: { frage: string; spiel?: unknown }) => { const s = a.spiel as { satz?: string; woerter?: string[]; richtig: string[] } | undefined; let i = 0; return s?.satz?.replace(/□/g, () => s.richtig[i++]) ?? s?.woerter?.join(' ') ?? /«(.*?)»/.exec(a.frage)?.[1] }

/* Von Hand, unabhängig vom Code: Infinitiv, er heute, er gestern, Partizip, h = haben oder s = sein */
const FORMEN = `essen isst ass gegessen h|sehen sieht sah gesehen h|abfahren abfährt abfuhr abgefahren s|duschen duscht duschte geduscht h|lösen löst löste gelöst h|gehen geht ging gegangen s|starten startet startete gestartet s|ausmachen ausmacht ausmachte ausgemacht h|lesen liest las gelesen h|wandern wandert wanderte gewandert s
vorbeiziehen vorbeizieht vorbeizog vorbeigezogen s|flicken flickt flickte geflickt h|springen springt sprang gesprungen s|hören hört hörte gehört h|fallen fällt fiel gefallen s|stehlen stiehlt stahl gestohlen h|ankommen ankommt ankam angekommen s|schneiden schneidet schnitt geschnitten h|aufwachen aufwacht aufwachte aufgewacht s
finden findet fand gefunden h|untergehen untergeht unterging untergegangen s|singen singt sang gesungen h|klettern klettert kletterte geklettert s|gewinnen gewinnt gewann gewonnen h|fressen frisst frass gefressen h|kommen kommt kam gekommen s|klingeln klingelt klingelte geklingelt h|turnen turnt turnte geturnt h
beginnen beginnt begann begonnen h|heimkommen heimkommt heimkam heimgekommen s|einschlafen einschläft einschlief eingeschlafen s|giessen giesst goss gegossen h|aufmachen aufmacht aufmachte aufgemacht h|losfahren losfährt losfuhr losgefahren s|spielen spielt spielte gespielt h|aufgehen aufgeht aufging aufgegangen s|erreichen erreicht erreichte erreicht h
fahren fährt fuhr gefahren s|schreiben schreibt schrieb geschrieben h|kochen kocht kochte gekocht h|trinken trinkt trank getrunken h|laufen läuft lief gelaufen s|nehmen nimmt nahm genommen h|warten wartet wartete gewartet h|fangen fängt fing gefangen h|verlieren verliert verlor verloren h|helfen hilft half geholfen h|bleiben bleibt blieb geblieben s
einladen einlädt einlud eingeladen h|reparieren repariert reparierte repariert h|lachen lacht lachte gelacht h|sprechen spricht sprach gesprochen h|wachsen wächst wuchs gewachsen s|nachlassen nachlässt nachliess nachgelassen h|aufstehen aufsteht aufstand aufgestanden s|halten hält hielt gehalten h|löschen löscht löschte gelöscht h
verschwinden verschwindet verschwand verschwunden s|brechen bricht brach gebrochen h|öffnen öffnet öffnete geöffnet h|sinken sinkt sank gesunken s|putzen putzt putzte geputzt h|werfen wirft warf geworfen h|ziehen zieht zog gezogen h|fliehen flieht floh geflohen s|rufen ruft rief gerufen h|fliegen fliegt flog geflogen s|geben gibt gab gegeben h
schlafen schläft schlief geschlafen h|tragen trägt trug getragen h|denken denkt dachte gedacht h|treffen trifft traf getroffen h|waschen wäscht wusch gewaschen h|bellen bellt bellte gebellt h|brennen brennt brannte gebrannt h|rascheln raschelt raschelte geraschelt h|rennen rennt rannte gerannt s|stolpern stolpert stolperte gestolpert s|klatschen klatscht klatschte geklatscht h
suchen sucht suchte gesucht h|liegen liegt lag gelegen h|läuten läutet läutete geläutet h|bauen baut baute gebaut h|holen holt holte geholt h|sitzen sitzt sass gesessen h|malen malt malte gemalt h|schreien schreit schrie geschrien h|angeln angelt angelte geangelt h|wackeln wackelt wackelte gewackelt h|stecken steckt steckte gesteckt h|blasen bläst blies geblasen h
weinen weint weinte geweint h|lächeln lächelt lächelte gelächelt h|gähnen gähnt gähnte gegähnt h|probieren probiert probierte probiert h|rühren rührt rührte gerührt h|füllen füllt füllte gefüllt h|platzen platzt platzte geplatzt s|husten hustet hustete gehustet h|schauen schaut schaute geschaut h|stehen steht stand gestanden h|schiessen schiesst schoss geschossen h|schimpfen schimpft schimpfte geschimpft h
regnen regnet regnete geregnet h|hüpfen hüpft hüpfte gehüpft s|scheinen scheint schien geschienen h|graben gräbt grub gegraben h|duften duftet duftete geduftet h|schmunzeln schmunzelt schmunzelte geschmunzelt h|bringen bringt brachte gebracht h|klopfen klopft klopfte geklopft h|nicken nickt nickte genickt h|pflücken pflückt pflückte gepflückt h|schnuppern schnuppert schnupperte geschnuppert h
flackern flackert flackerte geflackert h|fragen fragt fragte gefragt h|schleichen schleicht schlich geschlichen s|loben lobt lobte gelobt h|reisen reist reiste gereist s|zählen zählt zählte gezählt h|fehlen fehlt fehlte gefehlt h|schaukeln schaukelt schaukelte geschaukelt h|retten rettet rettete gerettet h|jubeln jubelt jubelte gejubelt h|umarmen umarmt umarmte umarmt h|krähen kräht krähte gekräht h|träumen träumt träumte geträumt h
wohnen wohnt wohnte gewohnt h|knarren knarrt knarrte geknarrt h|gehören gehört gehörte gehört h|glauben glaubt glaubte geglaubt h|erzählen erzählt erzählte erzählt h|donnern donnert donnerte gedonnert h|verstecken versteckt versteckte versteckt h|tropfen tropft tropfte getropft h|zeigen zeigt zeigte gezeigt h|küssen küsst küsste geküsst h|quaken quakt quakte gequakt h|seufzen seufzt seufzte geseufzt h|vergessen vergisst vergass vergessen h
schenken schenkt schenkte geschenkt h|danken dankt dankte gedankt h|trainieren trainiert trainierte trainiert h|trösten tröstet tröstete getröstet h|schlucken schluckt schluckte geschluckt h|kaufen kauft kaufte gekauft h|packen packt packte gepackt h|reden redet redete geredet h|jagen jagt jagte gejagt h|schwimmen schwimmt schwamm geschwommen s|schliessen schliesst schloss geschlossen h|tanzen tanzt tanzte getanzt h|folgen folgt folgte gefolgt s
machen macht machte gemacht h|steigen steigt stieg gestiegen s|lassen lässt liess gelassen h|wachen wacht wachte gewacht h|pfeifen pfeift pfiff gepfiffen h|zünden zündet zündete gezündet h|schalten schaltet schaltete geschaltet h|laden lädt lud geladen h`
  .split(/[|\n]/).map((x) => { const [v, p, t, k, h] = x.split(' '); return { v, p, t, k, h } })
const mehr = (t: string) => t + (t.endsWith('e') ? 'n' : 'en')
const je = (zeit: 'p' | 't') => new Set(FORMEN.flatMap((f) => (zeit === 'p' ? [f.p, f.v, f.v.replace(/en$/, 'e').replace(/([^e])n$/, '$1e')] : [f.t, mehr(f.t)])))
const HEUTE = je('p'), GESTERN = je('t')
const zuPartizip = (k: string) => FORMEN.filter((f) => f.k === k)
/** Zu welcher Person der Satzanfang gehört */
const VIELE = /^(wir|die (Gäste|Kinder|Schüler))\b/
const hilfsverb = (h: string, frueher: boolean, wer: string) => (h === 'h' ? (frueher ? ['hatte', 'hatte', 'hatten'] : ['habe', 'hat', 'haben']) : frueher ? ['war', 'war', 'waren'] : ['bin', 'ist', 'sind'])[/^ich\b/i.test(wer) ? 0 : VIELE.test(wer) ? 2 : 1]

describe('Verben und Zeitformen, Level 7', () => {
  it('hat vier Vorlagen mit je 24 verschiedenen Aufgaben pro Schwierigkeit', () => {
    expect(STUFE7).toHaveLength(4)
    for (const v of STUFE7) for (const s of [1, 2, 3]) {
      const l = verbenAufgaben(v).filter((a) => a.schwierigkeit === s)
      expect(l, v).toHaveLength(24)
      expect(new Set(l.map(text)).size, `${v} ${s}`).toBe(24)
    }
  })
  it('kennt die gemeinte Zeit jedes Satzes', () => {
    for (const a of verbenAufgaben(GEMEINT)) {
      const satz = text(a)!, zweiter = a.schwierigkeit === 3 ? satz.split('. ')[1] : satz
      const soll = /\b(morgen|nächste[nsr]?|in zwei Stunden|In einer Stunde|Bald|gleich|Nach den Ferien|Juli|Um Mitternacht|dir helfen|Am Samstag|Am Ende|Mai|nach dem Mittag)\b|Übermorgen/i.test(zweiter) ? 'Zukunft'
        : /\b(wohl|gerade|jetzt|Im Moment)\b|!$/i.test(zweiter) ? 'Gegenwart'
          : /\b(Gestern|Letzte[ns]?|Vorgestern|Früher|Vor zwei|Damals|Am letzten|wohnten|hat .*(gefunden|gehört|geschneit|umgestossen)|komponierte|ist .*(geklettert|gestürzt)|bauten|baute|sank)\b/i.test(zweiter) ? 'Vergangenheit' : 'Das gilt immer'
      expect(a.antworten![a.richtig as number].text, satz).toBe(soll)
    }
  })
  it('hat bei «Was passt?» überall die richtige Form', () => {
    for (const s of [2, 3]) for (const { a, s: x } of von<'sFall'>(PASST, s)) {
      const wer = x.satz.replace(/^\S+ /, ''), verb = x.grund![0], f = FORMEN.find((y) => y.v === verb)!
      expect(f, verb).toBeTruthy()
      if (x.richtig.length === 2) expect(x.richtig, a.id).toEqual([f.k, hilfsverb(f.h, s === 2, wer)])
      else expect(x.richtig, a.id).toEqual([VIELE.test(wer) ? mehr(f.t) : f.t])
      /* Das vorgegebene Verb im anderen Teil passt dazu */
      const rest = x.satz.split(', ')[1].split(' ')[0]
      if (x.richtig.length === 1) expect(rest, a.id).toMatch(/^(hatten?|war(en)?)$/)
      else if (s === 3) expect(rest, a.id).toMatch(/^(putzt|schläft|trinken|esse|steigen|löst)$/)
      else expect(rest, a.id).toMatch(/^(putzten?|gingen|wurde|trocknete|klatschten|jubelten|sah|weinte|machten|spielten|fuhren|miaute|schrieb|froren|floh|suchten|wusch|lachte|öffnete|piepste|feierte)$/)
    }
  })
  it('hat in jeder Geschichte genau so viele Zeitsprünge wie verlangt', () => {
    for (const a of verbenAufgaben(SPRUNG)) {
      const s = a.spiel as Omit<Art<'sSatz'>, 'art'> & { vorgabe?: string[] }, praesens = a.frage.includes('Präsens'), [gut, fremd] = praesens ? [HEUTE, GESTERN] : [GESTERN, HEUTE]
      if (a.schwierigkeit === 3) {
        const da = s.vorgabe!, falsch = da.filter((w, i) => w !== s.richtig[i])
        expect(da, a.id).toHaveLength(5); expect(falsch, a.id).toHaveLength(2)
        for (const w of falsch) { expect(fremd.has(w), `${a.id} ${w}`).toBe(true); expect(gut.has(w), `${a.id} ${w}`).toBe(false) }
        for (const w of s.richtig) expect(gut.has(w), `${a.id} ${w}`).toBe(true)
      } else {
        const saetze = s.woerter.join(' ').split(/(?<=\.) /).length, falsch = s.woerter.filter((_, i) => s.richtig[i]).map((w) => w.replace(/\W+$/, ''))
        expect(saetze, a.id).toBe(a.schwierigkeit === 1 ? 4 : 5)
        expect(falsch.filter((w) => fremd.has(w) && !gut.has(w)), `${a.id} ${falsch}`).toHaveLength(1)
        for (const i of s.nur!) if (!s.richtig[i]) { const w = s.woerter[i].replace('.', ''); if (!/^(an|auf|ein|los|heraus|vorbei|ab|weg|nach|aus|mit)$/.test(w)) expect(gut.has(w), `${a.id} ${w}`).toBe(true) }
      }
    }
  })
  it('bildet jedes Partizip richtig, auch «umarmt» und «gehört»', () => {
    const trennbar = /^(ab|vorbei|aus|an|auf|unter|heim|ein|los|nach)(fahren|ziehen|machen|kommen|wachen|gehen|schlafen|laden|lassen|stehen)$/
    for (const f of FORMEN) if (!trennbar.test(f.v)) expect(partizip(f.v)).toBe(f.k)
  })
  it('verlangt bei «Fehler verbessern» nur richtige Formen', () => {
    for (const { a, s } of von<'sFall'>(FEHLER, 1)) {
      const da = s.satz.split(' □')[0], f = FORMEN.find((y) => y.v === s.grund![0])!, vorher = s.unter!
      const gestern = /ten?$/.test(vorher)
      expect(s.richtig, `${a.id} ${f?.v}`).toEqual([gestern ? (/^(Wir|Die Kinder)$/.test(da) ? mehr(f.t) : f.t) : f.p])
      expect([...HEUTE, ...GESTERN].filter((w) => !FORMEN.some((y) => y.v === w)).includes(vorher), `${a.id} ${vorher}`).toBe(false)
    }
    for (const { a, s } of von<'sFall'>(FEHLER, 2)) {
      const f = FORMEN.find((y) => y.v === s.grund![0])!
      expect(s.richtig, a.id).toEqual([hilfsverb(f.h, false, s.satz[0].toLowerCase() + s.satz.slice(1)), f.k])
      expect(s.vorgabe!.filter((w, i) => w !== s.richtig[i]), a.id).toHaveLength(1)
    }
    for (const { a, s } of von<'sFall'>(FEHLER, 3)) {
      const wer = s.satz.replace(/^Nachdem /, '')
      expect(zuPartizip(s.richtig[0]).map((f) => hilfsverb(f.h, true, wer)), `${a.id} ${s.richtig[0]}`).toContain(s.richtig[1])
      for (const w of s.richtig.slice(2)) expect(GESTERN.has(w), `${a.id} ${w}`).toBe(true)
      expect(s.vorgabe!.filter((w, i) => w !== s.richtig[i]), a.id).toHaveLength(2)
    }
  })
  it('geht bei vorgegebenen Feldern zuerst auf die Änderung des Kindes ein', () => {
    for (const [v, s] of [[SPRUNG, 3], [FEHLER, 2], [FEHLER, 3]] as [string, number][]) for (const { a, s: x } of von<'sFall'>(v, s)) {
      const da = x.vorgabe!, falsch = da.flatMap((w, i) => (w !== x.richtig[i] ? [i] : [])), gut = da.findIndex((w, i) => w === x.richtig[i])
      const mit = (l: number[], f: (i: number) => string) => pruefeSpielS(x, da.map((w, i) => (l.includes(i) ? f(i) : w)))
      expect(mit([gut], () => 'xyz').rueck, a.id).toBe(`«${da[gut]}» war schon richtig.`)
      if (falsch.length > 1) for (const i of falsch) expect(mit([i], () => x.richtig[i]).rueck, a.id).toContain('Ein Fehler fehlt noch')
      expect(mit(falsch, (i) => x.richtig[i]).richtig, a.id).toBe(true)
      expect(mit([falsch[0]], () => 'xyz').rueck, a.id).not.toContain('fehlt noch')
    }
  })
  it('nimmt die eigene Lösung an und verrät in den Tipps keine Lösung', () => {
    for (const v of STUFE7) for (const a of verbenAufgaben(v)) if (a.spiel) {
      const s = a.spiel as SpracheSpiel
      expect(pruefeSpielS(s, spielLoesungS(s)).richtig, a.id).toBe(true)
      if (s.art !== 'sFall') continue
      expect(pruefeSpielS(s, spielLoesungS(s).map(() => 'xyz')).richtig, a.id).toBe(false)
      expect(s.verb!.every((l, k) => !(wortSchluessel(s.richtig[k]) in l)), a.id).toBe(true)
      /* Ein Tipp darf das Wort nennen, das das Kind selbst geschrieben hat, und Felder, die schon richtig waren */
      for (const [k, t] of [...s.verb!.flatMap((x) => Object.entries(x)), ...s.eigen!.map((x) => ['', x])]) s.richtig.forEach((r, i) => {
        if (r !== s.vorgabe?.[i] && r !== s.grund![0] && !k.split(' ').includes(wortSchluessel(r))) expect(t.replace('«haben» oder «sein»', '').replace('«hatte» oder «war»', ''), `${a.id} ${k} ${r}`).not.toContain(`«${r}»`)
      })
    }
  })
  it('braucht keinen Satz aus einem früheren Level', () => {
    const alt = new Set(VERBEN_VORLAGEN.filter((v) => !v.startsWith('verben7')).flatMap((v) => verbenAufgaben(v).map(text)).filter(Boolean))
    for (const v of STUFE7) for (const a of verbenAufgaben(v)) expect(alt.has(text(a)), `${a.id} ${text(a)}`).toBe(false)
  })
  it('hat für jede Aufgabe eine Erklärung mit lösbaren Karten', () => {
    for (const v of STUFE7) for (const a of verbenAufgaben(v)) {
      expect(wortartenWeg(a)?.length ?? 0, a.id).toBeGreaterThan(2)
      for (const k of wortartenWeg(a)!) {
        if (k.art === 'wahl') { expect(k.wahl!.length, `${a.id} ${k.titel}`).toBeGreaterThan(2); expect(new Set(k.wahl).size, `${a.id} ${k.titel}`).toBe(k.wahl!.length); expect(k.wahl, `${a.id} ${k.titel}`).toContain(k.richtig) }
        else if (k.spiel) expect(pruefeSpielS(k.spiel as SpracheSpiel, spielLoesungS(k.spiel as SpracheSpiel)).richtig, `${a.id} ${k.titel}`).toBe(true)
      }
    }
  })
})

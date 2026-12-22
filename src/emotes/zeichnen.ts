/*
  Emotes für das Live-Quiz: zeichnet ein Emote zur Zeit t (Sekunden) in ein Feld von 400 mal 400.
  Die Teile (Kopf, Hand, Blatt ...) sind Bilder aus src/assets/emotes, das Feuer ist ganz gezeichnet.
*/
export const EMOTES = ['daumen', 'weinen', 'lachen', 'herz', 'feuer', 'gruss', 'rose', 'tod'] as const
export type Emote = (typeof EMOTES)[number]
export type Teile = Record<string, HTMLImageElement>
export const istEmote = (x: string): x is Emote => (EMOTES as readonly string[]).includes(x)
/** So lange dauert ein Emote (Sekunden) */
export const EMOTE_DAUER = 2.8
/** Zu dieser Zeit sieht das ruhende Bild gut aus */
export const EMOTE_STILL = 0.85

type C = CanvasRenderingContext2D
type Punkt = [number, number, number?]
type Male = (c: C, t: number, b: Teile) => void

const TAU = Math.PI*2, k01 = (x: number) => x<0?0:x>1?1:x
const von = (t: number, a: number, b: number) => k01((t-a)/(b-a)), weich = (x: number) => x*x*(3-2*x), aus = (x: number) => 1-(1-x)**3
function mit(c: C, x: number, y: number, r: number, sx: number, sy: number, f: () => void){ c.save(); c.translate(x,y); c.rotate(r); c.scale(sx,sy); f(); c.restore() }
function herzform(c: C, g: number){ c.beginPath(); c.moveTo(0,g*.9); c.bezierCurveTo(-g*1.5,-g*.1,-g*.85,-g*1.15,0,-g*.42); c.bezierCurveTo(g*.85,-g*1.15,g*1.5,-g*.1,0,g*.9); c.closePath() }
function herz(c: C, x: number, y: number, g: number, r = 0, a = 1){ if(g<=0||a<=0)return; c.save(); c.globalAlpha*=a; c.translate(x,y); c.rotate(r); herzform(c,g); const v=c.createLinearGradient(0,-g,0,g); v.addColorStop(0,'#ff6b86'); v.addColorStop(1,'#d3123f'); c.fillStyle=v; c.fill(); c.lineWidth=Math.max(2,g*.13); c.strokeStyle='#7d0a2a'; c.lineJoin='round'; c.stroke(); c.fillStyle='#ffffffb0'; c.beginPath(); c.ellipse(-g*.48,-g*.32,g*.2,g*.12,-.7,0,TAU); c.fill(); c.restore() }
// Schwingt sanft ein und wieder aus, damit keine Bewegung ruckartig beginnt
const mitte = (t: number, a = .35) => weich(von(t,a,a+.35))*(1-weich(von(t,2.35,2.75)))
// Fliessender Umriss durch Punkte (geschlossen, Catmull-Rom); Punkte mit 1 am Ende sind Spitzen
function umriss(c: C, p: Punkt[]){ const n=p.length, T=(i: number): [number, number] | null=>{const a=p[(i-1+n)%n],b=p[(i+1)%n],q=p[i]; return q[2]?null:[(b[0]-a[0])/6,(b[1]-a[1])/6]}; c.beginPath(); c.moveTo(p[0][0],p[0][1]); for(let i=0;i<n;i++){ const q=p[i], r=p[(i+1)%n], u=T(i)||[(r[0]-q[0])*.28,(r[1]-q[1])*.28], v=T((i+1)%n)||[(r[0]-q[0])*.28,(r[1]-q[1])*.28]; c.bezierCurveTo(q[0]+u[0],q[1]+u[1],r[0]-v[0],r[1]-v[1],r[0],r[1]) } c.closePath() }
const F1: Punkt[]=[[0,150],[-62,139],[-104,98],[-112,42],[-92,-8],[-70,-52,1],[-52,-24],[-40,-14],[-26,-54],[-22,-104],[-2,-160,1],[36,-112],[62,-62],[72,-40],[84,-66,1],[108,-14],[114,42],[104,98],[62,139]]
const F2: Punkt[]=[[0,146],[-44,137],[-70,104],[-68,62],[-44,26],[-32,2,1],[-14,20],[2,-14],[8,-52,1],[36,-10],[58,34],[70,70],[66,110],[40,137]]
const F3: Punkt[]=[[0,142],[-30,134],[-42,108],[-30,80],[-4,42,1],[26,76],[42,106],[30,134]]
const MALE: Record<Emote, Male> = {
  weinen: (c,t,b) => { // schluchzt: hebt sich langsam und sackt weich zusammen
    const m=mitte(t,.3), s=Math.sin(t*TAU*1.25), g=1+.028*s*m
    mit(c,200,368,0,1-.02*s*m,g,()=>{
      c.drawImage(b['wein-kopf'],-190,-353); c.drawImage(b['wein-strom'],-190,-353)
      for(const q of [-1,1]) for(let i=0;i<3;i++){ const p=(t*.8+i/3)%1, y=-186+p*128, x=q*(90+Math.sin(p*2.4)*9-p*5); c.save(); c.globalAlpha*=.6*Math.sin(p*Math.PI)**2; c.fillStyle='#e6f8ff'; c.beginPath(); c.ellipse(x,y,9,13,0,0,TAU); c.fill(); c.restore() }
    })
  },
  lachen: (c,t,b) => { // legt sich schraeg und wippt vor Lachen
    const m=mitte(t,.2), s=Math.sin(t*TAU*2.1), r=(-.2+.035*s)*m
    mit(c,200,206-7*Math.max(0,s)*m,r,1+.012*s*m,1-.018*s*m,()=>{
      c.drawImage(b['lach-kopf'],-190,-191)
      const g=1+.09*s*m; for(const q of [-1,1]) mit(c,q*104,-28,0,q*g,g,()=>{ c.scale(-1,1); c.drawImage(b['lach-traene'],-86,-2) })
    })
  },
  gruss: (c,t,b) => { // Hand geht zuegig hoch, Kopf nickt einmal leicht mit
    const p=aus(von(t,.3,.62)), d=t-.56, n=d>0?Math.exp(-d*7)*Math.sin(d*16):0, q=1-p
    mit(c,214,368,.025*n,1,1-.02*n,()=>c.drawImage(b['gruss-kopf'],-190,-353))
    c.save(); c.globalAlpha*=von(p,0,.35); mit(c,34-26*q,330+80*q,.55*q+.03*n,1,1,()=>c.drawImage(b['gruss-hand'],-52,-253)); c.restore()
  },
  tod: (c,t,b) => { // lacht: Kopf geht in den Nacken, der Kiefer klappt weich
    const m=mitte(t,.25), s=.5-.5*Math.cos(t*TAU*2.1), k=20*s*m
    mit(c,200,206-6*s*m,(-.13+.02*s)*m,.84,.84,()=>{
      if(k>.5){ c.fillStyle='#33231c'; c.beginPath(); c.moveTo(-86,82); c.lineTo(88,82); c.lineTo(66,128+k); c.lineTo(-66,128+k); c.closePath(); c.fill() }
      c.drawImage(b['tod-kiefer'],-198,-218+k); c.drawImage(b['tod-schaedel'],-198,-218)
    })
  },
  rose: (c,t,b) => { // Kopf sinkt langsam, ein Blatt schwebt herunter
    const p=weich(von(t,.3,1.25)), r=-.42*(1-p)+.02*Math.sin((t-1.25)*4)*von(t,1.25,1.6)
    mit(c,140,385,.03*p,.8,.8,()=>{ c.drawImage(b['rose-stiel'],-132,-412); mit(c,82,-352,r,1,1,()=>c.drawImage(b['rose-bluete'],-214,-60)) })
    const e=von(t,1.2,2.45); if(e>0) mit(c,262+Math.sin(e*7)*26,232+118*(e*.55+e*e*.45),Math.cos(e*7)*.5*(1-e*.5),.72*weich(von(e,0,.12)),.72*weich(von(e,0,.12)),()=>c.drawImage(b['rose-blatt'],-55,-50))
  },
  herz: (c,t,b) => { // Haende schliessen sich, das Herz schlaegt ruhig
    const p=weich(von(t,.1,.6)), d=t-.6, x=(d*1.35)%1, puls=d>0?1+.1*Math.exp(-(((x-.2)/.09)**2))+.06*Math.exp(-(((x-.45)/.1)**2)):1
    herz(c,200,216,64*aus(von(t,.5,.85))*puls,0,1)
    for(const s of [-1,1]) mit(c,200+s*62*(1-p),225,s*.22*(1-p),.84*(1+(puls-1)*.18),.84*(1+(puls-1)*.18),()=>{ c.drawImage(b[s<0?'herz-links':'herz-rechts'],-222,-142)
      c.strokeStyle='#8f4a12'; c.lineWidth=8; c.lineCap='round'; c.beginPath(); c.moveTo(s*208,51); c.quadraticCurveTo(s*200,103,s*156,127); c.stroke() })
  },
  daumen: (c,t,b) => { // holt kurz aus, geht hoch und federt einmal
    const an=weich(von(t,.15,.38)), d=t-.38, h=d>0?1-Math.exp(-d*8)*Math.cos(d*13):0
    mit(c,120,300,.42*an*(1-h),.84,.84*(1+.05*(h>1?h-1:0)*4),()=>c.drawImage(b.daumen,-92,-298))
  },
  feuer: (c,t) => { // eigene Flamme im Emoji-Stil, zuengelt weich
    const w=(P: Punkt[], sch: number, ph: number)=>P.map(([x,y,e]): Punkt=>{ const u=k01((150-y)/310), a=u**1.5; return [x+sch*a*Math.sin(t*6.2-u*4.2+ph)+x*.05*a*Math.sin(t*9+ph), y-sch*.7*a*Math.sin(t*7.4+x*.03+ph), e] })
    mit(c,200,206,0,1.02,1.02,()=>{
      c.lineJoin='round'; umriss(c,w(F1,22,0)); let v=c.createLinearGradient(0,-160,0,150); v.addColorStop(0,'#ffa02c'); v.addColorStop(.5,'#ff7a1c'); v.addColorStop(1,'#f0480f'); c.lineWidth=17; c.strokeStyle='#8e2b06'; c.stroke(); c.fillStyle=v; c.fill()
      c.save(); umriss(c,w(F1,22,0)); c.clip(); c.lineWidth=13; c.strokeStyle='#ffc35a90'; c.translate(7,7); umriss(c,w(F1,22,0)); c.stroke(); c.restore()
      umriss(c,w(F2,18,.5)); v=c.createLinearGradient(0,-50,0,146); v.addColorStop(0,'#ffc02e'); v.addColorStop(1,'#ffa414'); c.fillStyle=v; c.fill()
      umriss(c,w(F3,13,1)); v=c.createLinearGradient(0,40,0,142); v.addColorStop(0,'#fff0a0'); v.addColorStop(1,'#fffbe2'); c.fillStyle=v; c.fill()
      c.save(); c.globalAlpha*=.5; c.fillStyle='#fff'; mit(c,-84,56,.12,1,1,()=>{c.beginPath(); c.ellipse(0,0,7,20,0,0,TAU); c.fill()}); c.restore()
    })
  },
}
export function maleEmote(c: C, art: Emote, t: number, b: Teile){
  c.save(); const p=von(t,0,.28), g=p<1?1+2.2*(p-1)**3+1.2*(p-1)**2:1, zu=weich(von(t,EMOTE_DAUER-.22,EMOTE_DAUER))
  c.globalAlpha=k01(t/.08)*(1-zu); c.translate(200,372); c.scale(.9*g*(1-.15*zu),.9*g*(1-.15*zu)); c.translate(-200,-372); MALE[art](c,t,b); c.restore()
}

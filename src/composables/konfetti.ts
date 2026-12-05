/** Konfetti fällt vom oberen Rand, nur wenn Bewegung erlaubt ist */
export function konfetti(menge: number) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const farben = ['var(--aufg-gold-1)', 'var(--aufg-gold-2)', 'var(--aufg-richtig-1)', 'var(--aufg-falsch-1)', 'var(--aufg-gold-text)']
  for (let i = 0; i < menge; i++) {
    const stueck = document.createElement('div')
    const gr = 8 + Math.random() * 8
    Object.assign(stueck.style, {
      position: 'fixed', left: `${Math.random() * window.innerWidth}px`, top: '-20px', width: `${gr}px`, height: `${gr * 0.45}px`,
      background: farben[i % farben.length], borderRadius: '2px', zIndex: '1000', pointerEvents: 'none',
    })
    document.body.appendChild(stueck)
    const fall = window.innerHeight + 40
    const seite = (Math.random() - 0.5) * 240
    const dreh = (Math.random() - 0.5) * 1080
    stueck.animate(
      [
        { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
        { transform: `translate(${seite * 0.85}px,${fall * 0.85}px) rotate(${dreh * 0.85}deg)`, opacity: 1, offset: 0.85 },
        { transform: `translate(${seite}px,${fall}px) rotate(${dreh}deg)`, opacity: 0 },
      ],
      { duration: 1800 + Math.random() * 1400, delay: Math.random() * 400, easing: 'cubic-bezier(0.2, 0.6, 0.4, 1)', fill: 'forwards' },
    ).onfinish = () => stueck.remove()
  }
}

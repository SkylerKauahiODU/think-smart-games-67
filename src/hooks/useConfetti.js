import { useCallback } from 'react'

export function useConfetti() {
  const fire = useCallback(() => {
    const el = document.getElementById('confetti-root')
    if (!el) return
    el.innerHTML = ''
    const cols = ['#f9ca24','#e84164','#6c5ce7','#00cec9','#a29bfe','#fd79a8','#10b981','#f97316']
    for (let i = 0; i < 70; i++) {
      const p = document.createElement('div')
      p.className = 'cp'
      p.style.cssText = `left:${Math.random()*100}%;top:${-Math.random()*20}px;background:${cols[Math.floor(Math.random()*cols.length)]};width:${6+Math.random()*10}px;height:${6+Math.random()*10}px;border-radius:${Math.random()>.5?'50%':'2px'};animation-duration:${1.5+Math.random()*2}s;animation-delay:${Math.random()*.8}s;`
      el.appendChild(p)
    }
    setTimeout(() => { el.innerHTML = '' }, 4000)
  }, [])
  return fire
}

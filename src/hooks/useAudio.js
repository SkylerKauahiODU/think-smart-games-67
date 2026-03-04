import { useRef, useCallback } from 'react'

export function useAudio(enabled) {
  const ctxRef = useRef(null)

  const getCtx = useCallback(() => {
    if (!ctxRef.current)
      ctxRef.current = new (window.AudioContext || window.webkitAudioContext)()
    return ctxRef.current
  }, [])

  const play = useCallback((fn) => {
    if (!enabled) return
    try { fn(getCtx()) } catch (e) { /* silence */ }
  }, [enabled, getCtx])

  const playTick = useCallback((isX) => play(ctx => {
    const osc = ctx.createOscillator(), g = ctx.createGain()
    osc.connect(g); g.connect(ctx.destination)
    osc.frequency.value = isX ? 520 : 380; osc.type = 'sine'
    g.gain.setValueAtTime(0.18, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12)
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.12)
  }), [play])

  const playDrop = useCallback(() => play(ctx => {
    const osc = ctx.createOscillator(), g = ctx.createGain()
    osc.connect(g); g.connect(ctx.destination); osc.type = 'sine'
    osc.frequency.setValueAtTime(300, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.15)
    g.gain.setValueAtTime(0.2, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18)
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.2)
  }), [play])

  const playFlip = useCallback(() => play(ctx => {
    const osc = ctx.createOscillator(), g = ctx.createGain()
    osc.connect(g); g.connect(ctx.destination)
    osc.frequency.value = 440; osc.type = 'sine'
    g.gain.setValueAtTime(0.12, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15)
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.18)
  }), [play])

  const playMatch = useCallback(() => play(ctx => {
    ;[523, 659, 784].forEach((f, i) => {
      const osc = ctx.createOscillator(), g = ctx.createGain()
      osc.connect(g); g.connect(ctx.destination); osc.type = 'sine'
      osc.frequency.value = f
      const t = ctx.currentTime + i * 0.1
      g.gain.setValueAtTime(0.15, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2)
      osc.start(t); osc.stop(t + 0.22)
    })
  }), [play])

  const playNoMatch = useCallback(() => play(ctx => {
    ;[300, 260].forEach((f, i) => {
      const osc = ctx.createOscillator(), g = ctx.createGain()
      osc.connect(g); g.connect(ctx.destination); osc.type = 'sine'
      osc.frequency.value = f
      const t = ctx.currentTime + i * 0.15
      g.gain.setValueAtTime(0.12, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2)
      osc.start(t); osc.stop(t + 0.22)
    })
  }), [play])

  const playWin = useCallback(() => play(ctx => {
    ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const osc = ctx.createOscillator(), g = ctx.createGain()
      const d = i * 0.11
      osc.connect(g); g.connect(ctx.destination)
      osc.type = 'square'; osc.frequency.value = f
      g.gain.setValueAtTime(0, ctx.currentTime + d)
      g.gain.linearRampToValueAtTime(0.18, ctx.currentTime + d + 0.02)
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + d + 0.45)
      osc.start(ctx.currentTime + d); osc.stop(ctx.currentTime + d + 0.5)
    })
  }), [play])

  const playLose = useCallback(() => play(ctx => {
    ;[{ freq: 440, t: 0 }, { freq: 392, t: 0.28 }, { freq: 349, t: 0.56 }, { freq: 294, t: 0.84 }]
      .forEach(({ freq, t }) => {
        const osc = ctx.createOscillator(), g = ctx.createGain()
        osc.connect(g); g.connect(ctx.destination)
        osc.type = 'sawtooth'
        osc.frequency.setValueAtTime(freq, ctx.currentTime + t)
        osc.frequency.linearRampToValueAtTime(freq * 0.88, ctx.currentTime + t + 0.22)
        g.gain.setValueAtTime(0, ctx.currentTime + t)
        g.gain.linearRampToValueAtTime(0.18, ctx.currentTime + t + 0.04)
        g.gain.linearRampToValueAtTime(0, ctx.currentTime + t + 0.26)
        osc.start(ctx.currentTime + t); osc.stop(ctx.currentTime + t + 0.3)
      })
  }), [play])

  const playDraw = useCallback(() => play(ctx => {
    ;[300, 260, 220].forEach((f, i) => {
      const osc = ctx.createOscillator(), g = ctx.createGain()
      osc.connect(g); g.connect(ctx.destination); osc.type = 'sine'
      osc.frequency.value = f
      const t = ctx.currentTime + i * 0.18
      g.gain.setValueAtTime(0.1, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3)
      osc.start(t); osc.stop(t + 0.35)
    })
  }), [play])

  const playEat = useCallback(() => play(ctx => {
    const osc = ctx.createOscillator(), g = ctx.createGain()
    osc.connect(g); g.connect(ctx.destination); osc.type = 'sine'
    osc.frequency.setValueAtTime(440, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1)
    g.gain.setValueAtTime(0.15, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15)
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.18)
  }), [play])

  const playLevelUp = useCallback(() => play(ctx => {
    ;[523, 659, 784, 1047].forEach((f, i) => {
      const osc = ctx.createOscillator(), g = ctx.createGain()
      osc.connect(g); g.connect(ctx.destination)
      osc.type = 'square'; osc.frequency.value = f
      const t = ctx.currentTime + i * 0.09
      g.gain.setValueAtTime(0.12, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15)
      osc.start(t); osc.stop(t + 0.18)
    })
  }), [play])

  const playTimerTick = useCallback(() => play(ctx => {
    const osc = ctx.createOscillator(), g = ctx.createGain()
    osc.connect(g); g.connect(ctx.destination)
    osc.type = 'square'; osc.frequency.value = 880
    g.gain.setValueAtTime(0.06, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08)
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.1)
  }), [play])

  return { playTick, playDrop, playFlip, playMatch, playNoMatch, playWin, playLose, playDraw, playEat, playLevelUp, playTimerTick }
}

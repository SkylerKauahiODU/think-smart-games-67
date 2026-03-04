import { useState, useCallback } from 'react'

function buildWinLines(sz, wl) {
  const lines = []
  for (let r = 0; r < sz; r++)
    for (let c = 0; c <= sz - wl; c++)
      lines.push(Array.from({ length: wl }, (_, k) => r * sz + c + k))
  for (let c = 0; c < sz; c++)
    for (let r = 0; r <= sz - wl; r++)
      lines.push(Array.from({ length: wl }, (_, k) => (r + k) * sz + c))
  for (let r = 0; r <= sz - wl; r++)
    for (let c = 0; c <= sz - wl; c++)
      lines.push(Array.from({ length: wl }, (_, k) => (r + k) * sz + (c + k)))
  for (let r = 0; r <= sz - wl; r++)
    for (let c = wl - 1; c < sz; c++)
      lines.push(Array.from({ length: wl }, (_, k) => (r + k) * sz + (c - k)))
  return lines
}

export function useTTT(audio) {
  const [gridSize, setGridSize] = useState(3)
  const [mode, setMode] = useState('2p')
  const [board, setBoard] = useState(Array(9).fill(null))
  const [current, setCurrent] = useState('X')
  const [scores, setScores] = useState({ X: 0, O: 0 })
  const [winCells, setWinCells] = useState([])
  const [isDraw, setIsDraw] = useState(false)
  const [busy, setBusy] = useState(false)
  const [history, setHistory] = useState([])

  const winLines = buildWinLines(gridSize, gridSize === 5 ? 4 : 3)

  function checkWin(bd) {
    for (const ln of winLines) {
      const f = bd[ln[0]]
      if (f && ln.every(i => bd[i] === f)) return { w: f, l: ln }
    }
    return null
  }

  const reset = useCallback((size = gridSize, keepScores = true) => {
    setBoard(Array(size * size).fill(null))
    setCurrent('X')
    setWinCells([])
    setIsDraw(false)
    setBusy(false)
    setHistory([])
    if (!keepScores) setScores({ X: 0, O: 0 })
  }, [gridSize])

  const toggleGrid = useCallback(() => {
    const newSize = gridSize === 3 ? 5 : 3
    setGridSize(newSize)
    reset(newSize, true)
  }, [gridSize, reset])

  const switchMode = useCallback((m) => {
    setMode(m)
    reset(gridSize, true)
  }, [gridSize, reset])

  // AI helpers
  function heuristic(bd, idx, pl, sz, wl) {
    const wlns = buildWinLines(sz, wl)
    let sc = 0
    for (const ln of wlns) {
      if (!ln.includes(idx)) continue
      const vals = ln.map(i => bd[i])
      const mine = vals.filter(v => v === pl).length
      const emp  = vals.filter(v => !v).length
      const opp  = ln.length - mine - emp
      if (opp === 0) { if (mine === wl-1) sc += 500; else if (mine === wl-2) sc += 50; else sc += 5 }
    }
    return sc
  }

  function minimax3(bd, depth, isMax, a, b) {
    const wlns = buildWinLines(3, 3)
    for (const ln of wlns) {
      const f = bd[ln[0]]
      if (f && ln.every(i => bd[i] === f)) return f === 'O' ? 10 - depth : depth - 10
    }
    if (bd.every(v => v)) return 0
    if (isMax) {
      let val = -Infinity
      for (let i = 0; i < 9; i++) {
        if (!bd[i]) {
          bd[i] = 'O'; val = Math.max(val, minimax3([...bd], depth+1, false, a, b)); bd[i] = null
          a = Math.max(a, val); if (b <= a) break
        }
      }
      return val
    } else {
      let val = Infinity
      for (let i = 0; i < 9; i++) {
        if (!bd[i]) {
          bd[i] = 'X'; val = Math.min(val, minimax3([...bd], depth+1, true, a, b)); bd[i] = null
          b = Math.min(b, val); if (b <= a) break
        }
      }
      return val
    }
  }

  function aiPick(bd, sz, wl) {
    const emp = bd.map((v,i) => v ? null : i).filter(v => v !== null)
    if (mode === 'hard' && sz === 3) {
      let best = -Infinity, bi = emp[0]
      for (const i of emp) {
        bd[i] = 'O'
        const s = minimax3([...bd], 0, false, -Infinity, Infinity)
        bd[i] = null
        if (s > best) { best = s; bi = i }
      }
      return bi
    }
    if (mode === 'easy' && Math.random() < 0.55) return emp[Math.floor(Math.random() * emp.length)]
    let best = -Infinity, bi = emp[0]
    const wlns = buildWinLines(sz, wl)
    for (const i of emp) {
      let sc = 0
      bd[i] = 'O'; if (checkWinOn(bd, wlns)) sc += 10000; bd[i] = null
      bd[i] = 'X'; if (checkWinOn(bd, wlns)) sc += 8000;  bd[i] = null
      bd[i] = 'O'; sc += heuristic(bd, i, 'O', sz, wl); bd[i] = null
      bd[i] = 'X'; sc += heuristic(bd, i, 'X', sz, wl) * 0.7; bd[i] = null
      const mid = (sz - 1) / 2, row = Math.floor(i/sz), col = i%sz
      sc += 4 - Math.abs(row - mid) - Math.abs(col - mid)
      if (sc > best) { best = sc; bi = i }
    }
    return bi
  }

  function checkWinOn(bd, wlns) {
    for (const ln of wlns) {
      const f = bd[ln[0]]
      if (f && ln.every(i => bd[i] === f)) return true
    }
    return false
  }

  const click = useCallback((i) => {
    if (winCells.length || isDraw || board[i] || busy) return
    if (mode !== '2p' && current === 'O') return

    const newBd = [...board]
    newBd[i] = current
    audio.playTick(current === 'X')

    const result = checkWin(newBd)
    if (result) {
      setBoard(newBd); setWinCells(result.l)
      setScores(s => ({ ...s, [result.w]: s[result.w] + 1 }))
      if (mode === '2p' || result.w === 'X') { audio.playWin() }
      else { audio.playLose() }
      return
    }
    if (newBd.every(v => v)) {
      setBoard(newBd); setIsDraw(true); audio.playDraw(); return
    }

    if (mode === '2p') {
      setBoard(newBd); setCurrent(c => c === 'X' ? 'O' : 'X'); return
    }

    // AI turn
    setCurrent('O'); setBusy(true); setBoard(newBd)
    const snap = [...newBd]
    setTimeout(() => {
      const wl = gridSize === 5 ? 4 : 3
      const aiIdx = aiPick([...snap], gridSize, wl)
      const aiBd = [...snap]; aiBd[aiIdx] = 'O'
      audio.playTick(false)
      const aiResult = checkWin(aiBd)
      if (aiResult) {
        setBoard(aiBd); setWinCells(aiResult.l)
        setScores(s => ({ ...s, O: s.O + 1 }))
        audio.playLose()
      } else if (aiBd.every(v => v)) {
        setBoard(aiBd); setIsDraw(true); audio.playDraw()
      } else {
        setBoard(aiBd); setCurrent('X')
      }
      setBusy(false)
      setHistory(h => [...h, { snap, aiIdx }])
    }, 480)
  }, [board, current, mode, winCells, isDraw, busy, gridSize, audio])

  const undo = useCallback(() => {
    if (!history.length || busy) return
    const { snap } = history[history.length - 1]
    setHistory(h => h.slice(0, -1))
    setBoard(snap)
    setCurrent('X')
    setWinCells([])
    setIsDraw(false)
    audio.playTick(false)
  }, [history, busy, audio])

  return {
    gridSize, mode, board, current, scores, winCells, isDraw, busy, history,
    click, reset, toggleGrid, switchMode, undo
  }
}

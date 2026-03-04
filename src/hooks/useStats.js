import { useState, useCallback } from 'react'

const KEY = 'tsg-stats'

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}')
    return {
      totalWins:    s.totalWins    || 0,
      gamesPlayed:  s.gamesPlayed  || 0,
      streak:       s.streak       || 0,
      wins:         Object.assign({ ttt:0, mem:0, c4:0, snake:0, word:0 }, s.wins || {}),
      bestMemScore: s.bestMemScore || 0,
      bestSnake:    s.bestSnake    || 0,
    }
  } catch { return { totalWins:0, gamesPlayed:0, streak:0, wins:{ttt:0,mem:0,c4:0,snake:0,word:0}, bestMemScore:0, bestSnake:0 } }
}

function save(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch {}
}

export function useStats() {
  const [stats, setStats] = useState(load)

  const recordWin = useCallback((game, extra) => {
    setStats(prev => {
      const next = {
        ...prev,
        totalWins:   prev.totalWins + 1,
        gamesPlayed: prev.gamesPlayed + 1,
        streak:      prev.streak + 1,
        wins:        { ...prev.wins, [game]: (prev.wins[game] || 0) + 1 },
        bestMemScore: game === 'mem' && extra > prev.bestMemScore ? extra : prev.bestMemScore,
        bestSnake:    game === 'snake' && extra > prev.bestSnake  ? extra : prev.bestSnake,
      }
      save(next); return next
    })
  }, [])

  const recordLoss = useCallback(() => {
    setStats(prev => {
      const next = { ...prev, gamesPlayed: prev.gamesPlayed + 1, streak: 0 }
      save(next); return next
    })
  }, [])

  return { stats, recordWin, recordLoss }
}

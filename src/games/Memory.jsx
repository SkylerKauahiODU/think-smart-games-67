import { useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useSoundEnabled } from '../components/Layout'
import { useAudio } from '../hooks/useAudio'
import { useStats } from '../hooks/useStats'
import { useConfetti } from '../hooks/useConfetti'
import styles from './Memory.module.css'

const FOODS = ['🍎','🍊','🍋','🍇','🍓','🍒','🍑','🥭','🍍','🥝','🍈','🍌','🍉','🫐','🍏','🍐','🍕','🍔','🌮','🍜','🍦','🎂','🍩','🍪','🧁','🍫','🍿','🥐','🥪','🍱']
const DIFFS = { easy:{cols:4,rows:4}, medium:{cols:5,rows:4}, hard:{cols:6,rows:5} }
const HINTS = ['Study each card as it flips — build a mental map!','Try to remember cards in rows — scan left to right.','When you flip one, scan your memory before the second!','Pairs matched help narrow down what\'s left.','In 2-player, watch what your opponent flips!']

function buildDeck(cols, rows) {
  const pairs = (cols * rows) / 2
  const pool = FOODS.slice(0, pairs)
  return [...pool, ...pool].sort(() => Math.random() - 0.5)
    .map((emoji, id) => ({ id, emoji, flipped: false, matched: false }))
}

export default function Memory() {
  const soundEnabled = useSoundEnabled()
  const audio = useAudio(soundEnabled)
  const { recordWin, recordLoss } = useStats()
  const confetti = useConfetti()

  const [diff, setDiff] = useState('easy')
  const [players, setPlayers] = useState(1)
  const [cards, setCards] = useState(() => buildDeck(4, 4))
  const [flipped, setFlipped] = useState([])
  const [matched, setMatched] = useState(0)
  const [moves, setMoves] = useState(0)
  const [locked, setLocked] = useState(false)
  const [turn, setTurn] = useState(1)
  const [scores, setScores] = useState({ 1:{pairs:0,score:0}, 2:{pairs:0,score:0} })
  const [showWin, setShowWin] = useState(false)
  const [winData, setWinData] = useState(null)

  const totalPairs = (DIFFS[diff].cols * DIFFS[diff].rows) / 2

  const newGame = useCallback((d = diff, p = players) => {
    const { cols, rows } = DIFFS[d]
    setCards(buildDeck(cols, rows))
    setFlipped([]); setMatched(0); setMoves(0)
    setLocked(false); setTurn(1)
    setScores({ 1:{pairs:0,score:0}, 2:{pairs:0,score:0} })
    setShowWin(false); setWinData(null)
  }, [diff, players])

  const flipCard = useCallback((id) => {
    if (locked || showWin) return
    const card = cards[id]
    if (card.flipped || card.matched || flipped.length >= 2) return

    audio.playFlip()
    const newCards = cards.map(c => c.id === id ? { ...c, flipped: true } : c)
    setCards(newCards)
    const newFlipped = [...flipped, id]
    setFlipped(newFlipped)

    if (newFlipped.length === 2) {
      setMoves(m => m + 1)
      const [a, b] = newFlipped
      if (newCards[a].emoji === newCards[b].emoji) {
        setLocked(true)
        setTimeout(() => {
          const bonus = Math.max(10, 50 - Math.floor((moves + 1) / 2))
          const finalCards = newCards.map(c =>
            c.id === a || c.id === b ? { ...c, matched: true } : c
          )
          setCards(finalCards)
          const newMatched = matched + 1
          setMatched(newMatched)
          setScores(s => ({
            ...s,
            [turn]: { pairs: s[turn].pairs + 1, score: s[turn].score + bonus }
          }))
          setFlipped([])
          setLocked(false)
          audio.playMatch()
          if (newMatched === totalPairs) {
            const s1 = scores[1].score + bonus
            const s2 = scores[2].score
            const winScore = players === 1 ? s1 : Math.max(s1, s2)
            setWinData({ moves: moves + 1, pairs: totalPairs, score: winScore, p1pairs: scores[1].pairs + 1, p2pairs: scores[2].pairs })
            setShowWin(true)
            confetti(); audio.playWin()
            recordWin('mem', winScore)
          }
        }, 500)
      } else {
        setLocked(true)
        audio.playNoMatch()
        setTimeout(() => {
          setCards(newCards.map(c =>
            c.id === a || c.id === b ? { ...c, flipped: false } : c
          ))
          setFlipped([])
          setLocked(false)
          if (players === 2) setTurn(t => t === 1 ? 2 : 1)
        }, 900)
      }
    }
  }, [cards, flipped, locked, matched, moves, turn, players, totalPairs, scores, showWin, audio, confetti, recordWin])

  const { cols } = DIFFS[diff]
  const gridClass = diff === 'easy' ? styles.g4 : diff === 'medium' ? styles.g5 : styles.g6

  return (
    <div className="game-screen-wrap">
      {showWin && (
        <div className={styles.overlay}>
          <div className={`${styles.winBox} glass`}>
            <span className={styles.winEmoji}>🏆</span>
            <div className={styles.winTitle}>{players === 1 ? 'You Did It!' : winData.p1pairs === winData.p2pairs ? "It's a Tie!" : `Player ${winData.p1pairs > winData.p2pairs ? 1 : 2} Wins!`}</div>
            <div className={styles.winSub}>All {totalPairs} pairs found!</div>
            <div className={styles.winStats}>
              <div className={styles.wStat}><div className={styles.wVal}>{winData.moves}</div><div className={styles.wLabel}>Moves</div></div>
              <div className={styles.wStat}><div className={styles.wVal}>{winData.pairs}</div><div className={styles.wLabel}>Pairs</div></div>
              <div className={styles.wStat}><div className={styles.wVal}>{winData.score}</div><div className={styles.wLabel}>Score</div></div>
            </div>
            <div className={styles.winBtns}>
              <button className="btn btn-primary" onClick={() => newGame()}>🔄 Play Again</button>
              <Link to="/" className="btn btn-secondary">🏠 Hub</Link>
            </div>
          </div>
        </div>
      )}

      <Link to="/" className="back-btn">← Back to Hub</Link>
      <div className="game-header"><h2>🃏 Memory Card Flip</h2><p>Find all the matching pairs to win!</p></div>

      <div className={`${styles.controls} glass`}>
        <div className={styles.btnRow}>
          {['easy','medium','hard'].map(d => (
            <button key={d} className={`${styles.memBtn}${diff === d ? ` ${styles.memActive}` : ''}`}
              onClick={() => { setDiff(d); newGame(d, players) }}>
              {d === 'easy' ? '🌱 Easy (4×4)' : d === 'medium' ? '🔥 Medium (5×4)' : '💀 Hard (6×5)'}
            </button>
          ))}
        </div>
        <div className={styles.btnRow}>
          {[1, 2].map(p => (
            <button key={p} className={`${styles.memBtn}${players === p ? ` ${styles.memActive}` : ''}`}
              onClick={() => { setPlayers(p); newGame(diff, p) }}>
              {p === 1 ? '👤 Solo' : '👥 2 Players'}
            </button>
          ))}
        </div>
      </div>

      {/* Scoreboard */}
      <div className={styles.scoreboard}>
        {[1, ...(players === 2 ? [2] : [])].map(p => (
          <div key={p} className={`${styles.pCard} glass${players === 2 && turn === p ? ` ${styles.pActive}` : ''}`}>
            <div className={styles.pName}>{players === 1 ? '🎮 Player' : p === 1 ? '❤️ Player 1' : '💙 Player 2'}</div>
            <div className={styles.pScore}>{scores[p].score}</div>
            <div className={styles.pPairs}>{scores[p].pairs} pairs</div>
          </div>
        ))}
      </div>

      <div className={styles.statsRow}>
        {[['Moves', moves], ['Matched', matched], ['Left', totalPairs - matched]].map(([label, val]) => (
          <div key={label} className={`${styles.stat} glass`}>
            <div className={styles.statVal}>{val}</div>
            <div className={styles.statLabel}>{label}</div>
          </div>
        ))}
      </div>

      <div className={`${styles.grid} ${gridClass}`}>
        {cards.map(card => (
          <div key={card.id} className={`${styles.card}${card.flipped || card.matched ? ` ${styles.flipped}` : ''}${card.matched ? ` ${styles.cardMatched}` : ''}`}
            onClick={() => flipCard(card.id)}>
            <div className={styles.cardInner}>
              <div className={styles.cardFront}>🍽️</div>
              <div className={styles.cardBack}>{card.emoji}</div>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.hint}>💡 <span>{HINTS[Math.floor(Math.random() * HINTS.length)]}</span></div>
      <div style={{display:'flex',gap:'10px',justifyContent:'center',flexWrap:'wrap'}}>
        <button className="btn btn-primary" onClick={() => newGame()}>🔄 New Game</button>
        <button className="btn btn-secondary" onClick={() => { setScores({1:{pairs:0,score:0},2:{pairs:0,score:0}}); newGame() }}>🏁 Reset All</button>
      </div>
    </div>
  )
}

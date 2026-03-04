import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSoundEnabled } from '../components/Layout'
import { useAudio } from '../hooks/useAudio'
import { useStats } from '../hooks/useStats'
import { useConfetti } from '../hooks/useConfetti'
import { useWord, CAT_META } from '../hooks/useWord'
import styles from './Word.module.css'

export default function Word() {
  const soundEnabled = useSoundEnabled()
  const audio = useAudio(soundEnabled)
  const { recordWin, recordLoss } = useStats()
  const confetti = useConfetti()
  const [input, setInput] = useState('')
  const [inputState, setInputState] = useState('')   // '' | 'correct' | 'wrong'
  const inputRef = useRef(null)

  const game = useWord(audio, recordWin, recordLoss)

  // Focus input when active phase starts
  useEffect(() => {
    if (game.phase === 'active') {
      setInput(''); setInputState('')
      setTimeout(() => inputRef.current?.focus(), 80)
    }
  }, [game.phase, game.currentWord])

  // Confetti on 3+ streak result
  useEffect(() => {
    if (game.resultData?.type === 'correct' && game.resultData.streak >= 3) confetti()
  }, [game.resultData])

  function handleSubmit() {
    if (!input.trim()) return
    const ok = game.submitWithTime(input.trim(), game.timeLeft)
    if (!ok) {
      setInputState('wrong')
      audio.playNoMatch?.()
      setTimeout(() => setInputState(''), 600)
    } else {
      setInputState('correct')
    }
  }

  const meta = CAT_META[game.currentCat] || {}

  return (
    <div className="game-screen-wrap">
      <Link to="/" className="back-btn" onClick={() => {}}>← Back to Hub</Link>
      <div className="game-header"><h2>📝 Word Scramble</h2><p>Unscramble the word before time runs out!</p></div>

      {/* Score bar */}
      <div className={styles.scoreBar}>
        {[['Score',game.score],['Round',Math.min(game.round,game.TOTAL_ROUNDS)],['🔥 Streak',game.streak],['🏆 Best',game.best]].map(([label,val])=>(
          <div key={label} className={`${styles.scoreBox} glass`}>
            <div className={styles.scoreVal}>{val}</div>
            <div className={styles.scoreLabel}>{label}</div>
          </div>
        ))}
      </div>

      <div className={`${styles.card} glass`}>

        {/* ── IDLE ── */}
        {game.phase === 'idle' && (
          <div className={styles.idle}>
            <div className={styles.bigEmoji}>📝</div>
            <div className={styles.idleTitle}>Word Scramble</div>
            <div className={styles.idleSub}>Unscramble the letters to find the hidden word — before the timer runs out!</div>
            <div className={styles.catSelect}>
              <div className={styles.catLabel}>Choose categories:</div>
              <div className={styles.catBtns}>
                {Object.entries(CAT_META).map(([key, {label}]) => (
                  <button key={key}
                    className={`${styles.catBtn}${game.activeCats.has(key) ? ` ${styles.catActive}` : ''}`}
                    onClick={() => game.toggleCat(key)}>{label}</button>
                ))}
              </div>
            </div>
            <button className="btn btn-primary" onClick={game.startGame}>▶ Start Game</button>
          </div>
        )}

        {/* ── ACTIVE ── */}
        {game.phase === 'active' && (
          <div className={styles.active}>
            {/* Timer ring */}
            <div className={`${styles.timerWrap}${game.timeLeft <= 5 ? ` ${styles.timerUrgent}` : ''}`}>
              <svg className={styles.timerSvg} viewBox="0 0 100 100">
                <circle className={styles.timerBg} cx="50" cy="50" r="44"/>
                <circle className={styles.timerRing} cx="50" cy="50" r="44"
                  style={{ strokeDashoffset: game.timerOffset, stroke: game.timerColor }}/>
              </svg>
              <div className={styles.timerInner}>
                <div className={styles.timerNum} style={{color: game.timeLeft <= 5 ? '#ef4444' : '#fff'}}>
                  {game.timeLeft}
                </div>
                <div className={styles.timerSec}>sec</div>
              </div>
            </div>

            {/* Category badge */}
            <div className={styles.catBadge} style={{
              background:`${meta.color}22`, borderColor:`${meta.color}55`, color:meta.color
            }}>{meta.label}</div>

            {/* Scrambled tiles */}
            <div className={styles.tilesWrap}>
              <div className={styles.tilesLabel}>Unscramble this:</div>
              <div className={styles.tiles}>
                {game.scrambled.split('').map((ch, i) => (
                  <div key={i} className={styles.tile} style={{animationDelay:`${i*0.05}s`}}>{ch}</div>
                ))}
              </div>
            </div>

            {/* Hint row */}
            <div className={styles.hintRow}>
              {game.currentWord.split('').map((ch, i) => (
                <div key={i} className={`${styles.hintLetter}${game.revealedIdx.includes(i) ? ` ${styles.revealed}` : ''}`}>
                  {game.revealedIdx.includes(i) ? ch : '_'}
                </div>
              ))}
            </div>

            {/* Input */}
            <input
              ref={inputRef}
              className={`${styles.input}${inputState === 'correct' ? ` ${styles.inputCorrect}` : inputState === 'wrong' ? ` ${styles.inputWrong}` : ''}`}
              value={input}
              onChange={e => { setInput(e.target.value.toUpperCase()); setInputState('') }}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              placeholder="Type your answer…"
              autoComplete="off" autoCorrect="off" spellCheck="false"
            />

            <div className={styles.actions}>
              <button className={styles.hintBtn} disabled={game.hintUsed} onClick={game.useHint}>
                💡 Hint (-5pts)
              </button>
              <button className="btn btn-primary" onClick={handleSubmit}>✔ Submit</button>
              <button className="btn btn-secondary" onClick={game.skip}>⏭ Skip</button>
            </div>
          </div>
        )}

        {/* ── RESULT FLASH ── */}
        {game.phase === 'result' && game.resultData && (
          <div className={styles.result}>
            <div className={styles.resultEmoji}>
              {game.resultData.type === 'correct' ? (game.resultData.streak >= 3 ? '🔥' : '✅')
                : game.resultData.type === 'timeout' ? '⏰' : '⏭️'}
            </div>
            <div className={`${styles.resultTitle} ${styles['rt_'+game.resultData.type]}`}>
              {game.resultData.type === 'correct'
                ? (game.resultData.streak >= 3 ? `🔥 ${game.resultData.streak}x Streak!` : 'Correct!')
                : game.resultData.type === 'timeout' ? "Time's up!" : 'Skipped!'}
            </div>
            <div className={styles.resultWord}>{game.resultData.word}</div>
            <div className={styles.resultPts}>
              {game.resultData.pts > 0 ? `+${game.resultData.pts} pts` : 'No points this round'}
            </div>
          </div>
        )}

        {/* ── GAME OVER ── */}
        {game.phase === 'gameover' && game.gameOverData && (
          <div className={styles.gameover}>
            <div className={styles.bigEmoji}>
              {game.gameOverData.score >= game.best && game.gameOverData.score > 0 ? '🏆'
                : game.gameOverData.correct >= 8 ? '🎉' : '📝'}
            </div>
            <div className={styles.idleTitle}>
              {game.gameOverData.score >= game.best && game.gameOverData.score > 0 ? 'New Best!' : 'Round Complete!'}
            </div>
            <div className={styles.goStats}>
              <div className={styles.goStat}><span>{game.gameOverData.score}</span><small>Score</small></div>
              <div className={styles.goStat}><span>{game.gameOverData.correct}/{game.TOTAL_ROUNDS}</span><small>Correct</small></div>
              <div className={styles.goStat}><span>{game.gameOverData.bestStreak}</span><small>Best Streak</small></div>
            </div>
            <div className={styles.idleSub}>
              {game.gameOverData.correct >= 9 ? 'Outstanding! 🧠'
                : game.gameOverData.correct >= 7 ? 'Great work! 🌟'
                : game.gameOverData.correct >= 5 ? 'Good effort! 👍'
                : 'Keep practising! 💪'}
            </div>
            <div style={{display:'flex',gap:'10px',justifyContent:'center',flexWrap:'wrap',marginTop:'16px'}}>
              <button className="btn btn-primary" onClick={game.startGame}>🔄 Play Again</button>
              <Link to="/" className="btn btn-secondary">🏠 Hub</Link>
            </div>
          </div>
        )}
      </div>

      <div className={`${styles.tips} glass`}>
        <h3>📚 Strategy Tips</h3>
        <div className={styles.tipsGrid}>
          <div className={styles.tipItem}><strong>🔍 Find the Vowels</strong>Spot A,E,I,O,U first — they anchor the word.</div>
          <div className={styles.tipItem}><strong>✂️ Common Endings</strong>Try -ING, -ED, -ER, -LY.</div>
          <div className={styles.tipItem}><strong>💡 Use Hints Early</strong>One letter can unlock everything!</div>
          <div className={styles.tipItem}><strong>⚡ Speed Bonus</strong>Faster answers = bigger scores!</div>
        </div>
      </div>
    </div>
  )
}

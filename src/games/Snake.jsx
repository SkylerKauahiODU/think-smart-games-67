import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSoundEnabled } from '../components/Layout'
import { useAudio } from '../hooks/useAudio'
import { useStats } from '../hooks/useStats'
import { useSnake } from '../hooks/useSnake'
import styles from './Snake.module.css'

export default function Snake() {
  const soundEnabled = useSoundEnabled()
  const audio        = useAudio(soundEnabled)
  const { recordWin, recordLoss } = useStats()
  const game = useSnake(audio, recordWin, recordLoss)
  const { GRID, state, snake, food, foodEmoji, score, length, level, best, speed, walls } = game

  // Build a fast lookup: "x,y" -> cell type
  const cellMap = {}
  snake.forEach((seg, i) => {
    const key = `${seg.x},${seg.y}`
    if (i === 0)                   cellMap[key] = 'head'
    else if (i === snake.length-1) cellMap[key] = 'tail'
    else                           cellMap[key] = 'body'
  })
  cellMap[`${food.x},${food.y}`] = 'food'

  const headEmoji = () => {
    const d = game.dirState
    if (!d) return '➡️'
    if (d.x === 1)  return '➡️'
    if (d.x === -1) return '⬅️'
    if (d.y === -1) return '⬆️'
    return '⬇️'
  }

  return (
    <div className="game-screen-wrap">
      <Link to="/" className="back-btn" onClick={game.reset}>← Back to Hub</Link>
      <div className="game-header">
        <h2>🐍 Snake</h2>
        <p>Eat, grow, and survive as long as you can!</p>
      </div>

      <div className={`${styles.settings} glass`}>
        <div className={styles.settingGroup}>
          <div className={styles.settingLabel}>⚡ Speed</div>
          <div className={styles.btnRow}>
            {['slow','medium','fast'].map(s => (
              <button key={s}
                className={`${styles.snBtn}${speed === s ? ` ${styles.snActive}` : ''}`}
                onClick={() => game.changeSpeed(s)}>
                {s === 'slow' ? '🐢 Slow' : s === 'medium' ? '🐍 Medium' : '⚡ Fast'}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.settingGroup}>
          <div className={styles.settingLabel}>🧱 Walls</div>
          <div className={styles.btnRow}>
            {['classic','wrap'].map(w => (
              <button key={w}
                className={`${styles.snBtn}${walls === w ? ` ${styles.snActive}` : ''}`}
                onClick={() => game.changeWalls(w)}>
                {w === 'classic' ? '💀 Classic' : '🔄 Wrap'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.scoreBar}>
        {[['Score',score],['Length',length],['🏆 Best',best],['Level',level]].map(([label,val]) => (
          <div key={label} className={`${styles.scoreBox} glass${label==='🏆 Best'?` ${styles.bestBox}`:''}`}>
            <div className={styles.scoreVal}>{val}</div>
            <div className={styles.scoreLabel}>{label}</div>
          </div>
        ))}
      </div>

      <div className={`${styles.boardWrap} glass`}>
        <div
          className={styles.board}
          style={{ gridTemplateColumns: `repeat(${GRID}, 1fr)` }}
        >
          {Array.from({ length: GRID * GRID }, (_, idx) => {
            const x = idx % GRID
            const y = Math.floor(idx / GRID)
            const key = `${x},${y}`
            const type = cellMap[key]
            const isEven = (x + y) % 2 === 0

            return (
              <div key={key} className={`${styles.cell}${isEven ? ` ${styles.cellEven}` : ''}`}>
                {type === 'head' && <span className={styles.emoji}>{headEmoji()}</span>}
                {type === 'body' && <span className={styles.emoji}>🟩</span>}
                {type === 'tail' && <span className={`${styles.emoji} ${styles.tail}`}>🟢</span>}
                {type === 'food' && <span className={`${styles.emoji} ${styles.food}`}>{foodEmoji}</span>}
              </div>
            )
          })}
        </div>

        {(state === 'idle' || state === 'dead' || state === 'paused') && (
          <div className={styles.overlay}>
            {state === 'paused' ? (
              <>
                <div className={styles.overlayEmoji}>⏸️</div>
                <div className={styles.overlayTitle}>Paused</div>
                <div className={styles.overlaySub}>Press Space or P to resume</div>
                <button className="btn btn-primary" onClick={game.pause}>▶ Resume</button>
              </>
            ) : state === 'dead' ? (
              <>
                <div className={styles.overlayEmoji}>{score > 0 && score >= best ? '🏆' : '💀'}</div>
                <div className={styles.overlayTitle}>{score >= best && score > 0 ? 'New Best!' : 'Game Over!'}</div>
                <div className={styles.overlaySub}>Score: {score} · Length: {length} · Level: {level}</div>
                <button className="btn btn-primary" onClick={game.start}>🔄 Play Again</button>
              </>
            ) : (
              <>
                <div className={styles.overlayEmoji}>🐍</div>
                <div className={styles.overlayTitle}>Snake!</div>
                <div className={styles.overlaySub}>Eat food, grow longer, don't hit yourself or the walls!</div>
                <button className="btn btn-primary" onClick={game.start}>▶ Start Game</button>
                <div className={styles.keyHint}>⌨️ Arrow keys or WASD · Space / P to pause</div>
              </>
            )}
          </div>
        )}
      </div>

      <div className={styles.hint}>💡 <span>Plan your path ahead — don't corner yourself as you grow!</span></div>

      <div className={styles.controls}>
        {state === 'running' && (
          <button className="btn btn-secondary" onClick={game.pause}>⏸ Pause</button>
        )}
        <button className="btn btn-secondary" onClick={game.reset}>🔄 Restart</button>
      </div>

      <div className={`${styles.tips} glass`}>
        <h3>📚 Strategy Tips</h3>
        <div className={styles.tipsGrid}>
          <div className={styles.tipItem}><strong>🌀 Hug the Walls</strong>Loop the edges early for more room.</div>
          <div className={styles.tipItem}><strong>🚫 No Dead Ends</strong>Always keep an escape route open.</div>
          <div className={styles.tipItem}><strong>📐 Spiral In</strong>Spiral inward to fill the board safely.</div>
          <div className={styles.tipItem}><strong>🔄 Wrap Mode</strong>Pass through edges to escape tight spots!</div>
        </div>
      </div>
    </div>
  )
}

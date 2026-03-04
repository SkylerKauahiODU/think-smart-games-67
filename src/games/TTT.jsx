import { Link } from 'react-router-dom'
import { useSoundEnabled } from '../components/Layout'
import { useAudio } from '../hooks/useAudio'
import { useStats } from '../hooks/useStats'
import { useConfetti } from '../hooks/useConfetti'
import { useTTT } from '../hooks/useTTT'
import styles from './TTT.module.css'

const HINTS_3 = ["Control the center — most powerful square!", "Look for a fork — two threats at once!", "Block their 2-in-a-row now!", "Corners give 3 winning lines!", "Think 2 moves ahead!"]
const HINTS_5 = ["Need 4 in a row on 5×5!", "Center zone is prime!", "Create multiple threats!", "Watch those long diagonals!", "Block AND build in one move!"]

export default function TTT() {
  const soundEnabled = useSoundEnabled()
  const audio = useAudio(soundEnabled)
  const { recordWin, recordLoss } = useStats()
  const confetti = useConfetti()
  const game = useTTT(audio)

  const hint = game.gridSize === 5
    ? HINTS_5[Math.floor(Math.random() * HINTS_5.length)]
    : HINTS_3[Math.floor(Math.random() * HINTS_3.length)]

  function handleWin(w) {
    if (game.mode === '2p' || w === 'X') { confetti(); recordWin('ttt') }
    else recordLoss()
  }

  const p2Name = game.mode === '2p' ? 'PLAYER 2' : 'COMPUTER'
  const statusMsg = game.winCells.length
    ? `🎉 ${game.current === 'X' ? 'Player 1' : p2Name} wins!`
    : game.isDraw ? "🤝 Draw!"
    : game.mode !== '2p' && game.current === 'O' ? '🤖 Thinking...'
    : `${game.current === 'X' ? '❌ Player 1' : `⭕ ${p2Name}`}'s turn!`

  return (
    <div className="game-screen-wrap">
      <Link to="/" className="back-btn">← Back to Hub</Link>
      <div className="game-header"><h2>🧠 Smart-Tac-Toe</h2><p>Get {game.gridSize === 5 ? 4 : 3} in a row to win!</p></div>

      {/* Mode selector */}
      <div className={`${styles.modeCard} glass`}>
        <h2>⚙️ Mode</h2>
        <div className="mode-buttons">
          {['2p','easy','hard'].map(m => (
            <button key={m} className={`mode-btn${game.mode === m ? ' active' : ''}`} onClick={() => game.switchMode(m)}>
              {m === '2p' ? '👥 2 Players' : m === 'easy' ? '🤖 AI Easy' : '🤖 AI Hard'}
            </button>
          ))}
        </div>
        <div className={styles.gridToggle}>
          <span>3×3</span>
          <label className={styles.switch}>
            <input type="checkbox" checked={game.gridSize === 5} onChange={game.toggleGrid} />
            <span className={styles.slider} />
          </label>
          <span>5×5 <span className={styles.newBadge}>NEW</span></span>
        </div>
      </div>

      {/* Players */}
      <div className={styles.players}>
        <div className={`${styles.player} glass${game.current === 'X' && !game.winCells.length ? ` ${styles.activePlayer}` : ''}`}>
          <div className={styles.sym}>❌</div>
          <div className={styles.pname}>PLAYER 1</div>
          <div className={styles.pscore}>{game.scores.X}</div>
        </div>
        <div className={styles.vs}>VS</div>
        <div className={`${styles.player} glass${game.current === 'O' && !game.winCells.length ? ` ${styles.activePlayer}` : ''}`}>
          <div className={styles.sym}>⭕</div>
          <div className={styles.pname}>{p2Name}</div>
          <div className={styles.pscore}>{game.scores.O}</div>
        </div>
      </div>

      <div className={`${styles.status} glass`}>{statusMsg}</div>

      {/* Board */}
      <div className={`${styles.board} glass ${game.gridSize === 5 ? styles.grid5 : styles.grid3}`}>
        {game.board.map((cell, i) => (
          <div
            key={i}
            onClick={() => { game.click(i); if (game.winCells.length && cell) handleWin(cell) }}
            className={`${styles.cell}${cell ? ` ${styles.taken} ${cell === 'X' ? styles.xcell : styles.ocell}` : ''}${game.winCells.includes(i) ? ` ${styles.winner}` : ''}`}
          >
            {cell && <span className={styles.symInner}>{cell === 'X' ? '❌' : '⭕'}</span>}
          </div>
        ))}
      </div>

      <div className={styles.hint}>💡 <span>{hint}</span></div>

      <div className={styles.controls}>
        <button className="btn btn-primary" onClick={() => game.reset(game.gridSize, true)}>🔄 New Round</button>
        {game.mode !== '2p' && (
          <button className={styles.undoBtn} disabled={!game.history.length || game.busy} onClick={game.undo}>↩️ Undo</button>
        )}
        <button className="btn btn-secondary" onClick={() => game.reset(game.gridSize, false)}>🏁 Reset</button>
      </div>

      <div className={`${styles.tips} glass`}>
        <h3>📚 Strategy Tips</h3>
        <div className={styles.tipsGrid}>
          <div className={styles.tipItem}><strong>🎯 Center First</strong>Most winning paths cross here.</div>
          <div className={styles.tipItem}><strong>🔀 Fork It!</strong>Two threats at once!</div>
          <div className={styles.tipItem}><strong>🛡️ Always Block</strong>Stop 2-in-a-row fast.</div>
          <div className={styles.tipItem}><strong>📐 Corner Power</strong>3 winning lines each.</div>
        </div>
      </div>
    </div>
  )
}

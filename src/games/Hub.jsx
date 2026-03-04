import { Link } from 'react-router-dom'
import { useStats } from '../hooks/useStats'
import styles from './Hub.module.css'

const TIPS = [
  "In Smart-Tac-Toe, controlling the center gives you the most paths to win!",
  "In Memory Flip, scan ALL cards before clicking — build a mental map!",
  "In Connect Four, the center column is the most powerful — fill it first!",
  "In Snake, hug the walls in wide loops to keep options open!",
  "In Word Scramble, look for common endings like -ING, -ED or -LY first!",
  "Every game here trains a real brain skill. The more you play, the smarter you get!",
]

const GAMES = [
  { to:'/ttt',   icon:'🧠', title:'Smart-Tac-Toe',   desc:'Classic strategy upgraded! Play 3×3 or 5×5 and think two moves ahead.',         tags:[['purple','Strategy'],['yellow','Logic'],['pink','2 Players']], cls:'ttt', winKey:'wins-ttt',   winLabel:'Wins' },
  { to:'/mem',   icon:'🃏', title:'Memory Card Flip', desc:'Flip cards and find matching pairs. Train your brain to remember patterns!',       tags:[['pink','Memory'],['yellow','Concentration'],['cyan','Patterns']], cls:'mem', winKey:'wins-mem',   winLabel:'Best' },
  { to:'/c4',    icon:'🔴', title:'Connect Four',     desc:'Drop your discs and connect four in a row. Block, plan, and outsmart!',            tags:[['red','Spatial'],['yellow','Planning'],['purple','2 Players']], cls:'c4',  winKey:'wins-c4',    winLabel:'Wins' },
  { to:'/snake', icon:'🐍', title:'Snake',             desc:"Guide your snake to eat food and grow — don't hit the walls or yourself!",         tags:[['green','Reflexes'],['cyan','Awareness'],['yellow','Focus']], cls:'snake',winKey:'wins-snake', winLabel:'Best' },
  { to:'/word',  icon:'📝', title:'Word Scramble',    desc:'Unscramble jumbled letters and race the clock to build your vocabulary!',           tags:[['blue','Vocabulary'],['purple','Language'],['cyan','Speed']], cls:'word', winKey:'wins-word',  winLabel:'Best' },
]

export default function Hub() {
  const { stats } = useStats()
  const tip = TIPS[Math.floor(Math.random() * TIPS.length)]

  const bestGame = Object.entries(stats.wins).sort((a,b)=>b[1]-a[1])[0]
  const bestLabels = { ttt:'TTT', mem:'Memory', c4:'Connect4', snake:'Snake', word:'Words' }

  function getWin(g) {
    if (g.winKey === 'wins-mem')   return stats.bestMemScore > 0 ? stats.bestMemScore : '—'
    if (g.winKey === 'wins-snake') return stats.bestSnake > 0 ? stats.bestSnake : 0
    if (g.winKey === 'wins-word')  return stats.wins.word > 0 ? stats.wins.word : '—'
    if (g.winKey === 'wins-ttt')   return stats.wins.ttt
    if (g.winKey === 'wins-c4')    return stats.wins.c4
    return 0
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.hero}>
        <div className={styles.badge}>✨ 5 Games · 1 App</div>
        <h1 className={styles.title}>Think Smart<br/>Games</h1>
        <p className={styles.sub}>Five brain-building games for kids and families. Play, learn, and grow smarter every round!</p>
      </div>

      <div className={styles.statsBar}>
        {[
          { icon:'🏆', val: stats.totalWins,  label:'Total Wins' },
          { icon:'🎮', val: stats.gamesPlayed, label:'Games Played' },
          { icon:'🔥', val: stats.streak,      label:'Win Streak' },
          { icon:'⭐', val: bestGame[1] > 0 ? bestLabels[bestGame[0]] : '—', label:'Best Game' },
        ].map(({ icon, val, label }) => (
          <div key={label} className={`${styles.statCard} glass`}>
            <div className={styles.statIcon}>{icon}</div>
            <div className={styles.statVal}>{val}</div>
            <div className={styles.statLabel}>{label}</div>
          </div>
        ))}
      </div>

      <div className={styles.sectionTitle}>🎮 Choose Your Game</div>
      <div className={styles.grid}>
        {GAMES.map(g => (
          <Link key={g.to} to={g.to} className={`${styles.card} ${styles['card_'+g.cls]}`}>
            <span className={styles.cardIcon}>{g.icon}</span>
            <div className={styles.cardTitle}>{g.title}</div>
            <div className={styles.cardDesc}>{g.desc}</div>
            <div className={styles.cardTags}>
              {g.tags.map(([color, label]) => (
                <span key={label} className={`tag tag-${color}`}>{label}</span>
              ))}
            </div>
            <div className={styles.cardFooter}>
              <div className={styles.cardWins}>{g.winLabel}: <span>{getWin(g)}</span></div>
              <button className={`${styles.playBtn} ${styles['play_'+g.cls]}`}>▶ Play</button>
            </div>
          </Link>
        ))}
      </div>

      <div className={`${styles.tipStrip} glass`}>
        <span className={styles.tipIcon}>💡</span>
        <span className={styles.tipText}>{tip}</span>
      </div>
    </div>
  )
}

import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSoundEnabled } from '../components/Layout'
import { useAudio } from '../hooks/useAudio'
import { useStats } from '../hooks/useStats'
import { useConfetti } from '../hooks/useConfetti'
import styles from './C4.module.css'

const ROWS = 6, COLS = 7
const COLOURS = [
  {name:'Red',    hex:'#ef4444',shadow:'rgba(239,68,68,0.6)'},
  {name:'Orange', hex:'#f97316',shadow:'rgba(249,115,22,0.6)'},
  {name:'Yellow', hex:'#fbbf24',shadow:'rgba(251,191,36,0.6)'},
  {name:'Green',  hex:'#10b981',shadow:'rgba(16,185,129,0.6)'},
  {name:'Cyan',   hex:'#06b6d4',shadow:'rgba(6,182,212,0.6)'},
  {name:'Blue',   hex:'#3b82f6',shadow:'rgba(59,130,246,0.6)'},
  {name:'Purple', hex:'#a855f7',shadow:'rgba(168,85,247,0.6)'},
  {name:'Pink',   hex:'#ec4899',shadow:'rgba(236,72,153,0.6)'},
  {name:'White',  hex:'#e2e8f0',shadow:'rgba(226,232,240,0.6)'},
]

function emptyBoard() { return Array.from({length:ROWS}, ()=>Array(COLS).fill(0)) }
function findRow(board, col) { for(let r=ROWS-1;r>=0;r--) if(!board[r][col]) return r; return -1 }
function checkWin(board, row, col, player) {
  const dirs = [[0,1],[1,0],[1,1],[1,-1]]
  for(const [dr,dc] of dirs) {
    const cells = [[row,col]]
    for(let d=1;d<=3;d++){const r=row+dr*d,c=col+dc*d;if(r>=0&&r<ROWS&&c>=0&&c<COLS&&board[r][c]===player)cells.push([r,c]);else break}
    for(let d=1;d<=3;d++){const r=row-dr*d,c=col-dc*d;if(r>=0&&r<ROWS&&c>=0&&c<COLS&&board[r][c]===player)cells.push([r,c]);else break}
    if(cells.length>=4) return cells
  }
  return null
}
function scoreWindow(w) {
  const ai=w.filter(v=>v===2).length,hu=w.filter(v=>v===1).length,em=w.filter(v=>v===0).length
  if(ai===4)return 100;if(ai===3&&em===1)return 5;if(ai===2&&em===2)return 2;if(hu===3&&em===1)return -4;return 0
}
function scoreBoard(board) {
  let score=0; const mid=Math.floor(COLS/2)
  for(let r=0;r<ROWS;r++){if(board[r][mid]===2)score+=3;else if(board[r][mid]===1)score-=3}
  const dirs=[[0,1],[1,0],[1,1],[1,-1]]
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)for(const[dr,dc]of dirs){const w=[];for(let i=0;i<4;i++){const nr=r+dr*i,nc=c+dc*i;if(nr>=0&&nr<ROWS&&nc>=0&&nc<COLS)w.push(board[nr][nc])}if(w.length===4)score+=scoreWindow(w)}
  return score
}
function minimax(board, depth, isMax, a, b) {
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(board[r][c]!==0){const w=checkWin(board,r,c,board[r][c]);if(w)return board[r][c]===2?(depth+1)*1000:(depth+1)*-1000}
  const valid=[];for(let c=0;c<COLS;c++)if(findRow(board,c)!==-1)valid.push(c)
  if(depth===0||!valid.length)return scoreBoard(board)
  if(isMax){let val=-Infinity;for(const c of valid){const r=findRow(board,c);board[r][c]=2;val=Math.max(val,minimax(board,depth-1,false,a,b));board[r][c]=0;a=Math.max(a,val);if(a>=b)break}return val}
  else{let val=Infinity;for(const c of valid){const r=findRow(board,c);board[r][c]=1;val=Math.min(val,minimax(board,depth-1,true,a,b));board[r][c]=0;b=Math.min(b,val);if(a>=b)break}return val}
}
function bestMove(board, mode) {
  const valid=[];for(let c=0;c<COLS;c++)if(findRow(board,c)!==-1)valid.push(c)
  for(const c of valid){const r=findRow(board,c);board[r][c]=2;if(checkWin(board,r,c,2)){board[r][c]=0;return c}board[r][c]=0}
  for(const c of valid){const r=findRow(board,c);board[r][c]=1;if(checkWin(board,r,c,1)){board[r][c]=0;return c}board[r][c]=0}
  if(mode==='easy'&&Math.random()<0.45)return valid[Math.floor(Math.random()*valid.length)]
  let best=-Infinity,bestCol=valid.includes(3)?3:valid[0]
  for(const c of valid){const r=findRow(board,c);board[r][c]=2;const s=minimax(board,5,false,-Infinity,Infinity);board[r][c]=0;if(s>best){best=s;bestCol=c}}
  return bestCol
}

export default function C4() {
  const soundEnabled = useSoundEnabled()
  const audio = useAudio(soundEnabled)
  const { recordWin, recordLoss } = useStats()
  const confetti = useConfetti()

  const [mode, setMode] = useState('2p')
  const [p1Col, setP1Col] = useState(0)
  const [p2Col, setP2Col] = useState(3)
  const [board, setBoard] = useState(emptyBoard)
  const [turn, setTurn] = useState(1)
  const [scores, setScores] = useState({1:0,2:0})
  const [winCells, setWinCells] = useState(null)
  const [isDraw, setIsDraw] = useState(false)
  const [busy, setBusy] = useState(false)
  const [showOverlay, setShowOverlay] = useState(false)
  const [overlayData, setOverlayData] = useState(null)
  const [lastDrop, setLastDrop] = useState(null)

  const newGame = useCallback(() => {
    setBoard(emptyBoard()); setTurn(1); setWinCells(null)
    setIsDraw(false); setBusy(false); setShowOverlay(false); setLastDrop(null)
  }, [])

  const drop = useCallback((col) => {
    if (winCells || isDraw || busy) return
    if (mode !== '2p' && turn === 2) return
    const row = findRow(board, col)
    if (row === -1) return

    const newBoard = board.map(r=>[...r])
    newBoard[row][col] = turn
    audio.playDrop()
    setLastDrop({row,col})
    setBoard(newBoard)

    const win = checkWin(newBoard, row, col, turn)
    if (win) { endWin(newBoard, turn, win); return }
    if (newBoard[0].every((_,c)=>findRow(newBoard,c)===-1)) { endDraw(); return }

    if (mode !== '2p') {
      setBusy(true); setTurn(2)
      setTimeout(() => {
        const aiCol = bestMove(newBoard.map(r=>[...r]), mode)
        const aiRow = findRow(newBoard, aiCol)
        const aiBoard = newBoard.map(r=>[...r])
        aiBoard[aiRow][aiCol] = 2
        audio.playDrop()
        setLastDrop({row:aiRow,col:aiCol})
        setBoard(aiBoard)
        const aiWin = checkWin(aiBoard, aiRow, aiCol, 2)
        if (aiWin) { endWin(aiBoard, 2, aiWin); return }
        if (aiBoard[0].every((_,c)=>findRow(aiBoard,c)===-1)) { endDraw(); return }
        setTurn(1); setBusy(false)
      }, 520)
    } else {
      setTurn(t => t === 1 ? 2 : 1)
    }
  }, [board, turn, mode, winCells, isDraw, busy, audio])

  function endWin(bd, player, cells) {
    setWinCells(cells); setBusy(false)
    setScores(s => ({...s, [player]: s[player]+1}))
    const isAI = mode !== '2p' && player === 2
    const name = player===1?'Player 1':(mode==='2p'?'Player 2':'Computer')
    setOverlayData({ emoji: isAI?'🤖':'🏆', title:`${name} Wins!`, sub:`Connected four in a row!` })
    setTimeout(() => {
      setShowOverlay(true)
      if(isAI){audio.playLose();recordLoss()}
      else{confetti();audio.playWin();recordWin('c4')}
    }, 400)
  }
  function endDraw() {
    setIsDraw(true); setBusy(false)
    setOverlayData({emoji:'🤝',title:"It's a Draw!",sub:'The board is completely full!'})
    setTimeout(()=>setShowOverlay(true),400)
    audio.playDraw()
  }

  const c1 = COLOURS[p1Col], c2 = COLOURS[p2Col]

  return (
    <div className="game-screen-wrap">
      {showOverlay && (
        <div className={styles.overlay}>
          <div className={`${styles.winBox} glass`}>
            <span className={styles.winEmoji}>{overlayData.emoji}</span>
            <div className={styles.winTitle}>{overlayData.title}</div>
            <div className={styles.winSub}>{overlayData.sub}</div>
            <div className={styles.winBtns}>
              <button className="btn btn-primary" onClick={newGame}>🔄 Play Again</button>
              <Link to="/" className="btn btn-secondary">🏠 Hub</Link>
            </div>
          </div>
        </div>
      )}

      <Link to="/" className="back-btn">← Back to Hub</Link>
      <div className="game-header"><h2>🔴 Connect Four</h2><p>Drop your disc — connect 4 in a row to win!</p></div>

      {/* Colour + mode panel */}
      <div className={`${styles.colourPanel} glass`}>
        <h2>🎨 Customise &amp; Mode</h2>
        <div className={styles.colourRows}>
          {[[p1Col,setP1Col,'🔴 Player 1'],[p2Col,setP2Col,mode==='2p'?'🔵 Player 2':'🤖 AI']].map(([sel,setSel,label],pi)=>(
            <div key={pi} className={styles.colourPlayer}>
              <div className={styles.colourLabel}>{label}</div>
              <div className={styles.swatches}>
                {COLOURS.map((col,i)=>(
                  <div key={i} className={`${styles.swatch}${sel===i?` ${styles.swatchSel}`:''}`}
                    style={{background:col.hex,boxShadow:`0 2px 8px ${col.shadow}`}}
                    title={col.name} onClick={()=>setSel(i)} />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className={styles.modeRow}>
          {['2p','easy','hard'].map(m=>(
            <button key={m} className={`${styles.modeBtn}${mode===m?` ${styles.modeBtnActive}`:''}`}
              onClick={()=>{setMode(m);newGame()}}>
              {m==='2p'?'👥 2 Players':m==='easy'?'🤖 AI Easy':'🤖 AI Hard'}
            </button>
          ))}
        </div>
      </div>

      {/* Players */}
      <div className={styles.players}>
        {[1,2].map(p=>{
          const col = p===1?c1:c2
          return (
            <div key={p} className={`${styles.pCard} glass`} style={{borderColor:turn===p&&!winCells?`${col.hex}99`:'transparent'}}>
              <div className={styles.disc} style={{background:col.hex,boxShadow:`0 3px 10px ${col.shadow}`}} />
              <div className={styles.pName}>{p===1?'PLAYER 1':(mode==='2p'?'PLAYER 2':'COMPUTER')}</div>
              <div className={styles.pScore}>{scores[p]}</div>
            </div>
          )
        })}
      </div>

      {/* Status */}
      <div className={`${styles.status} glass`}>
        {winCells ? `🎉 ${turn===1?'Player 1':(mode==='2p'?'Player 2':'Computer')} wins!`
          : isDraw ? "🤝 Draw!"
          : mode!=='2p'&&turn===2 ? '🤖 Computer is thinking...'
          : <><span className={styles.dot} style={{background:(turn===1?c1:c2).hex,boxShadow:`0 0 8px ${(turn===1?c1:c2).shadow}`}}/>
              {`${turn===1?'Player 1':(mode==='2p'?'Player 2':'Computer')}'s turn`}</>}
      </div>

      {/* Column buttons */}
      <div className={styles.colBtns}>
        {Array.from({length:COLS},(_,col)=>{
          const col_colour = (turn===1?c1:c2)
          return (
            <button key={col} className={styles.colBtn}
              style={{borderColor:`${col_colour.hex}88`}}
              disabled={!!winCells||isDraw||busy||(mode!=='2p'&&turn===2)||findRow(board,col)===-1}
              onClick={()=>drop(col)}>▼</button>
          )
        })}
      </div>

      {/* Board */}
      <div className={`${styles.boardWrap} glass`}>
        <div className={styles.board}>
          {board.map((row,r)=>row.map((cell,c)=>{
            const isWin = winCells?.some(([wr,wc])=>wr===r&&wc===c)
            const isLast = lastDrop?.row===r&&lastDrop?.col===c
            const col = cell===1?c1:cell===2?c2:null
            return (
              <div key={`${r}-${c}`} className={`${styles.cell}${isWin?` ${styles.cellWin}`:''}`}>
                {cell!==0&&<div className={styles.disc2}
                  style={{background:col.hex,boxShadow:`0 3px 12px ${col.shadow},inset 0 -3px 6px rgba(0,0,0,0.25),inset 0 3px 6px rgba(255,255,255,0.15)`,
                    animation:isLast?`c4drop ${Math.max(0.15,r*0.06)}s cubic-bezier(0.25,0.46,0.45,0.94) forwards`:undefined}}/>}
              </div>
            )
          }))}
        </div>
      </div>

      <div className={styles.controls}>
        <button className="btn btn-primary" onClick={newGame}>🔄 New Round</button>
        <button className="btn btn-secondary" onClick={()=>{setScores({1:0,2:0});newGame()}}>🏁 Reset All</button>
      </div>
    </div>
  )
}

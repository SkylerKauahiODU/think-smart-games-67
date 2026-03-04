import { useState, useRef, useCallback, useEffect } from 'react'

const GRID = 20
const SPEEDS = { slow: 180, medium: 120, fast: 70 }
const FOOD_EMOJIS = ['🍎','🍊','🍋','🍇','🍓','🍒','🍕','🍔','🌮','🍩','🎂','🍪']

function randCell(snake) {
  let pos
  do { pos = { x: Math.floor(Math.random()*GRID), y: Math.floor(Math.random()*GRID) } }
  while (snake.some(s => s.x === pos.x && s.y === pos.y))
  return pos
}

export function useSnake(audio, recordWin, recordLoss) {
  const [state, setState] = useState('idle')   // idle | running | paused | dead
  const [snake, setSnake] = useState([{ x: 10, y: 10 }])
  const [food, setFood] = useState({ x: 15, y: 10 })
  const [foodEmoji, setFoodEmoji] = useState('🍎')
  const [dir, setDir] = useState({ x: 1, y: 0 })
  const [score, setScore] = useState(0)
  const [length, setLength] = useState(1)
  const [level, setLevel] = useState(1)
  const [best, setBest] = useState(0)
  const [speed, setSpeed] = useState('slow')
  const [walls, setWalls] = useState('classic')
  const [foodsEaten, setFoodsEaten] = useState(0)

  const snakeRef = useRef([{ x: 10, y: 10 }])
  const dirRef = useRef({ x: 1, y: 0 })
  const nextDirRef = useRef({ x: 1, y: 0 })
  const foodRef = useRef({ x: 15, y: 10 })
  const scoreRef = useRef(0)
  const levelRef = useRef(1)
  const foodsEatenRef = useRef(0)
  const stateRef = useRef('idle')
  const speedRef = useRef('slow')
  const wallsRef = useRef('classic')
  const timerRef = useRef(null)
  const bestRef = useRef(0)

  const getInterval = useCallback((lvl, spd) => {
    return Math.max(50, SPEEDS[spd] - (lvl - 1) * 5)
  }, [])

  const spawnFood = useCallback((currentSnake) => {
    const pos = randCell(currentSnake)
    const emoji = FOOD_EMOJIS[Math.floor(Math.random() * FOOD_EMOJIS.length)]
    foodRef.current = pos
    setFood(pos)
    setFoodEmoji(emoji)
  }, [])

  const stop = useCallback(() => {
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null }
  }, [])

  const tick = useCallback(() => {
    const s = [...snakeRef.current]
    const d = nextDirRef.current
    dirRef.current = d

    let head = { x: s[0].x + d.x, y: s[0].y + d.y }

    if (wallsRef.current === 'wrap') {
      head.x = (head.x + GRID) % GRID
      head.y = (head.y + GRID) % GRID
    } else {
      if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
        stateRef.current = 'dead'
        setState('dead')
        stop()
        audio.playLose()
        recordLoss()
        return
      }
    }

    if (s.some(seg => seg.x === head.x && seg.y === head.y)) {
      stateRef.current = 'dead'
      setState('dead')
      stop()
      audio.playLose()
      recordLoss()
      return
    }

    const ate = head.x === foodRef.current.x && head.y === foodRef.current.y
    const newSnake = ate ? [head, ...s] : [head, ...s.slice(0, -1)]
    snakeRef.current = newSnake
    setSnake(newSnake)

    if (ate) {
      const newFoodsEaten = foodsEatenRef.current + 1
      foodsEatenRef.current = newFoodsEaten
      setFoodsEaten(newFoodsEaten)

      const newLevel = 1 + Math.floor(newFoodsEaten / 5)
      const leveledUp = newLevel > levelRef.current
      levelRef.current = newLevel
      setLevel(newLevel)

      const pts = 10 + (newLevel - 1) * 5
      const newScore = scoreRef.current + pts
      scoreRef.current = newScore
      setScore(newScore)
      setLength(newSnake.length)

      if (newScore > bestRef.current) {
        bestRef.current = newScore
        setBest(newScore)
        recordWin('snake', newScore)
      }

      if (leveledUp) audio.playLevelUp()
      else audio.playEat()

      spawnFood(newSnake)
    }

    const interval = getInterval(levelRef.current, speedRef.current)
    timerRef.current = setTimeout(tick, interval)
  }, [audio, stop, spawnFood, getInterval, recordWin, recordLoss])

  const start = useCallback(() => {
    stop()
    const initSnake = [{ x: 10, y: 10 }]
    snakeRef.current = initSnake
    dirRef.current = { x: 1, y: 0 }
    nextDirRef.current = { x: 1, y: 0 }
    scoreRef.current = 0
    levelRef.current = 1
    foodsEatenRef.current = 0
    stateRef.current = 'running'

    setSnake(initSnake)
    setDir({ x: 1, y: 0 })
    setScore(0)
    setLength(1)
    setLevel(1)
    setFoodsEaten(0)
    setState('running')

    spawnFood(initSnake)
    timerRef.current = setTimeout(tick, SPEEDS[speedRef.current])
  }, [stop, spawnFood, tick])

  const reset = useCallback(() => {
    stop()
    stateRef.current = 'idle'
    setState('idle')
    setSnake([{ x: 10, y: 10 }])
    setScore(0); setLength(1); setLevel(1); setFoodsEaten(0)
  }, [stop])

  const pause = useCallback(() => {
    if (stateRef.current === 'running') {
      stop(); stateRef.current = 'paused'; setState('paused')
    } else if (stateRef.current === 'paused') {
      stateRef.current = 'running'; setState('running')
      timerRef.current = setTimeout(tick, getInterval(levelRef.current, speedRef.current))
    }
  }, [stop, tick, getInterval])

  const changeSpeed = useCallback((s) => {
    speedRef.current = s
    setSpeed(s)
  }, [])

  const changeWalls = useCallback((w) => {
    wallsRef.current = w
    setWalls(w)
  }, [])

  // Keyboard handler
  useEffect(() => {
    const KEYS = {
      ArrowUp: {x:0,y:-1}, ArrowDown: {x:0,y:1}, ArrowLeft: {x:-1,y:0}, ArrowRight: {x:1,y:0},
      w: {x:0,y:-1}, s: {x:0,y:1}, a: {x:-1,y:0}, d: {x:1,y:0},
      W: {x:0,y:-1}, S: {x:0,y:1}, A: {x:-1,y:0}, D: {x:1,y:0},
    }
    const handler = (e) => {
      if ((e.key === ' ' || e.key === 'p' || e.key === 'P') && stateRef.current !== 'idle') {
        pause(); return
      }
      const newDir = KEYS[e.key]
      if (!newDir) return
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) e.preventDefault()
      const cur = dirRef.current
      if (newDir.x === -cur.x && newDir.y === -cur.y) return
      nextDirRef.current = newDir
      setDir(newDir)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [pause])

  // Cleanup on unmount
  useEffect(() => () => stop(), [stop])

  const headEmoji = () => {
    const d = dirRef.current
    if (d.x === 1)  return '➡️'
    if (d.x === -1) return '⬅️'
    if (d.y === -1) return '⬆️'
    return '⬇️'
  }

  return {
    GRID, state, snake, food, foodEmoji, dir, score, length, level, best,
    speed, walls, start, reset, pause, changeSpeed, changeWalls, headEmoji,
    dirState: dirRef.current,
    isRunning: stateRef.current === 'running',
  }
}

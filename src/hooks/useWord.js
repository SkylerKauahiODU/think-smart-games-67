import { useState, useRef, useCallback, useEffect } from 'react'

const WORDS = {
  animals:  [{w:'ELEPHANT',e:'🐘'},{w:'PENGUIN',e:'🐧'},{w:'DOLPHIN',e:'🐬'},{w:'GIRAFFE',e:'🦒'},{w:'CHEETAH',e:'🐆'},{w:'GORILLA',e:'🦍'},{w:'FLAMINGO',e:'🦩'},{w:'CROCODILE',e:'🐊'},{w:'BUTTERFLY',e:'🦋'},{w:'HAMSTER',e:'🐹'},{w:'OCTOPUS',e:'🐙'},{w:'PARROT',e:'🦜'},{w:'LEOPARD',e:'🐆'},{w:'WALRUS',e:'🦭'},{w:'JAGUAR',e:'🐆'},{w:'PELICAN',e:'🐦'},{w:'TOUCAN',e:'🦜'},{w:'PORCUPINE',e:'🦔'},{w:'MONGOOSE',e:'🦡'},{w:'PANTHER',e:'🐈'}],
  food:     [{w:'PIZZA',e:'🍕'},{w:'BURGER',e:'🍔'},{w:'NOODLES',e:'🍜'},{w:'SUSHI',e:'🍣'},{w:'TACO',e:'🌮'},{w:'WAFFLE',e:'🧇'},{w:'PRETZEL',e:'🥨'},{w:'LASAGNA',e:'🍝'},{w:'BROWNIE',e:'🍫'},{w:'MUFFIN',e:'🧁'},{w:'DUMPLING',e:'🥟'},{w:'BAGEL',e:'🥯'},{w:'BURRITO',e:'🌯'},{w:'PANCAKE',e:'🥞'},{w:'CROISSANT',e:'🥐'},{w:'AVOCADO',e:'🥑'},{w:'BROCCOLI',e:'🥦'},{w:'POPCORN',e:'🍿'},{w:'NACHOS',e:'🫔'},{w:'RISOTTO',e:'🍚'}],
  sports:   [{w:'FOOTBALL',e:'🏈'},{w:'BASEBALL',e:'⚾'},{w:'TENNIS',e:'🎾'},{w:'HOCKEY',e:'🏒'},{w:'CRICKET',e:'🏏'},{w:'SURFING',e:'🏄'},{w:'ARCHERY',e:'🎯'},{w:'FENCING',e:'🤺'},{w:'CYCLING',e:'🚴'},{w:'KARATE',e:'🥋'},{w:'BOWLING',e:'🎳'},{w:'SKATING',e:'⛸️'},{w:'ROWING',e:'🚣'},{w:'DIVING',e:'🤿'},{w:'WRESTLING',e:'🤼'},{w:'LACROSSE',e:'🥍'},{w:'CURLING',e:'🥌'},{w:'SQUASH',e:'🎾'},{w:'TRIATHLON',e:'🏅'},{w:'BOBSLED',e:'🛷'}],
  science:  [{w:'GRAVITY',e:'🍎'},{w:'PROTON',e:'⚛️'},{w:'PHOTON',e:'💡'},{w:'NUCLEUS',e:'⚛️'},{w:'VOLCANO',e:'🌋'},{w:'ECLIPSE',e:'🌑'},{w:'CRYSTAL',e:'💎'},{w:'NEUTRON',e:'⚛️'},{w:'ELEMENT',e:'🧪'},{w:'PROTEIN',e:'🧬'},{w:'POLYMER',e:'🧪'},{w:'PRISM',e:'🌈'},{w:'EROSION',e:'🏔️'},{w:'OSMOSIS',e:'🌊'},{w:'CATALYST',e:'⚗️'},{w:'FRICTION',e:'🔧'},{w:'MOLECULE',e:'🧬'},{w:'NEBULA',e:'🌌'},{w:'FOSSIL',e:'🦕'},{w:'PLASMA',e:'⚡'}],
  countries:[{w:'BRAZIL',e:'🇧🇷'},{w:'JAPAN',e:'🇯🇵'},{w:'FRANCE',e:'🇫🇷'},{w:'CANADA',e:'🇨🇦'},{w:'MEXICO',e:'🇲🇽'},{w:'EGYPT',e:'🇪🇬'},{w:'NORWAY',e:'🇳🇴'},{w:'SWEDEN',e:'🇸🇪'},{w:'TURKEY',e:'🇹🇷'},{w:'GREECE',e:'🇬🇷'},{w:'POLAND',e:'🇵🇱'},{w:'KENYA',e:'🇰🇪'},{w:'CHILE',e:'🇨🇱'},{w:'PERU',e:'🇵🇪'},{w:'NEPAL',e:'🇳🇵'},{w:'IRELAND',e:'🇮🇪'},{w:'CROATIA',e:'🇭🇷'},{w:'UKRAINE',e:'🇺🇦'},{w:'ICELAND',e:'🇮🇸'},{w:'VIETNAM',e:'🇻🇳'}],
}

export const CAT_META = {
  animals:  {label:'🐾 Animals',   color:'#34d399'},
  food:     {label:'🍔 Food',      color:'#f97316'},
  sports:   {label:'⚽ Sports',    color:'#60a5fa'},
  science:  {label:'🔬 Science',   color:'#a78bfa'},
  countries:{label:'🌍 Countries', color:'#fb923c'},
}

const TOTAL_ROUNDS = 10
const TIME = 20
const CIRC = 2 * Math.PI * 44

export function useWord(audio, recordWin, recordLoss) {
  const [activeCats, setActiveCats] = useState(new Set(Object.keys(WORDS)))
  const [phase, setPhase] = useState('idle')   // idle | active | result | gameover
  const [round, setRound] = useState(1)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [best, setBest] = useState(0)
  const [timeLeft, setTimeLeft] = useState(TIME)
  const [currentWord, setCurrentWord] = useState('')
  const [currentEmoji, setCurrentEmoji] = useState('')
  const [currentCat, setCurrentCat] = useState('')
  const [scrambled, setScrambled] = useState('')
  const [hintUsed, setHintUsed] = useState(false)
  const [revealedIdx, setRevealedIdx] = useState([])
  const [resultData, setResultData] = useState(null)
  const [gameOverData, setGameOverData] = useState(null)

  const usedWords = useRef(new Set())
  const timerRef = useRef(null)
  const roundRef = useRef(1)
  const scoreRef = useRef(0)
  const streakRef = useRef(0)
  const correctRef = useRef(0)
  const bestRef = useRef(0)
  const bestStreakRef = useRef(0)
  const currentWordRef = useRef('')
  const hintUsedRef = useRef(false)
  const activeCatsRef = useRef(new Set(Object.keys(WORDS)))

  const stopTimer = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
  }, [])

  const scrambleWord = (word) => {
    let s; let tries = 0
    do { s = word.split('').sort(() => Math.random() - 0.5).join(''); tries++ }
    while (s === word && tries < 20)
    return s
  }

  const pickWord = useCallback(() => {
    const cats = [...activeCatsRef.current]
    const cat = cats[Math.floor(Math.random() * cats.length)]
    const pool = WORDS[cat].filter(w => !usedWords.current.has(w.w))
    if (pool.length === 0) usedWords.current.clear()
    const available = pool.length > 0 ? pool : WORDS[cat]
    return { ...available[Math.floor(Math.random() * available.length)], cat }
  }, [])

  const startRound = useCallback(() => {
    stopTimer()
    const { w, e, cat } = pickWord()
    usedWords.current.add(w)
    currentWordRef.current = w
    hintUsedRef.current = false

    setCurrentWord(w)
    setCurrentEmoji(e)
    setCurrentCat(cat)
    setScrambled(scrambleWord(w))
    setHintUsed(false)
    setRevealedIdx([])
    setTimeLeft(TIME)
    setPhase('active')

    let t = TIME
    timerRef.current = setInterval(() => {
      t--
      setTimeLeft(t)
      if (t <= 5) audio.playTimerTick()
      if (t <= 0) {
        stopTimer()
        streakRef.current = 0
        setStreak(0)
        const rd = { type:'timeout', word: currentWordRef.current, pts: 0 }
        setResultData(rd)
        setPhase('result')
        audio.playLose()
        roundRef.current++
        setRound(roundRef.current)
        setTimeout(() => {
          if (roundRef.current > TOTAL_ROUNDS) finishGame()
          else startRound()
        }, 1400)
      }
    }, 1000)
  }, [stopTimer, pickWord, audio])

  const startGame = useCallback(() => {
    stopTimer()
    roundRef.current = 1; scoreRef.current = 0; streakRef.current = 0
    correctRef.current = 0; bestStreakRef.current = 0
    usedWords.current.clear()
    setRound(1); setScore(0); setStreak(0); setCorrect(0); setBestStreak(0)
    setGameOverData(null); setResultData(null)
    startRound()
  }, [stopTimer, startRound])

  const finishGame = useCallback(() => {
    stopTimer()
    setGameOverData({
      score: scoreRef.current,
      correct: correctRef.current,
      bestStreak: bestStreakRef.current,
    })
    setPhase('gameover')
    if (scoreRef.current >= bestRef.current && scoreRef.current > 0) {
      audio.playWin(); recordWin('word', scoreRef.current)
    } else {
      recordLoss()
    }
  }, [stopTimer, audio, recordWin, recordLoss])

  const submit = useCallback((guess) => {
    if (guess.toUpperCase() !== currentWordRef.current) return false

    stopTimer()
    const newStreak = streakRef.current + 1
    streakRef.current = newStreak
    if (newStreak > bestStreakRef.current) bestStreakRef.current = newStreak
    correctRef.current++

    const timeBonus = Math.round(0) // will be set from component with actual timeLeft
    const streakBonus = (newStreak - 1) * 5
    const hintPenalty = hintUsedRef.current ? 5 : 0
    const pts = Math.max(5, 10 + streakBonus - hintPenalty + 15)  // base 25 pts
    scoreRef.current += pts

    if (scoreRef.current > bestRef.current) {
      bestRef.current = scoreRef.current
      setBest(scoreRef.current)
    }

    setScore(scoreRef.current)
    setStreak(newStreak)
    setCorrect(correctRef.current)

    const rd = { type: 'correct', word: currentWordRef.current, pts, streak: newStreak }
    setResultData(rd)
    setPhase('result')
    audio.playMatch()

    roundRef.current++
    setRound(roundRef.current)

    setTimeout(() => {
      if (roundRef.current > TOTAL_ROUNDS) finishGame()
      else startRound()
    }, newStreak >= 3 ? 1800 : 1600)

    return true
  }, [stopTimer, startRound, finishGame, audio])

  const submitWithTime = useCallback((guess, tLeft) => {
    if (guess.toUpperCase() !== currentWordRef.current) return false

    stopTimer()
    const newStreak = streakRef.current + 1
    streakRef.current = newStreak
    if (newStreak > bestStreakRef.current) bestStreakRef.current = newStreak
    correctRef.current++

    const timeBonus = Math.round(tLeft * (20 / TIME))
    const streakBonus = (newStreak - 1) * 5
    const hintPenalty = hintUsedRef.current ? 5 : 0
    const pts = Math.max(5, 10 + timeBonus + streakBonus - hintPenalty)
    scoreRef.current += pts

    if (scoreRef.current > bestRef.current) {
      bestRef.current = scoreRef.current
      setBest(scoreRef.current)
    }

    setScore(scoreRef.current)
    setStreak(newStreak)
    setCorrect(correctRef.current)

    const rd = { type: 'correct', word: currentWordRef.current, pts, streak: newStreak }
    setResultData(rd)
    setPhase('result')
    audio.playMatch()

    roundRef.current++
    setRound(roundRef.current)

    setTimeout(() => {
      if (roundRef.current > TOTAL_ROUNDS) finishGame()
      else startRound()
    }, newStreak >= 3 ? 1800 : 1600)

    return true
  }, [stopTimer, startRound, finishGame, audio])

  const skip = useCallback(() => {
    stopTimer()
    streakRef.current = 0
    setStreak(0)
    setResultData({ type: 'skip', word: currentWordRef.current, pts: 0 })
    setPhase('result')
    roundRef.current++
    setRound(roundRef.current)
    setTimeout(() => {
      if (roundRef.current > TOTAL_ROUNDS) finishGame()
      else startRound()
    }, 1200)
  }, [stopTimer, startRound, finishGame])

  const useHint = useCallback(() => {
    if (hintUsedRef.current) return
    hintUsedRef.current = true
    setHintUsed(true)
    const idx = Math.floor(Math.random() * currentWordRef.current.length)
    setRevealedIdx([idx])
    audio.playFlip()
  }, [audio])

  const toggleCat = useCallback((cat) => {
    setActiveCats(prev => {
      if (prev.size === 1 && prev.has(cat)) return prev
      const next = new Set(prev)
      next.has(cat) ? next.delete(cat) : next.add(cat)
      activeCatsRef.current = next
      return next
    })
  }, [])

  useEffect(() => () => stopTimer(), [stopTimer])

  const timerOffset = CIRC * (1 - timeLeft / TIME)
  const timerColor = timeLeft <= 5 ? '#ef4444' : timeLeft <= 10 ? '#f97316' : '#3b82f6'

  return {
    CIRC, activeCats, phase, round, score, streak, best, timeLeft, timerOffset, timerColor,
    currentWord, currentEmoji, currentCat, scrambled, hintUsed, revealedIdx,
    resultData, gameOverData, TOTAL_ROUNDS,
    startGame, submitWithTime, skip, useHint, toggleCat,
  }
}

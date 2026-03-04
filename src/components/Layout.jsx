import { useState } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import styles from './Layout.module.css'

const NAV = [
  { to: '/',      label: '🏠 Home'   },
  { to: '/ttt',   label: '🧠 TTT'    },
  { to: '/mem',   label: '🃏 Memory' },
  { to: '/c4',    label: '🔴 C4'     },
  { to: '/snake', label: '🐍 Snake'  },
  { to: '/word',  label: '📝 Word'   },
]

export default function Layout() {
  const [sound, setSound] = useState(true)

  return (
    <>
      {/* Background */}
      <div className="bg-orb orb1" /><div className="bg-orb orb2" />
      <div className="bg-orb orb3" /><div className="bg-orb orb4" />
      <div className="bg-orb orb5" /><div className="bg-mesh" />
      <div id="confetti-root" className={styles.confettiRoot} />

      {/* Sound toggle */}
      <button className={styles.soundBtn} onClick={() => setSound(s => !s)}>
        {sound ? '🔊 Sound On' : '🔇 Sound Off'}
      </button>

      <div className={styles.page}>
        {/* Nav */}
        <nav className={`${styles.topNav} glass`}>
          <NavLink to="/" className={styles.logo}>🧠 Think Smart Games</NavLink>
          <div className={styles.navRight}>
            {NAV.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `${styles.navBtn}${isActive ? ` ${styles.navBtnActive}` : ''}`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Page content — passes soundEnabled down via context */}
        <SoundContext.Provider value={sound}>
          <Outlet />
        </SoundContext.Provider>
      </div>
    </>
  )
}

// Simple context so any game can read soundEnabled
import { createContext, useContext } from 'react'
export const SoundContext = createContext(true)
export const useSoundEnabled = () => useContext(SoundContext)

import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Hub     from './games/Hub'
import TTT     from './games/TTT'
import Memory  from './games/Memory'
import C4      from './games/C4'
import Snake   from './games/Snake'
import Word    from './games/Word'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/"      element={<Hub />} />
        <Route path="/ttt"   element={<TTT />} />
        <Route path="/mem"   element={<Memory />} />
        <Route path="/c4"    element={<C4 />} />
        <Route path="/snake" element={<Snake />} />
        <Route path="/word"  element={<Word />} />
      </Route>
    </Routes>
  )
}

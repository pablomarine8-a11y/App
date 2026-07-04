import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { confirmAge, isAgeConfirmed } from './lib/prefs'
import Layout from './components/Layout'
import AgeGate from './pages/AgeGate'
import Home from './pages/Home'
import Gallery from './pages/Gallery'
import PoseDetail from './pages/PoseDetail'
import Guides from './pages/Guides'
import GuideDetail from './pages/GuideDetail'
import Session from './pages/Session'
import Vault from './pages/Vault'

export default function App() {
  const [ageOk, setAgeOk] = useState(isAgeConfirmed)

  if (!ageOk) {
    return (
      <AgeGate
        onConfirm={() => {
          confirmAge()
          setAgeOk(true)
        }}
      />
    )
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/galeria" element={<Gallery />} />
        <Route path="/galeria/:categoryId" element={<Gallery />} />
        <Route path="/pose/:poseId" element={<PoseDetail />} />
        <Route path="/guias" element={<Guides />} />
        <Route path="/guias/:guideId" element={<GuideDetail />} />
        <Route path="/sessao" element={<Session />} />
        <Route path="/cofre" element={<Vault />} />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  )
}

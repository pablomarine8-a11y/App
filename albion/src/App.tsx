import { HashRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { SettingsProvider } from './lib/settings'
import { Home } from './pages/Home'
import { BlackMarket } from './pages/BlackMarket'
import { Transport } from './pages/Transport'
import { Refining } from './pages/Refining'
import { Prices } from './pages/Prices'
import { Calculator } from './pages/Calculator'

export default function App() {
  return (
    <SettingsProvider>
      {/* HashRouter mantém as rotas funcionando em qualquer host estático,
          sem precisar de regra de rewrite no servidor. */}
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="mercado-negro" element={<BlackMarket />} />
            <Route path="transporte" element={<Transport />} />
            <Route path="refino" element={<Refining />} />
            <Route path="precos" element={<Prices />} />
            <Route path="calculadora" element={<Calculator />} />
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </HashRouter>
    </SettingsProvider>
  )
}

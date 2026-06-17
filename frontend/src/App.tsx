import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { BarChart2, Upload, List } from 'lucide-react'
import AnalyzePage from './pages/AnalyzePage'
import HistoryPage from './pages/HistoryPage'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-cyan-600 rounded-lg flex items-center justify-center">
                <BarChart2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold text-white">VisualIQ</span>
                <span className="text-xs text-gray-500 block -mt-1">AI Chart & Data Analyzer</span>
              </div>
            </div>
            <nav className="flex gap-1">
              {[
                { to: '/', label: 'Analyze Chart', icon: Upload },
                { to: '/history', label: 'History', icon: List },
              ].map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} end={to === '/'}
                  className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-cyan-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>
                  <Icon className="w-4 h-4" />{label}
                </NavLink>
              ))}
            </nav>
          </div>
        </header>
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<AnalyzePage />} />
            <Route path="/history" element={<HistoryPage />} />
          </Routes>
        </main>
        <footer className="border-t border-gray-800 py-4 text-center text-xs text-gray-600">
          VisualIQ — Google DePlot + LLaMA-Vision + Nemotron-Super
        </footer>
      </div>
    </BrowserRouter>
  )
}

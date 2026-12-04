import { Routes, Route } from 'react-router'
import SiteNav from './components/SiteNav'
import Home from './pages/Home'
import Minfa1Page from './pages/Minfa1Page'
import GraphPage from './pages/GraphPage'
import SlidesPage from './pages/SlidesPage'
import CasesPage from './pages/CasesPage'
import QuizPage from './pages/QuizPage'
import ExamPage from './pages/ExamPage'

export default function App() {
  return (
    <div className="flex h-screen flex-col bg-[#f7f5f0]">
      <SiteNav />
      <div className="min-h-0 flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/minfa1" element={<Minfa1Page />} />
          <Route path="/graph" element={<GraphPage />} />
          <Route path="/slides" element={<SlidesPage />} />
          <Route path="/cases" element={<CasesPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/exam" element={<ExamPage />} />
        </Routes>
      </div>
    </div>
  )
}

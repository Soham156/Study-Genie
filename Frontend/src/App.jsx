import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import LandingPage from './LandingPage'
import SummariesPage from './pages/SummariesPage'
import QuizPage from './pages/QuizPage'
import FlashcardsPage from './pages/FlashcardsPage'
import MindMappingPage from './pages/MindMappingPage'
import StudyContestsPage from './pages/StudyContestsPage'
import PPTQuestioningPage from './pages/PPTQuestioningPage'
import './App.css'

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/summaries" element={<SummariesPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/flashcards" element={<FlashcardsPage />} />
          <Route path="/mindmapping" element={<MindMappingPage />} />
          <Route path="/contests" element={<StudyContestsPage />} />
          <Route path="/ppt-questions" element={<PPTQuestioningPage />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App

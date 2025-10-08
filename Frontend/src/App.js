// ...existing imports...
import MindMappingPage from './pages/MindMappingPage'

function App() {
  return (
    <Router>
      <Routes>
        // ...existing routes...
        <Route path="/summaries" element={<SummariesPage />} />
        <Route path="/mindmapping" element={<MindMappingPage />} />
        // ...existing routes...
      </Routes>
    </Router>
  )
}

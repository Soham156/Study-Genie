import React, { useState } from 'react'
import Navbar from '../Navbar'
import Footer from '../Footer'
import ApiService from '../services/api'
import './MindMappingPage.css'

function MindMappingPage() {
  const [uploadedFile, setUploadedFile] = useState(null)
  const [fileId, setFileId] = useState(null)
  const [mindMap, setMindMap] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')
  const [selectedLayout, setSelectedLayout] = useState('hierarchical')
  const [mindMapData, setMindMapData] = useState(null)
  const [showConcepts, setShowConcepts] = useState(false)

  const handleFileUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    setUploadedFile(file)
    setError('')

    try {
      const response = await ApiService.uploadFile(file)
      setFileId(response.file.id)} catch (error) {setError(`Upload failed: ${error.message}`)
    }
  }

  const generateMindMap = async () => {
    if (!fileId) {
      setError('Please upload a file first')
      return
    }

    setIsGenerating(true)
    setError('')

    try {
      const response = await ApiService.generateMindMap(fileId)
      setMindMap(response.mindMap.content)
      setMindMapData(response.mindMap)} catch (error) {setError(`Failed to generate mind map: ${error.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  const downloadMindMap = (format = 'txt') => {
    if (!mindMap) return

    const blob = new Blob([mindMap], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${uploadedFile?.name || 'document'}_mindmap.${format}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const exportToPDF = () => {
    // This would integrate with a PDF library like jsPDF
    downloadMindMap('pdf')
  }

  const exportToImage = () => {
    // This would convert the mind map to an image
    downloadMindMap('png')
  }

  return (
    <div className="mindmapping-page">
      <Navbar />

      <div className="page-content">
        <div className="hero-section">
          <div className="container">
            <h1>AI-Generated Mind Maps</h1>
            <p>Transform your study materials into interactive visual maps with AI-generated connections, customizable layouts, and multiple export options.</p>
          </div>
        </div>

        <div className="features-section">
          <div className="container">
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">🔗</div>
                <h3>AI-Generated Connections</h3>
                <p>Our AI automatically identifies and visualizes relationships between concepts in your study material.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">🗺️</div>
                <h3>Interactive Visual Maps</h3>
                <p>Navigate through your content with dynamic, clickable mind maps that reveal deeper connections.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">🎨</div>
                <h3>Customizable Layouts</h3>
                <p>Choose from multiple layout styles including hierarchical, radial, and network views to suit your learning style.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">📤</div>
                <h3>Export to Image/PDF</h3>
                <p>Save your mind maps as high-quality images or PDFs for printing, sharing, and offline study.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="demo-section">
          <div className="container">
            <h2>Create Your Mind Map</h2>
            <div className="demo-container">
              <div className="upload-area">
                <h3>Upload Your Document</h3>
                <div className="file-upload">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={handleFileUpload}
                    id="file-upload"
                  />
                  <label htmlFor="file-upload" className="upload-button">
                    Choose File
                  </label>
                  {uploadedFile && (
                    <p className="file-name">Selected: {uploadedFile.name}</p>
                  )}
                </div>

                <div className="layout-selector">
                  <h4>Choose Layout Style</h4>
                  <select
                    value={selectedLayout}
                    onChange={(e) => setSelectedLayout(e.target.value)}
                    className="layout-dropdown"
                  >
                    <option value="hierarchical">Hierarchical Tree</option>
                    <option value="radial">Radial Map</option>
                    <option value="network">Network Diagram</option>
                    <option value="flowchart">Flowchart</option>
                  </select>
                </div>

                <button
                  className="generate-btn"
                  onClick={generateMindMap}
                  disabled={!fileId || isGenerating}
                >
                  {isGenerating ? 'Generating Mind Map...' : 'Generate Mind Map'}
                </button>

                {error && (
                  <div className="error-message">
                    {error}
                  </div>
                )}
              </div>

              <div className="mindmap-area">
                <h3>Generated Mind Map</h3>
                <div className="mindmap-content">
                  {isGenerating ? (
                    <div className="loading">
                      <div className="spinner"></div>
                      <p>AI is creating your interactive mind map...</p>
                    </div>
                  ) : mindMap ? (
                    <div className="mindmap-display">
                      <div className="mindmap-controls">
                        <button
                          className={`control-btn ${showConcepts ? 'active' : ''}`}
                          onClick={() => setShowConcepts(!showConcepts)}
                        >
                          {showConcepts ? 'Hide' : 'Show'} Concept Details
                        </button>
                      </div>

                      <div className="mindmap-visualization">
                        <div className="mindmap-canvas">
                          <div className="mindmap-header">
                            <h4>📊 ASCII Art Mind Map</h4>
                            <p>Generated from: {uploadedFile?.name}</p>
                          </div>
                          <pre className="mindmap-text">{mindMap}</pre>
                        </div>
                      </div>

                      {showConcepts && mindMapData?.concepts && (
                        <div className="concepts-panel">
                          <h4>🧠 Extracted Concepts</h4>
                          <div className="concepts-grid">
                            <div className="main-topic">
                              <h5>Main Topic:</h5>
                              <span className="topic-name">{mindMapData.concepts.mainTopic}</span>
                            </div>
                            <div className="concept-list">
                              {mindMapData.concepts.concepts?.map((concept, index) => (
                                <div key={index} className="concept-item">
                                  <h6>{concept.name}</h6>
                                  <ul>
                                    {concept.subtopics?.map((subtopic, subIndex) => (
                                      <li key={subIndex}>{subtopic}</li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="export-options">
                        <button className="download-btn" onClick={() => downloadMindMap('txt')}>
                          📄 Download ASCII Art
                        </button>
                        <button className="download-btn pdf" onClick={exportToPDF}>
                          📑 Export PDF
                        </button>
                        <button className="download-btn image" onClick={exportToImage}>
                          🖼️ Export Image
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="placeholder">
                      <div className="placeholder-icon">🧠</div>
                      <p>Upload a document to generate an interactive mind map</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="how-it-works">
          <div className="container">
            <h2>How It Works</h2>
            <div className="steps">
              <div className="step">
                <div className="step-number">1</div>
                <h3>Upload Content</h3>
                <p>Upload your study material and choose your preferred mind map layout style.</p>
              </div>

              <div className="step">
                <div className="step-number">2</div>
                <h3>AI Analysis</h3>
                <p>Our AI analyzes content structure and automatically generates connections between concepts.</p>
              </div>

              <div className="step">
                <div className="step-number">3</div>
                <h3>Interactive Map</h3>
                <p>Explore your personalized mind map with clickable nodes and visual connections.</p>
              </div>

              <div className="step">
                <div className="step-number">4</div>
                <h3>Export & Share</h3>
                <p>Save your mind map as an image or PDF for offline study and easy sharing.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}

export default MindMappingPage

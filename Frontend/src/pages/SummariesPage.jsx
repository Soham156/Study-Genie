import React, { useState } from 'react'
import Navbar from '../Navbar'
import Footer from '../Footer'
import ApiService from '../services/api'
import './SummariesPage.css'

function SummariesPage() {
  const [uploadedFile, setUploadedFile] = useState(null)
  const [fileId, setFileId] = useState(null)
  const [summary, setSummary] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')

  const handleFileUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    setUploadedFile(file)
    setError('')

    try {
      // Upload file to server
      const response = await ApiService.uploadFile(file)
      setFileId(response.file.id)
    } catch (error) {
      setError(`Upload failed: ${error.message}`)
    }
  }

  const generateSummary = async () => {
    if (!fileId) {
      setError('Please upload a file first')
      return
    }

    setIsGenerating(true)
    setError('')

    try {
      const response = await ApiService.generateSummary(fileId, 'standard')
      setSummary(response.summary.content)
    } catch (error) {
      setError(`Failed to generate summary: ${error.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  const downloadSummary = () => {
    if (!summary) return

    const blob = new Blob([summary], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${uploadedFile?.name || 'document'}_summary.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="summaries-page">
      <Navbar />

      <div className="page-content">
        <div className="hero-section">
          <div className="container">
            <h1>AI-Powered Summaries</h1>
            <p>Transform lengthy textbooks and articles into concise, easy-to-understand summaries that highlight key concepts and important information.</p>
          </div>
        </div>

        <div className="features-section">
          <div className="container">
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">🧠</div>
                <h3>Intelligent Content Extraction</h3>
                <p>Our AI analyzes your documents to identify and extract the most important information automatically.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">🎯</div>
                <h3>Key Concept Identification</h3>
                <p>Advanced algorithms highlight main ideas, supporting details, and critical concepts for better understanding.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">📏</div>
                <h3>Multiple Summary Lengths</h3>
                <p>Choose from brief overviews to detailed summaries based on your study needs and time constraints.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">📤</div>
                <h3>Export to Various Formats</h3>
                <p>Download your summaries as PDF, Word documents, or plain text for easy sharing and printing.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="demo-section">
          <div className="container">
            <h2>Try It Now</h2>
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
                <button
                  className="generate-btn"
                  onClick={generateSummary}
                  disabled={!fileId || isGenerating}
                >
                  {isGenerating ? 'Generating Summary...' : 'Generate Summary'}
                </button>

                {error && (
                  <div className="error-message" style={{ color: 'red', marginTop: '10px' }}>
                    {error}
                  </div>
                )}
              </div>

              <div className="summary-area">
                <h3>Generated Summary</h3>
                <div className="summary-content">
                  {isGenerating ? (
                    <div className="loading">
                      <div className="spinner"></div>
                      <p>AI is analyzing your document...</p>
                    </div>
                  ) : summary ? (
                    <div className="summary-text">
                      <p>{summary}</p>
                      <button className="download-btn" onClick={downloadSummary}>
                        Download Summary
                      </button>
                    </div>
                  ) : (
                    <p className="placeholder">Upload a document to generate a summary</p>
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
                <h3>Upload Document</h3>
                <p>Upload your PDF, Word document, or text file to our secure platform.</p>
              </div>

              <div className="step">
                <div className="step-number">2</div>
                <h3>AI Analysis</h3>
                <p>Our advanced AI analyzes the content, identifies key concepts, and understands the structure.</p>
              </div>

              <div className="step">
                <div className="step-number">3</div>
                <h3>Generate Summary</h3>
                <p>Get a comprehensive summary that captures the essential information and main ideas.</p>
              </div>

              <div className="step">
                <div className="step-number">4</div>
                <h3>Download & Study</h3>
                <p>Download your summary in your preferred format and use it for effective studying.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}

export default SummariesPage

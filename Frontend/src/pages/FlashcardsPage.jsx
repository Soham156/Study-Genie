import React, { useState } from 'react'
import Navbar from '../Navbar'
import Footer from '../Footer'
import ApiService from '../services/api'
import './FlashcardsPage.css'

function FlashcardsPage() {
  const [uploadedFile, setUploadedFile] = useState(null)
  const [fileId, setFileId] = useState(null)
  const [flashcards, setFlashcards] = useState([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [currentCard, setCurrentCard] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [studyMode, setStudyMode] = useState(false)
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

  const generateFlashcards = async () => {
    if (!fileId) {
      setError('Please upload a file first')
      return
    }

    setIsGenerating(true)
    setError('')

    try {
      const response = await ApiService.generateFlashcards(fileId, 5)
      setFlashcards(response.flashcards.cards)
    } catch (error) {
      setError(`Failed to generate flashcards: ${error.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  const nextCard = () => {
    if (currentCard < flashcards.length - 1) {
      setCurrentCard(currentCard + 1)
      setShowAnswer(false)
    }
  }

  const prevCard = () => {
    if (currentCard > 0) {
      setCurrentCard(currentCard - 1)
      setShowAnswer(false)
    }
  }

  const toggleAnswer = () => {
    setShowAnswer(!showAnswer)
  }

  const startStudyMode = () => {
    setStudyMode(true)
    setCurrentCard(0)
    setShowAnswer(false)
  }

  return (
    <div className="flashcards-page">
      <Navbar />

      <div className="page-content">
        <div className="hero-section">
          <div className="container">
            <h1>Flashcard Generator</h1>
            <p>Create interactive flashcards from your study materials and master concepts through spaced repetition learning.</p>
          </div>
        </div>

        <div className="features-section">
          <div className="container">
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">🎯</div>
                <h3>Smart Content Extraction</h3>
                <p>AI automatically identifies key concepts and creates question-answer pairs from your materials.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">🔄</div>
                <h3>Spaced Repetition</h3>
                <p>Advanced algorithms optimize review timing to maximize retention and learning efficiency.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">📱</div>
                <h3>Study Anywhere</h3>
                <p>Access your flashcards on any device, with offline support for uninterrupted studying.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">📊</div>
                <h3>Progress Tracking</h3>
                <p>Monitor your learning progress with detailed analytics and performance insights.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="demo-section">
          <div className="container">
            <h2>Create Your Flashcards</h2>
            <div className="demo-container">
              <div className="upload-area">
                <h3>Upload Study Material</h3>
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
                  onClick={generateFlashcards}
                  disabled={!fileId || isGenerating}
                >
                  {isGenerating ? 'Generating Flashcards...' : 'Generate Flashcards'}
                </button>

                {error && (
                  <div className="error-message" style={{ color: 'red', marginTop: '10px' }}>
                    {error}
                  </div>
                )}
              </div>

              <div className="flashcards-area">
                <h3>Study Your Flashcards</h3>
                <div className="flashcards-content">
                  {isGenerating ? (
                    <div className="loading">
                      <div className="spinner"></div>
                      <p>AI is creating your flashcards...</p>
                    </div>
                  ) : flashcards.length > 0 ? (
                    <div className="flashcard-interface">
                      {!studyMode ? (
                        <div className="flashcards-preview">
                          <h4>Generated {flashcards.length} Flashcards</h4>
                          <div className="flashcards-list">
                            {flashcards.slice(0, 3).map((card, index) => (
                              <div key={card.id} className="flashcard-preview">
                                <div className="preview-question">
                                  <strong>Q{index + 1}:</strong> {card.question}
                                </div>
                                <div className="preview-answer">
                                  <strong>A:</strong> {card.answer}
                                </div>
                              </div>
                            ))}
                            {flashcards.length > 3 && (
                              <p className="more-cards">... and {flashcards.length - 3} more cards</p>
                            )}
                          </div>
                          <button onClick={startStudyMode} className="study-btn">
                            Start Studying
                          </button>
                        </div>
                      ) : (
                        <div className="study-mode">
                          <div className="card-counter">
                            Card {currentCard + 1} of {flashcards.length}
                          </div>

                          <div className="flashcard">
                            <div className="card-side question-side">
                              <h5>Question</h5>
                              <p>{flashcards[currentCard].question}</p>
                            </div>

                            {showAnswer && (
                              <div className="card-side answer-side">
                                <h5>Answer</h5>
                                <p>{flashcards[currentCard].answer}</p>
                              </div>
                            )}
                          </div>

                          <div className="card-controls">
                            <button onClick={toggleAnswer} className="show-answer-btn">
                              {showAnswer ? 'Hide Answer' : 'Show Answer'}
                            </button>
                          </div>

                          <div className="card-navigation">
                            <button onClick={prevCard} disabled={currentCard === 0}>
                              Previous
                            </button>
                            <button onClick={nextCard} disabled={currentCard === flashcards.length - 1}>
                              Next
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="placeholder">Upload a document to generate flashcards</p>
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
                <p>Upload your study materials, notes, or textbooks to our AI-powered platform.</p>
              </div>

              <div className="step">
                <div className="step-number">2</div>
                <h3>AI Analysis</h3>
                <p>Our AI analyzes the content and identifies key concepts, facts, and important information.</p>
              </div>

              <div className="step">
                <div className="step-number">3</div>
                <h3>Generate Cards</h3>
                <p>AI creates question-answer pairs that test your understanding of the material.</p>
              </div>

              <div className="step">
                <div className="step-number">4</div>
                <h3>Study & Review</h3>
                <p>Use spaced repetition to study efficiently and retain information long-term.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}

export default FlashcardsPage

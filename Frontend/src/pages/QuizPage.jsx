import React, { useState } from 'react'
import Navbar from '../Navbar'
import Footer from '../Footer'
import ApiService from '../services/api'
import './QuizPage.css'

function QuizPage() {
  const [uploadedFile, setUploadedFile] = useState(null)
  const [fileId, setFileId] = useState(null)
  const [quiz, setQuiz] = useState(null)
  const [quizId, setQuizId] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [userAnswers, setUserAnswers] = useState({})
  const [showResults, setShowResults] = useState(false)
  const [results, setResults] = useState(null)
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

  const generateQuiz = async () => {
    if (!fileId) {
      setError('Please upload a file first')
      return
    }

    setIsGenerating(true)
    setError('')

    try {
      const response = await ApiService.generateQuiz(fileId, 4, 'medium')
      setQuiz(response.quiz)
      setQuizId(response.quiz.id)
      setCurrentQuestion(0)
      setUserAnswers({})
      setShowResults(false)
      setResults(null)
    } catch (error) {
      setError(`Failed to generate quiz: ${error.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleAnswerSelect = (questionId, answerIndex) => {
    setUserAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex
    }))
  }

  const calculateScore = () => {
    if (!quiz || !results) return 0
    return results.score
  }

  const nextQuestion = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const submitQuiz = async () => {
    if (!quizId) return

    try {
      const response = await ApiService.submitQuiz(quizId, userAnswers)
      setResults(response.results)
      setShowResults(true)
    } catch (error) {
      setError(`Failed to submit quiz: ${error.message}`)
    }
  }

  return (
    <div className="quiz-page">
      <Navbar />

      <div className="page-content">
        <div className="hero-section">
          <div className="container">
            <h1>Quiz Generator</h1>
            <p>Automatically generate personalized quizzes based on your study materials, with adaptive difficulty and comprehensive coverage.</p>
          </div>
        </div>

        <div className="features-section">
          <div className="container">
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">❓</div>
                <h3>Multiple Question Types</h3>
                <p>Generate multiple choice, true/false, and short answer questions to test different aspects of understanding.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">📊</div>
                <h3>Adaptive Difficulty</h3>
                <p>AI adjusts question complexity based on your performance and learning progress.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">📈</div>
                <h3>Performance Tracking</h3>
                <p>Monitor your progress with detailed analytics and performance insights.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">💡</div>
                <h3>Detailed Explanations</h3>
                <p>Get comprehensive explanations for each answer to enhance your learning.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="demo-section">
          <div className="container">
            <h2>Create Your Quiz</h2>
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
                  onClick={generateQuiz}
                  disabled={!fileId || isGenerating}
                >
                  {isGenerating ? 'Generating Quiz...' : 'Generate Quiz'}
                </button>

                {error && (
                  <div className="error-message" style={{ color: 'red', marginTop: '10px' }}>
                    {error}
                  </div>
                )}
              </div>

              <div className="quiz-area">
                <h3>Take Your Quiz</h3>
                <div className="quiz-content">
                  {isGenerating ? (
                    <div className="loading">
                      <div className="spinner"></div>
                      <p>AI is creating your quiz...</p>
                    </div>
                  ) : quiz ? (
                    <div className="quiz-interface">
                      {!showResults ? (
                        <>
                          <div className="quiz-header">
                            <h4>{quiz.title}</h4>
                            <p>Question {currentQuestion + 1} of {quiz.questions.length}</p>
                          </div>

                          <div className="question">
                            <h5>{quiz.questions[currentQuestion].question}</h5>
                            <div className="options">
                              {quiz.questions[currentQuestion].options.map((option, index) => (
                                <label key={index} className="option">
                                  <input
                                    type="radio"
                                    name={`question-${quiz.questions[currentQuestion].id}`}
                                    checked={userAnswers[quiz.questions[currentQuestion].id] === index}
                                    onChange={() => handleAnswerSelect(quiz.questions[currentQuestion].id, index)}
                                  />
                                  <span>{option}</span>
                                </label>
                              ))}
                            </div>
                          </div>

                          <div className="quiz-navigation">
                            <button onClick={prevQuestion} disabled={currentQuestion === 0}>
                              Previous
                            </button>
                            {currentQuestion === quiz.questions.length - 1 ? (
                              <button onClick={submitQuiz} className="submit-btn">
                                Submit Quiz
                              </button>
                            ) : (
                              <button onClick={nextQuestion}>
                                Next
                              </button>
                            )}
                          </div>
                        </>
                      ) : (
                        <div className="results">
                          <h4>Quiz Results</h4>
                          <div className="score">
                            <span className="score-number">{calculateScore()}%</span>
                            <span className="score-text">Correct</span>
                          </div>
                          <p>You got {results?.correctCount || 0} out of {quiz.questions.length} questions correct!</p>
                          <button onClick={() => {
                            setShowResults(false)
                            setCurrentQuestion(0)
                            setUserAnswers({})
                            setResults(null)
                          }} className="retake-btn">
                            Retake Quiz
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="placeholder">Upload a document to generate a quiz</p>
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
                <p>Our AI analyzes the content and identifies key concepts, important facts, and learning objectives.</p>
              </div>

              <div className="step">
                <div className="step-number">3</div>
                <h3>Generate Questions</h3>
                <p>AI creates diverse, challenging questions that test your understanding of the material.</p>
              </div>

              <div className="step">
                <div className="step-number">4</div>
                <h3>Test & Learn</h3>
                <p>Take the quiz, review your performance, and get detailed explanations for better learning.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}

export default QuizPage

import React, { useState } from 'react'
import Navbar from '../Navbar'
import Footer from '../Footer'
import ApiService from '../services/api'
import './PPTQuestioningPage.css'

function PPTQuestioningPage() {
    const [uploadedFile, setUploadedFile] = useState(null)
    const [fileId, setFileId] = useState(null)
    const [isUploading, setIsUploading] = useState(false)
    const [error, setError] = useState('')

    const [userQuestion, setUserQuestion] = useState('')
    const [isGeneratingAnswer, setIsGeneratingAnswer] = useState(false)
    const [currentAnswer, setCurrentAnswer] = useState('')
    const [questionHistory, setQuestionHistory] = useState([])

    const handleFileUpload = async (event) => {
        const file = event.target.files[0]
        if (!file) return

        setIsUploading(true)
        setError('')

        try {
            const response = await ApiService.uploadFile(file)
            setUploadedFile(file)
            setFileId(response.file.id)} catch (err) {
            setError('Failed to upload file: ' + err.message)} finally {
            setIsUploading(false)
        }
    }

    const handleQuestionSubmit = async () => {
        if (!userQuestion.trim() || !fileId) return

        setIsGeneratingAnswer(true)
        setError('')

        try {
            const response = await ApiService.answerPPTQuestion(fileId, userQuestion)const newQA = {
                id: Date.now(),
                question: userQuestion,
                answer: response.answer,
                timestamp: new Date().toLocaleTimeString(),
                fileName: response.fileName
            }

            setQuestionHistory(prev => [newQA, ...prev])
            setCurrentAnswer(response.answer)
            setUserQuestion('') // Clear the input

        } catch (err) {setError('Failed to get answer: ' + err.message)
        } finally {
            setIsGeneratingAnswer(false)
        }
    }

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleQuestionSubmit()
        }
    }

    const clearHistory = () => {
        setQuestionHistory([])
        setCurrentAnswer('')
    }

    const downloadHistory = () => {
        if (!questionHistory.length) return

        const historyText = questionHistory.map((qa, index) =>
            `Q${questionHistory.length - index}: ${qa.question}\nA: ${qa.answer}\n\n`
        ).join('')

        const blob = new Blob([historyText], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `PowerPoint_QA_${uploadedFile?.name || 'questions'}.txt`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
    }

    return (
        <div className="ppt-questioning-page">
            <Navbar />

            <div className="page-content">
                <div className="hero-section">
                    <div className="container">
                        <h1>💬 PowerPoint Q&A Assistant</h1>
                        <p>Upload your PowerPoint presentation and ask any questions about its content. Get instant, detailed answers based on your slides!</p>
                    </div>
                </div>

                <div className="features-section">
                    <div className="container">
                        <div className="upload-section">
                            <div className="upload-area">
                                <h3>📤 Upload PowerPoint File</h3>
                                <input
                                    type="file"
                                    accept=".ppt,.pptx"
                                    onChange={handleFileUpload}
                                    disabled={isUploading}
                                    className="file-input"
                                />

                                {isUploading && (
                                    <div className="loading">
                                        <div className="spinner"></div>
                                        <p>Uploading and processing your PowerPoint...</p>
                                    </div>
                                )}

                                {uploadedFile && !isUploading && (
                                    <div className="upload-success">
                                        <p>✅ <strong>{uploadedFile.name}</strong> uploaded successfully!</p>
                                        <p>You can now ask questions about this presentation.</p>
                                    </div>
                                )}

                                {error && (
                                    <div className="error-message">
                                        <p>❌ {error}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {fileId && (
                            <div className="question-section">
                                <div className="question-input-area">
                                    <h3>🤔 Ask a Question</h3>
                                    <div className="input-group">
                                        <textarea
                                            value={userQuestion}
                                            onChange={(e) => setUserQuestion(e.target.value)}
                                            onKeyPress={handleKeyPress}
                                            placeholder="Type your question about the PowerPoint presentation..."
                                            className="question-input"
                                            rows="3"
                                            disabled={isGeneratingAnswer}
                                        />
                                        <button
                                            onClick={handleQuestionSubmit}
                                            disabled={!userQuestion.trim() || isGeneratingAnswer}
                                            className="ask-button"
                                        >
                                            {isGeneratingAnswer ? (
                                                <>
                                                    <div className="spinner-small"></div>
                                                    Analyzing...
                                                </>
                                            ) : (
                                                '🔍 Get Answer'
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {currentAnswer && (
                                    <div className="answer-section">
                                        <h4>💡 Answer:</h4>
                                        <div className="answer-content">
                                            <p>{currentAnswer}</p>
                                        </div>
                                    </div>
                                )}

                                {questionHistory.length > 0 && (
                                    <div className="history-section">
                                        <div className="history-header">
                                            <h4>📚 Question History</h4>
                                            <div className="history-actions">
                                                <button onClick={downloadHistory} className="download-btn">
                                                    📥 Download
                                                </button>
                                                <button onClick={clearHistory} className="clear-btn">
                                                    🗑️ Clear
                                                </button>
                                            </div>
                                        </div>

                                        <div className="history-list">
                                            {questionHistory.map((qa) => (
                                                <div key={qa.id} className="qa-item">
                                                    <div className="question-item">
                                                        <strong>Q:</strong> {qa.question}
                                                        <span className="timestamp">{qa.timestamp}</span>
                                                    </div>
                                                    <div className="answer-item">
                                                        <strong>A:</strong> {qa.answer}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="how-it-works">
                            <h3>🔧 How It Works</h3>
                            <div className="steps-grid">
                                <div className="step">
                                    <div className="step-number">1</div>
                                    <h4>Upload PowerPoint</h4>
                                    <p>Upload your .ppt or .pptx presentation file</p>
                                </div>

                                <div className="step">
                                    <div className="step-number">2</div>
                                    <h4>Ask Questions</h4>
                                    <p>Type any question about your presentation content</p>
                                </div>

                                <div className="step">
                                    <div className="step-number">3</div>
                                    <h4>Get Answers</h4>
                                    <p>Receive detailed answers based on your slide content</p>
                                </div>

                                <div className="step">
                                    <div className="step-number">4</div>
                                    <h4>Review & Export</h4>
                                    <p>Review your Q&A history and download for later use</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    )
}

export default PPTQuestioningPage

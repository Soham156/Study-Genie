import React, { useState, useEffect } from 'react'
import Navbar from '../Navbar'
import Footer from '../Footer'
import ApiService from '../services/api'
import './StudyContestsPage.css'

function StudyContestsPage() {
  const [activeContests, setActiveContests] = useState([])
  const [userStats, setUserStats] = useState(null)
  const [leaderboard, setLeaderboard] = useState([])
  const [achievements, setAchievements] = useState([])
  const [globalLeaderboard, setGlobalLeaderboard] = useState([])
  const [isLoading, setIsLoading] = useState(false)

  // Contest taking states
  const [takingContest, setTakingContest] = useState(null)
  const [contestQuestions, setContestQuestions] = useState([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [contestAnswers, setContestAnswers] = useState({})
  const [contestTimeLeft, setContestTimeLeft] = useState(0)
  const [contestTimer, setContestTimer] = useState(null)
  const [selectedContest, setSelectedContest] = useState(null)

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showJoinModal, setShowJoinModal] = useState(false)
  const [showContestModal, setShowContestModal] = useState(false)

  // Contest creation form
  const [contestForm, setContestForm] = useState({
    title: '',
    description: '',
    subject: '',
    difficulty: 'Medium',
    duration: 30,
    startTime: '',
    maxParticipants: 100,
    isPublic: true,
    questions: []
  })

  // Question form
  const [currentQuestion, setCurrentQuestion] = useState({
    question: '',
    options: ['', '', '', ''],
    correctAnswer: 0,
    points: 10,
    timeLimit: 30
  })

  // Join contest form
  const [joinForm, setJoinForm] = useState({
    contestCode: ''
  })

  // User session (mock for now)
  const [currentUser] = useState({
    id: 'user_' + Math.random().toString(36).substr(2, 9),
    username: 'You'
  })

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true)
      try {
        // Load active contests
        const contests = await ApiService.getActiveContests()
        setActiveContests(contests)

        // Load global leaderboard
        try {
          const globalLeaderboard = await ApiService.getGlobalLeaderboard()
          setLeaderboard(globalLeaderboard.slice(0, 10)) // Top 10
        } catch (leaderboardError) {// Fallback leaderboard data
          setLeaderboard([
            { rank: 1, username: "Alex Chen", totalScore: 2450, badge: "🏆" },
            { rank: 2, username: "Sarah Johnson", totalScore: 2380, badge: "🥈" },
            { rank: 3, username: "Marcus Rodriguez", totalScore: 2210, badge: "🥉" },
            { rank: 4, username: "Emma Wilson", totalScore: 1890, badge: "" },
            { rank: 5, username: "You", totalScore: 1750, badge: "", userId: currentUser.id }
          ])
        }

        // Mock user stats and achievements for now
        setUserStats({
          totalContests: 12,
          wins: 3,
          currentStreak: 2,
          totalPoints: 1750
        })

        setAchievements([
          { id: 1, title: "First Victory", description: "Win your first contest", earned: true, icon: "🏆" },
          { id: 2, title: "Speed Demon", description: "Answer 10 questions in under 2 minutes", earned: true, icon: "⚡" },
          { id: 3, title: "Team Player", description: "Participate in 5 team challenges", earned: false, icon: "👥" },
          { id: 4, title: "Knowledge Master", description: "Score 90% or higher in 3 contests", earned: false, icon: "🧠" }
        ])
      } catch (error) {// Fallback to mock data
        setActiveContests([
          {
            _id: 'mock1',
            title: "Math Marathon",
            description: "Test your mathematical skills in this intensive quiz challenge",
            participants: [{ userId: '1' }, { userId: '2' }],
            startTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
            endTime: new Date(Date.now() + 4.5 * 60 * 60 * 1000), // 4.5 hours from now
            difficulty: "Medium",
            subject: "Mathematics",
            status: "upcoming",
            contestCode: "MATH123"
          }
        ])

        setLeaderboard([
          { rank: 1, username: "Alex Chen", totalScore: 2450, badge: "🏆" },
          { rank: 2, username: "Sarah Johnson", totalScore: 2380, badge: "🥈" },
          { rank: 3, username: "Marcus Rodriguez", totalScore: 2210, badge: "🥉" },
          { rank: 4, username: "Emma Wilson", totalScore: 1890, badge: "" },
          { rank: 5, username: "You", totalScore: 1750, badge: "", userId: currentUser.id }
        ])
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [currentUser.id])

  // Cleanup timer on unmount and when contestTimer changes
  useEffect(() => {
    return () => {
      if (contestTimer) {
        clearInterval(contestTimer)
      }
    }
  }, [contestTimer])

  const refreshContests = async () => {
    try {
      const contests = await ApiService.getActiveContests()
      setActiveContests(contests)

      try {
        const globalLeaderboard = await ApiService.getGlobalLeaderboard()
        setLeaderboard(globalLeaderboard.slice(0, 10))
      } catch (leaderboardError) {// Keep existing leaderboard or use fallback
      }
    } catch (error) {}
  }

  // Utility functions
  const formatTimeLeft = (endTime) => {
    const now = new Date()
    const end = new Date(endTime)
    const diff = end - now

    if (diff <= 0) return "Ended"

    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

    return `${hours}h ${minutes}m`
  }

  // Contest form handlers
  const handleContestFormChange = (field, value) => {
    setContestForm(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleQuestionChange = (field, value, index = null) => {
    if (field === 'options' && index !== null) {
      const newOptions = [...currentQuestion.options]
      newOptions[index] = value
      setCurrentQuestion(prev => ({
        ...prev,
        options: newOptions
      }))
    } else {
      setCurrentQuestion(prev => ({
        ...prev,
        [field]: value
      }))
    }
  }

  const addQuestion = () => {
    if (!currentQuestion.question.trim() || currentQuestion.options.some(opt => !opt.trim())) {
      alert('Please fill in all question fields')
      return
    }

    setContestForm(prev => ({
      ...prev,
      questions: [...prev.questions, { ...currentQuestion, id: prev.questions.length + 1 }]
    }))

    // Reset question form
    setCurrentQuestion({
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      points: 10,
      timeLimit: 30
    })
  }

  const removeQuestion = (index) => {
    setContestForm(prev => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index)
    }))
  }

  const createContest = async () => {
    try {
      if (!contestForm.title.trim() || !contestForm.description.trim() || contestForm.questions.length === 0) {
        alert('Please fill in all required fields and add at least one question')
        return
      }

      const contestData = {
        ...contestForm,
        creatorId: currentUser.id,
        creatorName: currentUser.username
      }

      const result = await ApiService.createContest(contestData)
      alert(`Contest created successfully! Contest Code: ${result.contestCode}`)

      setShowCreateModal(false)
      setContestForm({
        title: '',
        description: '',
        subject: '',
        difficulty: 'Medium',
        duration: 30,
        startTime: '',
        maxParticipants: 100,
        isPublic: true,
        questions: []
      })

      refreshContests() // Refresh contests
    } catch (error) {
      alert('Failed to create contest: ' + error.message)
    }
  }

  const joinContest = async (contest) => {
    try {
      await ApiService.joinContestByCode(contest.contestCode, currentUser.id, currentUser.username)
      alert('Successfully joined contest!')
      refreshContests() // Refresh contests
    } catch (error) {
      alert('Failed to join contest: ' + error.message)
    }
  }

  const startContest = async (contest) => {
    try {
      // Check if contest has started and is still active
      const now = new Date()
      const startTime = new Date(contest.startTime)
      const endTime = new Date(contest.endTime)

      if (now < startTime) {
        alert(`Contest hasn't started yet. It will begin at ${startTime.toLocaleString()}`)
        return
      }

      if (now > endTime) {
        alert('Contest has already ended.')
        return
      }

      // Get contest questions
      const response = await ApiService.getContestQuestions(contest._id || contest.id, currentUser.id)

      setTakingContest(contest)
      setContestQuestions(response.questions)
      setCurrentQuestionIndex(0)
      setContestAnswers({})

      // Calculate time left based on contest end time
      const timeLeft = Math.floor((endTime - now) / 1000) // in seconds
      setContestTimeLeft(timeLeft)

      // Start timer
      const timer = setInterval(() => {
        setContestTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer)
            submitContestAutomatically()
            return 0
          }
          return prev - 1
        })
      }, 1000)

      setContestTimer(timer)
    } catch (error) {
      alert('Failed to start contest: ' + error.message)
    }
  }

  const submitContestAutomatically = async () => {
    if (takingContest) {
      await submitContest()
    }
  }

  const submitContest = async () => {
    try {
      await ApiService.submitContestAnswers(takingContest._id || takingContest.id, currentUser.id, contestAnswers)
      alert('Contest submitted successfully!')

      // Clean up
      if (contestTimer) {
        clearInterval(contestTimer)
        setContestTimer(null)
      }

      setTakingContest(null)
      setContestQuestions([])
      setCurrentQuestionIndex(0)
      setContestAnswers({})
      setContestTimeLeft(0)

      refreshContests()
    } catch (error) {
      alert('Failed to submit contest: ' + error.message)
    }
  }

  const exitContest = () => {
    if (contestTimer) {
      clearInterval(contestTimer)
      setContestTimer(null)
    }

    setTakingContest(null)
    setContestQuestions([])
    setCurrentQuestionIndex(0)
    setContestAnswers({})
    setContestTimeLeft(0)
  }

  const selectAnswer = (questionId, answerIndex) => {
    setContestAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex
    }))
  }

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const joinContestByCode = async () => {
    try {
      if (!joinForm.contestCode.trim()) {
        alert('Please enter a contest code')
        return
      }

      await ApiService.joinContestByCode(joinForm.contestCode, currentUser.id, currentUser.username)
      alert('Successfully joined contest!')

      setShowJoinModal(false)
      setJoinForm({ contestCode: '' })
      refreshContests() // Refresh contests
    } catch (error) {
      alert('Failed to join contest: ' + error.message)
    }
  }

  return (
    <div className="contests-page">
      <Navbar />

      <div className="page-content">
        <div className="hero-section">
          <div className="container">
            <h1>Study Contests & Challenges</h1>
            <p>Compete with friends and classmates in fun study challenges, leaderboards, and achievement systems to stay motivated and make learning exciting.</p>
          </div>
        </div>

        <div className="features-section">
          <div className="container">
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">⚡</div>
                <h3>Real-time Competitions</h3>
                <p>Join live contests and compete against other students in real-time quiz battles and challenges.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">🏆</div>
                <h3>Achievement Badges</h3>
                <p>Unlock special badges and achievements as you progress and master different subjects and skills.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">📊</div>
                <h3>Leaderboard Rankings</h3>
                <p>Climb the global leaderboards and see how you rank against students worldwide.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">👥</div>
                <h3>Team Challenges</h3>
                <p>Form teams with friends and tackle collaborative challenges that require teamwork and strategy.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="container">
            <h2>Your Contest Dashboard</h2>

            {userStats && (
              <div className="user-stats">
                <div className="stat-card">
                  <div className="stat-number">{userStats.totalContests}</div>
                  <div className="stat-label">Total Contests</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">{userStats.wins}</div>
                  <div className="stat-label">Victories</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">{userStats.currentStreak}</div>
                  <div className="stat-label">Current Streak</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">{userStats.totalPoints}</div>
                  <div className="stat-label">Total Points</div>
                </div>
              </div>
            )}

            <div className="contest-grid">
              <div className="active-contests">
                <h3>Active Contests</h3>
                {isLoading ? (
                  <div className="loading">
                    <div className="spinner"></div>
                    <p>Loading contests...</p>
                  </div>
                ) : (
                  <div className="contests-list">
                    {activeContests.map(contest => (
                      <div key={contest._id || contest.id} className="contest-card">
                        <div className="contest-header">
                          <h4>{contest.title}</h4>
                          <span className={`difficulty ${contest.difficulty.toLowerCase()}`}>
                            {contest.difficulty}
                          </span>
                        </div>
                        <p className="contest-description">{contest.description}</p>
                        <div className="contest-info">
                          <span className="participants">👥 {contest.participants?.length || 0} participants</span>
                          <span className="time-left">⏰ {formatTimeLeft(contest.endTime)} left</span>
                          <span className="subject">📚 {contest.subject}</span>
                        </div>
                        <div className="contest-code">
                          <small>Code: <strong>{contest.contestCode}</strong></small>
                        </div>
                        <div className="contest-actions">
                          {contest.participants?.some(p => p.userId === currentUser.id) ? (
                            <button
                              className="start-contest-btn"
                              onClick={() => startContest(contest)}
                            >
                              Start Contest
                            </button>
                          ) : (
                            <button
                              className="join-btn"
                              onClick={() => joinContest(contest)}
                            >
                              Join Contest
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="contest-actions">
                  <button className="create-challenge-btn" onClick={() => setShowCreateModal(true)}>
                    Create Contest
                  </button>
                  <button className="join-by-code-btn" onClick={() => setShowJoinModal(true)}>
                    Join by Code
                  </button>
                </div>
              </div>

              <div className="leaderboard">
                <h3>Global Leaderboard</h3>
                <div className="leaderboard-list">
                  {leaderboard.map(user => (
                    <div
                      key={user.rank}
                      className={`leaderboard-item ${user.userId === currentUser.id ? 'current-user' : ''}`}
                    >
                      <span className="rank">#{user.rank}</span>
                      <span className="badge">{user.badge}</span>
                      <span className="name">{user.username}</span>
                      <span className="score">{user.totalScore} pts</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="achievements-section">
              <h3>Your Achievements</h3>
              <div className="achievements-grid">
                {achievements.map(achievement => (
                  <div
                    key={achievement.id}
                    className={`achievement-card ${achievement.earned ? 'earned' : 'locked'}`}
                  >
                    <div className="achievement-icon">{achievement.icon}</div>
                    <h4>{achievement.title}</h4>
                    <p>{achievement.description}</p>
                    {achievement.earned && <div className="earned-badge">✓</div>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="how-it-works">
          <div className="container">
            <h2>How Study Contests Work</h2>
            <div className="steps">
              <div className="step">
                <div className="step-number">1</div>
                <h3>Join Contests</h3>
                <p>Browse active contests and join competitions that match your interests and skill level.</p>
              </div>

              <div className="step">
                <div className="step-number">2</div>
                <h3>Compete & Learn</h3>
                <p>Answer questions, solve problems, and compete against other students in real-time.</p>
              </div>

              <div className="step">
                <div className="step-number">3</div>
                <h3>Earn Rewards</h3>
                <p>Gain points, unlock achievements, and climb the leaderboards as you improve.</p>
              </div>

              <div className="step">
                <div className="step-number">4</div>
                <h3>Form Teams</h3>
                <p>Create or join teams for collaborative challenges and group competitions.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contest Taking Interface */}
      {takingContest && (
        <div className="contest-taking-overlay">
          <div className="contest-taking-container">
            <div className="contest-header">
              <h2>{takingContest.title}</h2>
              <div className="contest-timer">
                <span className="timer-label">Time Remaining:</span>
                <span className="timer-value">{formatTime(contestTimeLeft)}</span>
              </div>
              <button className="exit-contest-btn" onClick={exitContest}>Exit Contest</button>
            </div>

            {contestQuestions.length > 0 && (
              <div className="contest-content">
                <div className="question-progress">
                  <span>Question {currentQuestionIndex + 1} of {contestQuestions.length}</span>
                </div>

                <div className="current-question">
                  <h3>{contestQuestions[currentQuestionIndex].question}</h3>
                  <div className="question-options">
                    {contestQuestions[currentQuestionIndex].options.map((option, index) => (
                      <button
                        key={index}
                        className={`option-btn ${contestAnswers[contestQuestions[currentQuestionIndex].id] === index ? 'selected' : ''}`}
                        onClick={() => selectAnswer(contestQuestions[currentQuestionIndex].id, index)}
                      >
                        {String.fromCharCode(65 + index)}. {option}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="question-navigation">
                  <button
                    className="nav-btn prev"
                    onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
                    disabled={currentQuestionIndex === 0}
                  >
                    Previous
                  </button>

                  <button
                    className="nav-btn next"
                    onClick={() => setCurrentQuestionIndex(Math.min(contestQuestions.length - 1, currentQuestionIndex + 1))}
                    disabled={currentQuestionIndex === contestQuestions.length - 1}
                  >
                    Next
                  </button>

                  <button
                    className="submit-contest-btn"
                    onClick={submitContest}
                  >
                    Submit Contest
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Contest Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Contest</h2>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>×</button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Contest Title</label>
                <input
                  type="text"
                  value={contestForm.title}
                  onChange={(e) => handleContestFormChange('title', e.target.value)}
                  placeholder="Enter contest title"
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={contestForm.description}
                  onChange={(e) => handleContestFormChange('description', e.target.value)}
                  placeholder="Describe your contest"
                  rows="3"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Subject</label>
                  <input
                    type="text"
                    value={contestForm.subject}
                    onChange={(e) => handleContestFormChange('subject', e.target.value)}
                    placeholder="e.g., Mathematics, Science"
                  />
                </div>

                <div className="form-group">
                  <label>Difficulty</label>
                  <select
                    value={contestForm.difficulty}
                    onChange={(e) => handleContestFormChange('difficulty', e.target.value)}
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Duration (minutes)</label>
                  <input
                    type="number"
                    value={contestForm.duration}
                    onChange={(e) => handleContestFormChange('duration', parseInt(e.target.value))}
                    min="5"
                    max="180"
                  />
                </div>

                <div className="form-group">
                  <label>Start Time</label>
                  <input
                    type="datetime-local"
                    value={contestForm.startTime}
                    onChange={(e) => handleContestFormChange('startTime', e.target.value)}
                  />
                </div>
              </div>

              <div className="questions-section">
                <h3>Questions ({contestForm.questions.length})</h3>

                <div className="question-form">
                  <div className="form-group">
                    <label>Question</label>
                    <input
                      type="text"
                      value={currentQuestion.question}
                      onChange={(e) => handleQuestionChange('question', e.target.value)}
                      placeholder="Enter your question"
                    />
                  </div>

                  <div className="options-grid">
                    {currentQuestion.options.map((option, index) => (
                      <div key={index} className="option-group">
                        <label>Option {index + 1}</label>
                        <input
                          type="text"
                          value={option}
                          onChange={(e) => handleQuestionChange('options', e.target.value, index)}
                          placeholder={`Option ${index + 1}`}
                        />
                        <input
                          type="radio"
                          name="correctAnswer"
                          checked={currentQuestion.correctAnswer === index}
                          onChange={() => handleQuestionChange('correctAnswer', index)}
                        />
                        <label>Correct</label>
                      </div>
                    ))}
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Points</label>
                      <input
                        type="number"
                        value={currentQuestion.points}
                        onChange={(e) => handleQuestionChange('points', parseInt(e.target.value))}
                        min="1"
                        max="50"
                      />
                    </div>

                    <div className="form-group">
                      <label>Time Limit (seconds)</label>
                      <input
                        type="number"
                        value={currentQuestion.timeLimit}
                        onChange={(e) => handleQuestionChange('timeLimit', parseInt(e.target.value))}
                        min="10"
                        max="300"
                      />
                    </div>
                  </div>

                  <button type="button" className="add-question-btn" onClick={addQuestion}>
                    Add Question
                  </button>
                </div>

                <div className="questions-list">
                  {contestForm.questions.map((question, index) => (
                    <div key={index} className="question-item">
                      <div className="question-header">
                        <span>Q{index + 1}: {question.question}</span>
                        <button onClick={() => removeQuestion(index)}>Remove</button>
                      </div>
                      <div className="question-options">
                        {question.options.map((option, optIndex) => (
                          <span key={optIndex} className={optIndex === question.correctAnswer ? 'correct' : ''}>
                            {optIndex + 1}. {option}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="cancel-btn" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
              <button className="create-btn" onClick={createContest}>
                Create Contest
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Join Contest Modal */}
      {showJoinModal && (
        <div className="modal-overlay" onClick={() => setShowJoinModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Join Contest by Code</h2>
              <button className="close-btn" onClick={() => setShowJoinModal(false)}>×</button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Contest Code</label>
                <input
                  type="text"
                  value={joinForm.contestCode}
                  onChange={(e) => setJoinForm({ contestCode: e.target.value.toUpperCase() })}
                  placeholder="Enter contest code (e.g., MATH123)"
                  style={{ textTransform: 'uppercase' }}
                />
              </div>
              <p className="modal-description">
                Enter the contest code provided by the contest creator to join.
              </p>
            </div>

            <div className="modal-footer">
              <button className="cancel-btn" onClick={() => setShowJoinModal(false)}>
                Cancel
              </button>
              <button className="join-btn" onClick={joinContestByCode}>
                Join Contest
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}

export default StudyContestsPage

import React, { useEffect, useState } from 'react'
import { voiceManager, VoiceSettings } from '../../utils/voiceManager'

type Question = {
  id: string
  question: string
  choices: string[]
  answerIndex: number
  explanation: string
  relatedConcept: string
}

const TOPICS = [
  { id: 'friction', label: 'Friction', icon: '🛷' },
  { id: 'gravity', label: 'Gravity', icon: '🍎' },
  { id: 'solar system', label: 'Solar System', icon: '☀️' },
  { id: 'planets', label: 'Planets', icon: '🪐' },
  { id: 'stars', label: 'Stars', icon: '✨' },
  { id: 'black holes', label: 'Black Holes', icon: '🕳️' },
  { id: 'satellites', label: 'Satellites', icon: '🛰️' }
]

const DIFFICULTIES = ['Easy', 'Medium', 'Hard']

export default function SpaceQuiz() {
  const [gameState, setGameState] = useState<'welcome' | 'playing' | 'results'>('welcome')
  const [selectedTopic, setSelectedTopic] = useState('friction')
  const [selectedDifficulty, setSelectedDifficulty] = useState('Medium')
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({})
  const [isAnswered, setIsAnswered] = useState(false)
  const [score, setScore] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Voice Settings & Playback Status
  const [settings, setSettings] = useState<VoiceSettings>(() => voiceManager.getSettings())
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)

  // Listen to voice settings
  useEffect(() => {
    const unsubscribe = voiceManager.registerListener((newSettings) => {
      setSettings(newSettings)
    })
    return () => {
      unsubscribe()
      voiceManager.stop()
    }
  }, [])

  const currentQuestion = questions[currentIndex]

  // Narration text builder for Question + Choices
  const getQuestionText = () => {
    if (!currentQuestion) return ''
    const choicesText = currentQuestion.choices
      .map((choice, i) => `Option ${String.fromCharCode(65 + i)}: ${choice}`)
      .join('. ')
    return `Question: ${currentQuestion.question}. ${choicesText}`
  }

  // Narration text builder for Answer Explanation
  const getExplanationText = () => {
    if (!currentQuestion) return ''
    const selectedIdx = selectedAnswers[currentIndex]
    const isCorrect = selectedIdx === currentQuestion.answerIndex
    const answerLetter = String.fromCharCode(65 + currentQuestion.answerIndex)
    const answerContent = currentQuestion.choices[currentQuestion.answerIndex]
    
    return `The correct answer is ${answerLetter}: ${answerContent}. ${
      isCorrect ? 'Your answer is correct.' : 'Your answer is incorrect.'
    } Explanation: ${currentQuestion.explanation}. Concept Summary: ${currentQuestion.relatedConcept}`
  }

  // Handle speech execution
  const speakText = (text: string) => {
    if (!text) return
    setIsPlaying(true)
    setIsPaused(false)
    voiceManager.speak(
      text,
      () => {
        setIsPlaying(true)
        setIsPaused(false)
      },
      () => {
        setIsPlaying(false)
        setIsPaused(false)
      },
      () => {
        setIsPlaying(false)
        setIsPaused(false)
      }
    )
  }

  // Auto-narrate Question when moving to a new index
  useEffect(() => {
    if (gameState === 'playing' && questions.length > 0 && currentQuestion) {
      if (settings.voiceQuizMode && !settings.muted) {
        speakText(getQuestionText())
      } else {
        voiceManager.stop()
        setIsPlaying(false)
        setIsPaused(false)
      }
    }
  }, [currentIndex, questions, gameState])

  // Auto-narrate Explanation when checked
  useEffect(() => {
    if (gameState === 'playing' && questions.length > 0 && isAnswered && currentQuestion) {
      if (settings.voiceQuizMode && !settings.muted) {
        speakText(getExplanationText())
      }
    }
  }, [isAnswered])

  // Stop speech when leaving playing view
  useEffect(() => {
    if (gameState !== 'playing') {
      voiceManager.stop()
      setIsPlaying(false)
      setIsPaused(false)
    }
  }, [gameState])

  const handlePlayReplay = () => {
    const text = isAnswered ? getExplanationText() : getQuestionText()
    speakText(text)
  }

  const handlePause = () => {
    voiceManager.pause()
    setIsPaused(true)
    setIsPlaying(false)
  }

  const handleResume = () => {
    voiceManager.resume()
    setIsPaused(false)
    setIsPlaying(true)
  }

  const handleStop = () => {
    voiceManager.stop()
    setIsPlaying(false)
    setIsPaused(false)
  }

  const handleToggleMute = () => {
    voiceManager.updateSettings({ muted: !settings.muted })
  }
  
  const startQuiz = async () => {
    setLoading(true)
    setError(null)
    setSelectedAnswers({})
    setIsAnswered(false)
    setCurrentIndex(0)
    setScore(0)

    try {
      const res = await fetch(`/api/quiz/mock?topic=${encodeURIComponent(selectedTopic)}&difficulty=${selectedDifficulty.toLowerCase()}`)
      if (!res.ok) throw new Error('Failed to fetch quiz questions')
      const data = await res.json()
      if (data.quiz && data.quiz.length > 0) {
        setQuestions(data.quiz)
        setGameState('playing')
      } else {
        throw new Error('No questions returned from API')
      }
    } catch (err: any) {
      console.error(err)
      setError('Failed to load quiz questions. Please check if backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectOption = (optionIndex: number) => {
    if (isAnswered) return
    setSelectedAnswers(prev => ({ ...prev, [currentIndex]: optionIndex }))
  }

  const checkAnswer = () => {
    if (selectedAnswers[currentIndex] === undefined) return
    setIsAnswered(true)
    if (selectedAnswers[currentIndex] === questions[currentIndex].answerIndex) {
      setScore(prev => prev + 1)
    }
  }

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1)
      setIsAnswered(false)
    } else {
      setGameState('results')
    }
  }

  const getAchievementBadge = (scoreVal: number, total: number) => {
    const ratio = scoreVal / total
    if (ratio === 1) return { title: 'Stellar Scholar 👑', desc: 'Flawless execution! You possess master-level understanding of this physics domain.' }
    if (ratio >= 0.8) return { title: 'Gravity Guru 🧠', desc: 'Superb job! Almost perfect. You have solid command of the principles.' }
    if (ratio >= 0.6) return { title: 'Orbit Observer 🔭', desc: 'Good effort! You understand the foundations but have room to grow.' }
    return { title: 'Lab Intern 🧪', desc: 'Keep practicing! Review the concepts with the AI Tutor and try again.' }
  }

  const badge = getAchievementBadge(score, questions.length)

  return (
    <div className="quiz-center-layout">
      <div className="quiz-main-card">
        {gameState === 'welcome' && (
          <div className="quiz-welcome-card">
            <h2>Physics Quiz Center</h2>
            <p className="subtitle">Select a topic and difficulty to generate a dynamic physics test.</p>
            
            {error && <div className="error-text mb-4">{error}</div>}

            <div className="section-title">1. Choose Topic</div>
            <div className="topic-grid">
              {TOPICS.map((topic) => (
                <button
                  key={topic.id}
                  className={`topic-card ${selectedTopic === topic.id ? 'active' : ''}`}
                  onClick={() => setSelectedTopic(topic.id)}
                >
                  <span className="topic-icon">{topic.icon}</span>
                  <span className="topic-label">{topic.label}</span>
                </button>
              ))}
            </div>

            <div className="section-title mt-6">2. Choose Difficulty</div>
            <div className="difficulty-tabs">
              {DIFFICULTIES.map((diff) => (
                <button
                  key={diff}
                  className={`diff-tab ${selectedDifficulty === diff ? 'active' : ''}`}
                  onClick={() => setSelectedDifficulty(diff)}
                >
                  {diff}
                </button>
              ))}
            </div>

            <div className="section-title mt-6">3. Voice Assistance</div>
            <div 
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'rgba(255, 255, 255, 0.05)',
                padding: '12px 16px',
                borderRadius: '16px',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                marginBottom: '16px'
              }}
            >
              <div>
                <strong style={{ display: 'block', fontSize: '0.9rem', color: '#e5e7eb' }}>Voice-Assisted Quiz Mode</strong>
                <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Automatically narrate quiz questions, options, and explanations.</span>
              </div>
              <button
                className="lab-btn"
                style={{
                  padding: '6px 16px',
                  fontSize: '0.85rem',
                  background: settings.voiceQuizMode ? '#0284c7' : '#475569',
                  minWidth: '80px',
                  border: 'none',
                  color: 'white',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
                onClick={() => voiceManager.updateSettings({ voiceQuizMode: !settings.voiceQuizMode })}
              >
                {settings.voiceQuizMode ? 'ON' : 'OFF'}
              </button>
            </div>

            <button
              className="quiz-start-btn mt-8"
              onClick={startQuiz}
              disabled={loading}
            >
              {loading ? 'Generating Quiz...' : 'Start Dynamic Quiz 🚀'}
            </button>
          </div>
        )}

        {gameState === 'playing' && questions.length > 0 && (
          <div className="quiz-play-card">
            <div className="quiz-play-header">
              <div className="quiz-title">
                Topic: <span className="text-primary capitalize">{selectedTopic}</span> ({selectedDifficulty})
              </div>
              <div className="quiz-progress">
                Question <strong>{currentIndex + 1}</strong> of {questions.length}
              </div>
            </div>

            <div className="progress-bar-bg">
              <div
                className="progress-bar-fill"
                style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
              ></div>
            </div>

            {/* Voice Assistant Controls Bar */}
            <div 
              className={`quiz-voice-controls ${settings.presentationMode ? 'presentation-large' : ''}`}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1.2rem' }}>🗣️</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Voice Assistant</span>
              </div>

              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button
                  onClick={handlePlayReplay}
                  className="lab-btn"
                  style={{
                    minWidth: '70px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px'
                  }}
                  title={isAnswered ? "Replay Answer Explanation" : "Replay Question and Options"}
                >
                  ▶️ Play
                </button>
                
                {isPlaying && !isPaused ? (
                  <button
                    onClick={handlePause}
                    className="lab-btn"
                    style={{ minWidth: '75px' }}
                  >
                    ⏸️ Pause
                  </button>
                ) : isPaused ? (
                  <button
                    onClick={handleResume}
                    className="lab-btn"
                    style={{ minWidth: '75px' }}
                  >
                    ▶️ Resume
                  </button>
                ) : null}

                <button
                  onClick={handleStop}
                  disabled={!isPlaying && !isPaused}
                  className="lab-btn"
                  style={{ minWidth: '70px' }}
                >
                  ⏹️ Stop
                </button>

                <button
                  onClick={handleToggleMute}
                  className="lab-btn"
                  title={settings.muted ? "Unmute Narration" : "Mute Narration"}
                >
                  {settings.muted ? '🔇' : '🔊'}
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <label 
                  style={{ margin: 0, fontSize: '0.82rem', fontWeight: 'bold', cursor: 'pointer' }}
                  htmlFor="voice-quiz-toggle"
                >
                  Voice Quiz
                </label>
                <button
                  id="voice-quiz-toggle"
                  className="lab-btn"
                  style={{
                    padding: '3px 8px',
                    fontSize: '0.72rem',
                    background: settings.voiceQuizMode ? '#0284c7' : '#475569'
                  }}
                  onClick={() => voiceManager.updateSettings({ voiceQuizMode: !settings.voiceQuizMode })}
                >
                  {settings.voiceQuizMode ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            <div className="quiz-question-container">
              <h3 className="quiz-question-text">
                {questions[currentIndex].question}
              </h3>

              <div className="quiz-options-list">
                {questions[currentIndex].choices.map((choice, idx) => {
                  const isSelected = selectedAnswers[currentIndex] === idx
                  const isCorrectAnswer = questions[currentIndex].answerIndex === idx
                  
                  let optionClass = ''
                  if (isAnswered) {
                    if (isCorrectAnswer) optionClass = 'correct'
                    else if (isSelected) optionClass = 'incorrect'
                    else optionClass = 'disabled'
                  } else if (isSelected) {
                    optionClass = 'selected'
                  }

                  return (
                    <button
                      key={idx}
                      className={`quiz-option-btn ${optionClass}`}
                      onClick={() => handleSelectOption(idx)}
                      disabled={isAnswered}
                    >
                      <span className="option-letter">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="option-text">{choice}</span>
                      {isAnswered && isCorrectAnswer && <span className="option-status-icon">✓</span>}
                      {isAnswered && isSelected && !isCorrectAnswer && <span className="option-status-icon">✗</span>}
                    </button>
                  )
                })}
              </div>

              {!isAnswered ? (
                <button
                  className="quiz-check-btn mt-6"
                  onClick={checkAnswer}
                  disabled={selectedAnswers[currentIndex] === undefined}
                >
                  Check Answer 🔎
                </button>
              ) : (
                <div className="explanation-reveal-card mt-6">
                  <div className="explanation-header">
                    <span className="concept-badge">
                      Concept Summary: {questions[currentIndex].relatedConcept}
                    </span>
                    <span className={`result-indicator ${selectedAnswers[currentIndex] === questions[currentIndex].answerIndex ? 'success' : 'failure'}`}>
                      {selectedAnswers[currentIndex] === questions[currentIndex].answerIndex ? 'Correct! 🎉' : 'Incorrect ✗'}
                    </span>
                  </div>
                  <p className="correct-answer-display" style={{ fontSize: '0.92rem', color: '#10b981', margin: '4px 0 10px 0' }}>
                    <strong>Correct Answer:</strong> {questions[currentIndex].choices[questions[currentIndex].answerIndex]}
                  </p>
                  <p className="explanation-body">
                    <strong>Explanation:</strong> {questions[currentIndex].explanation}
                  </p>
                  <div className="explanation-actions" style={{ justifyContent: 'flex-end' }}>
                    <button className="quiz-next-btn" onClick={handleNext} style={{ width: 'auto', minWidth: '160px' }}>
                      {currentIndex === questions.length - 1 ? 'See Results 🏆' : 'Next Question ➜'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {gameState === 'results' && (
          <div className="quiz-results-card text-center">
            <h2>Quiz Completed!</h2>
            <p className="subtitle">Here is your dynamic physics analysis.</p>

            <div className="results-ring-container my-6">
              <div className="results-circle">
                <span className="results-score">{score}</span>
                <span className="results-slash">/</span>
                <span className="results-total">{questions.length}</span>
              </div>
              <p className="results-percentage">
                {Math.round((score / questions.length) * 100)}% Accuracy
              </p>
            </div>

            <div className="achievement-box">
              <div className="achievement-title">{badge.title}</div>
              <div className="achievement-desc">{badge.desc}</div>
            </div>

            <div className="results-actions mt-8">
              <button className="results-btn-primary" onClick={startQuiz}>
                Try Again 🔄
              </button>
              <button className="results-btn-secondary" onClick={() => setGameState('welcome')}>
                Choose Another Topic 📋
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

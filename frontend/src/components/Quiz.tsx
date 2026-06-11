import React, { useEffect, useState } from 'react'

type QuizQuestion = {
  id: string
  question: string
  choices: string[]
  answerIndex: number
}

export default function Quiz({ topic }: { topic: string }) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadQuiz = async () => {
      setLoading(true)
      setError(null)
      setSubmitted(false)
      setSelectedAnswers({})

      try {
        const response = await fetch(`/api/quiz/mock?topic=${encodeURIComponent(topic)}`)
        if (!response.ok) {
          const errorText = await response.text()
          throw new Error(errorText || 'Unable to load quiz questions.')
        }

        const data = await response.json()
        setQuestions(data.quiz || [])
      } catch (err) {
        console.error('Quiz load failed:', err)
        setError('Unable to load quiz questions. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    loadQuiz()
  }, [topic])

  const handleChoice = (questionId: string, choiceIndex: number) => {
    if (submitted) return
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: choiceIndex }))
  }

  const handleSubmit = () => {
    setSubmitted(true)
  }

  return (
    <aside className="quiz-panel">
      <div className="quiz-header">
        <h3>{topic.charAt(0).toUpperCase() + topic.slice(1)} Quiz</h3>
        <p>Answer the multiple-choice questions and reveal the correct answers after submission.</p>
      </div>

      {loading && <p className="loading">Loading quiz...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && (
        <div className="quiz-questions">
          {questions.map((question, index) => {
            const selected = selectedAnswers[question.id]
            return (
              <div key={question.id} className="quiz-question">
                <div className="question-text">
                  <strong>{index + 1}.</strong> {question.question}
                </div>
                <div className="choice-list">
                  {question.choices.map((choice, choiceIndex) => {
                    const isSelected = selected === choiceIndex
                    const isCorrect = submitted && question.answerIndex === choiceIndex
                    return (
                      <label
                        key={choiceIndex}
                        className={`choice-option ${isSelected ? 'selected' : ''} ${submitted ? (isCorrect ? 'correct' : '') : ''}`}
                      >
                        <input
                          type="radio"
                          name={question.id}
                          value={choiceIndex}
                          checked={isSelected}
                          onChange={() => handleChoice(question.id, choiceIndex)}
                          disabled={submitted}
                        />
                        <span>{choice}</span>
                      </label>
                    )
                  })}
                </div>
                {submitted && (
                  <div className="answer-note">
                    Correct answer: <strong>{question.choices[question.answerIndex]}</strong>
                    {selected === undefined ? ' — No answer selected.' : selected === question.answerIndex ? ' ✓' : ' ✗'}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {!loading && !error && questions.length > 0 && (
        <button className="submit-quiz-btn" onClick={handleSubmit} disabled={submitted}>
          {submitted ? 'Answers Revealed' : 'Submit Answers'}
        </button>
      )}
    </aside>
  )
}

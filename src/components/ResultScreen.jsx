import React, { useState } from 'react';
import { useQuiz } from '../context/QuizContext';

export default function ResultScreen() {
  const { state, dispatch } = useQuiz();
  const [selectedQuestionId, setSelectedQuestionId] = useState(state.questions.length > 0 ? state.questions[0].id : null);

  const calculateStats = () => {
    let correct = 0;
    let answered = 0;
    state.questions.forEach(q => {
      if (state.answers[q.id] !== undefined) {
        answered++;
        if (state.answers[q.id] === q.correctAnswer) {
          correct++;
        }
      }
    });
    return { correct, answered };
  };

  const { correct, answered } = calculateStats();
  const total = state.questions.length;
  const percentage = answered > 0 ? Math.round((correct / answered) * 100) : 0;

  const selectedQuestion = selectedQuestionId ? state.questions.find(q => q.id === selectedQuestionId) : null;

  return (
    <div className="card" style={{ maxWidth: '800px', margin: '2rem auto', textAlign: 'center' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Exam Results</h2>

      <div style={{
        fontSize: '4rem',
        fontWeight: '800',
        color: percentage >= 70 ? 'var(--success)' : 'var(--error)',
        marginBottom: '0.5rem'
      }}>
        {percentage}%
      </div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        You answered {correct} correctly out of {answered} attempted questions.
        <br />
        (Total Questions: {total})
      </p>

      {selectedQuestion && (
        <div style={{
          padding: '1.5rem',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          backgroundColor: 'var(--background)',
          animation: 'fadeIn 0.3s',
          marginBottom: '2rem',
          textAlign: 'left'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontWeight: '600', color: 'var(--primary)' }}>
                Question ID: #{selectedQuestion.id}
              </span>
              <button
                onClick={() => dispatch({ type: 'TOGGLE_FLAG', payload: { questionId: selectedQuestion.id } })}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: state.flags[selectedQuestion.id] ? 'var(--error)' : 'var(--text-secondary)',
                  fontSize: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
                title="Toggle Flag"
              >
                {state.flags[selectedQuestion.id] ? '🚩' : '🏳️'}
              </button>
            </div>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Time Used: {state.timeTaken[selectedQuestion.id] || 0}s
            </span>
          </div>

          <p style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>{selectedQuestion.text}</p>

          <div style={{ display: 'grid', gap: '0.5rem', marginBottom: '1rem' }}>
            {selectedQuestion.options.map((opt, idx) => {
              const isCorrect = selectedQuestion.correctAnswer.includes(opt.charAt(0));
              const isSelected = state.answers[selectedQuestion.id] && state.answers[selectedQuestion.id].includes(opt.charAt(0));

              let style = {
                padding: '0.5rem',
                borderRadius: '0.5rem',
                border: '1px solid transparent'
              };

              if (isCorrect) {
                style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
                style.borderColor = 'var(--success)';
                style.color = 'var(--text-main)';
              } else if (isSelected) {
                style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
                style.borderColor = 'var(--error)';
                style.color = 'var(--text-main)';
              } else {
                style.color = 'var(--text-secondary)';
              }

              return (
                <div key={idx} style={style}>
                  {opt} {isSelected && !isCorrect && "(Your Answer)"} {isCorrect && "(Correct)"}
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: '1rem' }}>
            <button
              className="btn"
              style={{
                backgroundColor: '#4285F4',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.5rem 1rem',
                fontSize: '0.9rem'
              }}
              onClick={() => {
                const query = encodeURIComponent(selectedQuestion.text);
                window.open(`https://www.google.com/search?q=${query}`, '_blank');
              }}
            >
              <span>🔍</span> Search Question on Google
            </button>
          </div>
        </div>
      )
      }

      <div style={{ textAlign: 'left', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Question Review</h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
          Click on a block to view details above.
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(50px, 1fr))',
          gap: '0.5rem',
          marginBottom: '2rem'
        }}>
          {state.questions.map((q, index) => {
            const userAnswer = state.answers[q.id];
            const isCorrect = userAnswer === q.correctAnswer;
            const isAnswered = userAnswer !== undefined;
            const isSelected = selectedQuestionId === q.id;

            let bgColor = 'var(--border)'; // Default gray for unanswered
            let color = 'var(--text-secondary)';

            if (isAnswered) {
              if (isCorrect) {
                bgColor = 'var(--success)';
                color = 'white';
              } else {
                bgColor = 'var(--error)';
                color = 'white';
              }
            }
            const timeUsed = state.timeTaken[q.id] || 0;

            const isFlagged = state.flags && state.flags[q.id];

            // Hide time for unattempted questions
            const showTime = isAnswered;

            return (
              <div
                key={q.id}
                onClick={() => setSelectedQuestionId(q.id)}
                style={{
                  height: '60px', // Increased height for time
                  display: 'flex',
                  flexDirection: 'column', // Stack number and time
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: bgColor,
                  color: color,
                  borderRadius: 'var(--radius)',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'transform 0.1s',
                  fontSize: '0.9rem',
                  border: isSelected ? '3px solid var(--primary)' : 'none',
                  transform: isSelected ? 'scale(1.1)' : 'scale(1)',
                  position: 'relative' // For flag positioning
                }}
                title={`Question ${index + 1} (ID: ${q.id})`}
              >
                {isFlagged && (
                  <span style={{
                    position: 'absolute',
                    top: '-5px',
                    right: '-5px',
                    fontSize: '0.8rem',
                    zIndex: 1
                  }}>
                    🚩
                  </span>
                )}
                <span>{index + 1}</span>
                {showTime && (
                  <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>{timeUsed}s</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <button
        className="btn btn-primary"
        onClick={() => dispatch({ type: 'RESET' })}
      >
        Back to Home
      </button>
    </div >
  );
}

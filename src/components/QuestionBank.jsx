import React, { useState, useEffect } from 'react';
import { useQuiz } from '../context/QuizContext';

export default function QuestionBank() {
    const { state, dispatch } = useQuiz();
    const [filter, setFilter] = useState('');

    useEffect(() => {
        if (state.highlightedQuestionId) {
            const element = document.getElementById(`question-${state.highlightedQuestionId}`);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                // Add a temporary highlight class or style if needed
                element.style.borderColor = 'var(--primary)';
                setTimeout(() => {
                    element.style.borderColor = 'var(--border)'; // Reset after a delay
                }, 2000);
            }
        }
    }, [state.highlightedQuestionId]);

    const filteredQuestions = state.questions.filter(q =>
        q.text.toLowerCase().includes(filter.toLowerCase()) ||
        q.id.toString().includes(filter)
    );

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '2rem'
            }}>
                <button
                    className="btn btn-outline"
                    onClick={() => dispatch({ type: 'RESET' })}
                >
                    Back to Home
                </button>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Question Bank</h2>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
                <input
                    type="text"
                    placeholder="Search questions..."
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius)',
                        border: '1px solid var(--border)',
                        fontSize: '1rem'
                    }}
                />
            </div>

            {/* Statistics Grid */}
            <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Question Statistics</h3>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))',
                    gap: '0.5rem',
                    maxHeight: '300px',
                    overflowY: 'auto',
                    padding: '0.5rem',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)',
                    backgroundColor: 'var(--surface)'
                }}>
                    {state.questions.map((q, index) => {
                        const stat = state.stats[q.id] || { attempts: 0, correct: 0 };
                        const attempts = stat.attempts;
                        const accuracy = attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : 0;

                        let bgColor = 'var(--border)';
                        let color = 'var(--text-secondary)';

                        if (attempts > 0) {
                            if (accuracy >= 70) {
                                bgColor = 'var(--success)';
                                color = 'white';
                            } else {
                                bgColor = 'var(--error)';
                                color = 'white';
                            }
                        }

                        return (
                            <div
                                key={q.id}
                                onClick={() => {
                                    const element = document.getElementById(`question-${q.id}`);
                                    if (element) {
                                        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                        element.style.borderColor = 'var(--primary)';
                                        setTimeout(() => element.style.borderColor = 'var(--border)', 2000);
                                    }
                                }}
                                style={{
                                    height: '60px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    backgroundColor: bgColor,
                                    color: color,
                                    borderRadius: 'var(--radius)',
                                    cursor: 'pointer',
                                    fontSize: '0.8rem',
                                    fontWeight: '600'
                                }}
                                title={`Question ${q.id}\nAttempts: ${attempts}\nAccuracy: ${accuracy}%`}
                            >
                                <span>#{q.id}</span>
                                {attempts > 0 && (
                                    <span style={{ fontSize: '0.7rem', opacity: 0.9 }}>{accuracy}%</span>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            <div style={{ display: 'grid', gap: '1rem' }}>
                {filteredQuestions.map(q => {
                    const stat = state.stats[q.id] || { attempts: 0, correct: 0 };
                    const accuracy = stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : 0;

                    return (
                        <div
                            key={q.id}
                            id={`question-${q.id}`}
                            className="card"
                            style={{
                                padding: '1.5rem',
                                transition: 'border-color 0.5s'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <span style={{ fontWeight: '600', color: 'var(--primary)' }}>Question {q.id}</span>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            dispatch({ type: 'TOGGLE_FLAG', payload: { questionId: q.id } });
                                        }}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            cursor: 'pointer',
                                            opacity: state.flags[q.id] ? 1 : 0.3, // Dim if not flagged
                                            fontSize: '1rem'
                                        }}
                                        title={state.flags[q.id] ? "Unflag" : "Flag"}
                                    >
                                        {state.flags[q.id] ? '🚩' : '🏳️'}
                                    </button>
                                </div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                    Attempts: {stat.attempts} | Correct: {stat.correct} ({accuracy}%)
                                </div>
                            </div>

                            <p style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>{q.text}</p>

                            <div style={{ display: 'grid', gap: '0.5rem', marginBottom: '1rem' }}>
                                {q.options.map((opt, idx) => {
                                    const isCorrect = opt.startsWith(q.correctAnswer);
                                    return (
                                        <div key={idx} style={{
                                            padding: '0.5rem',
                                            borderRadius: '0.5rem',
                                            backgroundColor: isCorrect ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                                            border: isCorrect ? '1px solid var(--success)' : '1px solid transparent',
                                            color: isCorrect ? 'var(--text-main)' : 'var(--text-secondary)'
                                        }}>
                                            {opt}
                                        </div>
                                    );
                                })}
                            </div>

                            <div style={{
                                padding: '1rem',
                                backgroundColor: 'var(--background)',
                                borderRadius: 'var(--radius)',
                                fontSize: '0.9rem'
                            }}>
                                <strong>Explanation:</strong> {q.explanation}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

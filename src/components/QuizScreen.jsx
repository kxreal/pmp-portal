import React from 'react';
import { useQuiz } from '../context/QuizContext';
import QuestionCard from './QuestionCard';
import Timer from './Timer';

export default function QuizScreen() {
    const { state, dispatch } = useQuiz();
    const currentQuestion = state.questions[state.currentQuestionIndex];

    if (!currentQuestion) return <div>Loading...</div>;

    if (state.isPaused) {
        return (
            <div style={{
                maxWidth: '800px',
                margin: '0 auto',
                textAlign: 'center',
                padding: '4rem 2rem',
                backgroundColor: 'var(--surface)',
                borderRadius: 'var(--radius)',
                border: '1px solid var(--border)'
            }}>
                <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Exam Paused</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                    Your timer is paused. Click Resume to continue.
                </p>
                <button
                    className="btn btn-primary"
                    style={{ fontSize: '1.2rem', padding: '1rem 3rem' }}
                    onClick={() => dispatch({ type: 'TOGGLE_PAUSE' })}
                >
                    Resume Exam
                </button>
            </div>
        );
    }

    const answeredCount = Object.keys(state.answers).length;
    const progressPercentage = Math.round((answeredCount / state.questions.length) * 100);

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', position: 'relative' }}>
            {/* Sticky Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.5rem',
                position: 'sticky',
                top: 0,
                backgroundColor: 'var(--background)',
                zIndex: 100,
                padding: '1rem 0',
                borderBottom: '1px solid var(--border)'
            }}>
                <button
                    className="btn btn-outline"
                    onClick={() => dispatch({ type: 'RESET' })}
                >
                    Exit
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {state.mode === 'EXAM' && (
                        <>
                            <button
                                className="btn btn-outline"
                                style={{
                                    fontSize: '0.9rem',
                                    padding: '0.5rem 1rem',
                                    backgroundColor: state.isHighlighterActive ? 'var(--primary)' : 'transparent',
                                    color: state.isHighlighterActive ? 'white' : 'var(--text-main)',
                                    borderColor: state.isHighlighterActive ? 'var(--primary)' : 'var(--border)'
                                }}
                                onClick={() => dispatch({ type: 'TOGGLE_HIGHLIGHTER' })}
                                title="Toggle Highlighter Mode"
                            >
                                {state.isHighlighterActive ? '🖊️ On' : '🖊️ Off'}
                            </button>
                            <button
                                className="btn btn-outline"
                                style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
                                onClick={() => dispatch({ type: 'TOGGLE_PAUSE' })}
                            >
                                Pause
                            </button>
                            <button
                                className="btn btn-outline"
                                style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
                                onClick={() => dispatch({ type: 'FINISH_EXAM' })}
                            >
                                Finish Exam
                            </button>
                        </>
                    )}
                    <Timer />
                </div>
            </div>

            {/* Side Progress Bar (Desktop only usually, but let's try to make it unobtrusive) */}
            <div style={{
                position: 'fixed',
                right: '1rem',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '10px',
                height: '200px',
                backgroundColor: 'var(--border)',
                borderRadius: '10px',
                overflow: 'hidden',
                zIndex: 90,
                display: 'flex',
                flexDirection: 'column-reverse' // Fill from bottom
            }} title={`Progress: ${answeredCount}/${state.questions.length}`}>
                <div style={{
                    width: '100%',
                    height: `${progressPercentage}%`,
                    backgroundColor: 'var(--primary)',
                    transition: 'height 0.3s'
                }} />
            </div>

            <QuestionCard key={currentQuestion.id} question={currentQuestion} />

            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: '2rem'
            }}>
                <button
                    className="btn btn-outline"
                    onClick={() => dispatch({ type: 'PREV_QUESTION' })}
                    disabled={state.currentQuestionIndex === 0}
                    style={{ opacity: state.currentQuestionIndex === 0 ? 0.5 : 1 }}
                >
                    Previous
                </button>

                {state.currentQuestionIndex === state.questions.length - 1 ? (
                    <button
                        className="btn btn-primary"
                        onClick={() => dispatch({ type: 'FINISH_EXAM' })}
                    >
                        Finish Exam
                    </button>
                ) : (
                    <button
                        className="btn btn-primary"
                        onClick={() => dispatch({ type: 'NEXT_QUESTION' })}
                    >
                        Next Question
                    </button>
                )}
            </div>
        </div>
    );
}

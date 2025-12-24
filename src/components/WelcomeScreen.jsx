import React from 'react';
import { useQuiz } from '../context/QuizContext';

export default function WelcomeScreen() {
    const { dispatch } = useQuiz();

    return (
        <div className="card" style={{ textAlign: 'center', maxWidth: '600px', margin: '2rem auto' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Welcome to PMP Prep</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                Select a mode to begin your study session.
            </p>

            <div style={{ display: 'grid', gap: '1.5rem' }}>
                <div
                    style={{
                        border: '1px solid var(--border)',
                        padding: '1.5rem',
                        borderRadius: 'var(--radius)',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                    onClick={() => dispatch({ type: 'START_PRACTICE' })}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                    <h3 style={{ marginBottom: '0.5rem', color: 'var(--primary)' }}>Practice Mode</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        Study questions one by one with immediate feedback and no time limit.
                    </p>
                </div>

                <div
                    style={{
                        border: '1px solid var(--border)',
                        padding: '1.5rem',
                        borderRadius: 'var(--radius)',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                    onClick={() => dispatch({ type: 'START_EXAM' })}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                    <h3 style={{ marginBottom: '0.5rem', color: 'var(--primary)' }}>Exam Mode</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        Simulate the real exam. All questions included. Stop anytime to see your score.
                    </p>
                </div>

                <div
                    style={{
                        border: '1px solid var(--border)',
                        padding: '1.5rem',
                        borderRadius: 'var(--radius)',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                    onClick={() => dispatch({ type: 'START_BANK' })}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                    <h3 style={{ marginBottom: '0.5rem', color: 'var(--primary)' }}>Question Bank</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        Browse all questions with answers and view your performance statistics.
                    </p>
                </div>

                <div
                    style={{
                        border: '1px solid var(--border)',
                        padding: '1.5rem',
                        borderRadius: 'var(--radius)',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                    onClick={() => dispatch({ type: 'VIEW_HISTORY' })}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                    <h3 style={{ marginBottom: '0.5rem', color: 'var(--primary)' }}>Exam History</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        View your past exam results and scores.
                    </p>
                </div>
            </div>
        </div>
    );
}

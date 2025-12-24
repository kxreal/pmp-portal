import React, { useState, useEffect } from 'react';
import { useQuiz } from '../context/QuizContext';

export default function HistoryScreen() {
    const { dispatch } = useQuiz();
    const [history, setHistory] = useState([]);

    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem('pmp_exam_history') || '[]');
            setHistory(saved);
        } catch (e) {
            console.error("Failed to load history", e);
        }
    }, []);

    const formatDate = (isoString) => {
        return new Date(isoString).toLocaleString();
    };

    const clearHistory = () => {
        if (confirm('Are you sure you want to clear your exam history?')) {
            localStorage.removeItem('pmp_exam_history');
            setHistory([]);
        }
    };

    return (
        <div className="card" style={{ maxWidth: '800px', margin: '2rem auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '2rem', margin: 0 }}>Exam History</h2>
                <button
                    onClick={clearHistory}
                    style={{
                        padding: '0.5rem 1rem',
                        fontSize: '0.8rem',
                        color: 'var(--error)',
                        border: '1px solid var(--error)',
                        borderRadius: 'var(--radius)',
                        background: 'transparent',
                        cursor: 'pointer'
                    }}
                >
                    Clear History
                </button>
            </div>

            {history.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
                    No exam history found. Complete an exam to see results here.
                </p>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {history.map((exam) => {
                        const percentage = exam.answered > 0 ? Math.round((exam.score / exam.answered) * 100) : 0;
                        const isPass = percentage >= 70; // Assuming 70% is pass

                        return (
                            <div key={exam.id} style={{
                                padding: '1rem',
                                border: '1px solid var(--border)',
                                borderRadius: 'var(--radius)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                backgroundColor: 'var(--card-bg)'
                            }}>
                                <div>
                                    <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
                                        {formatDate(exam.date)}
                                    </div>
                                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                        {exam.answered} questions answered
                                    </div>
                                </div>

                                <div style={{ textAlign: 'right' }}>
                                    <div style={{
                                        fontSize: '1.5rem',
                                        fontWeight: '700',
                                        color: isPass ? 'var(--success)' : 'var(--error)'
                                    }}>
                                        {percentage}%
                                    </div>
                                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                        {exam.score} / {exam.answered} Correct
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <button
                className="btn btn-primary"
                style={{ marginTop: '2rem', width: '100%' }}
                onClick={() => dispatch({ type: 'RESET' })}
            >
                Back to Home
            </button>
        </div>
    );
}

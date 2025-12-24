import React, { useEffect } from 'react';
import { useQuiz } from '../context/QuizContext';

export default function Timer() {
    const { state, dispatch } = useQuiz();

    useEffect(() => {
        const timer = setInterval(() => {
            dispatch({ type: 'UPDATE_TIMER' });
        }, 1000);

        return () => clearInterval(timer);
    }, [dispatch]);

    // In Exam mode, show remaining time for current question.
    if (state.mode !== 'EXAM') return null;

    const timeValue = state.currentQuestionTimer !== undefined ? state.currentQuestionTimer : 75;
    const isOverrun = timeValue < 0;
    const displayTime = isOverrun ? `+${Math.abs(timeValue)}` : timeValue;

    // Calculate percentage for the visual clock
    // Base is 75 seconds.
    // If not overrun, percentage is (timeValue / 75) * 100
    // If overrun, we can keep it full or make it pulse/change color. Let's keep it full red.
    const percentage = isOverrun ? 100 : (timeValue / 75) * 100;

    const color = isOverrun ? 'var(--error)' : (timeValue < 10 ? 'var(--error)' : 'var(--primary)');

    return (
        <div style={{
            position: 'relative',
            width: '60px',
            height: '60px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            background: `conic-gradient(${color} ${percentage}%, var(--border) ${percentage}%)`,
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
            {/* Inner circle to create the ring effect */}
            <div style={{
                position: 'absolute',
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                backgroundColor: 'var(--card-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}>
                <span style={{
                    fontSize: '1.1rem',
                    fontWeight: '700',
                    fontVariantNumeric: 'tabular-nums',
                    color: color
                }}>
                    {displayTime}s
                </span>
            </div>
        </div>
    );
}

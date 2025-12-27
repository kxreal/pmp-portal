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

    // In Exam mode, show total remaining time.
    // In Practice mode, show current question timer (per question).

    if (state.mode === 'EXAM') {
        const totalSeconds = state.totalExamTimer !== undefined ? state.totalExamTimer : 240 * 60;
        const isOverrun = totalSeconds < 0;
        const absSeconds = Math.abs(totalSeconds);

        const hours = Math.floor(absSeconds / 3600);
        const minutes = Math.floor((absSeconds % 3600) / 60);
        const seconds = absSeconds % 60;

        const formattedTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        return (
            <div style={{
                padding: '0.5rem 1rem',
                backgroundColor: isOverrun ? 'var(--error)' : 'var(--primary)',
                color: 'white',
                borderRadius: 'var(--radius)',
                fontWeight: '700',
                fontSize: '1.2rem',
                fontVariantNumeric: 'tabular-nums',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                <span>⏱</span>
                <span>{isOverrun ? '-' : ''}{formattedTime}</span>
            </div>
        );
    }

    // Practice Mode (per question timer)
    if (state.mode !== 'PRACTICE') return null;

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

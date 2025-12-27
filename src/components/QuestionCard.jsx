import React from 'react';
import { useQuiz } from '../context/QuizContext';

import HighlightableText from './HighlightableText';

export default function QuestionCard({ question }) {
    const { state, dispatch } = useQuiz();
    const selectedAnswer = state.answers[question.id];
    const isPractice = state.mode === 'PRACTICE';
    const showResult = isPractice && selectedAnswer; // Show result immediately in practice mode
    const isMultiSelect = question.correctAnswer && question.correctAnswer.length > 1;
    const isFlagged = state.flags && state.flags[question.id];

    const handleOptionClick = (option) => {
        if (selectedAnswer && isPractice && !isMultiSelect) return; // Prevent changing answer in practice mode after selection (single select)
        // For multi-select in practice mode, we might want to allow changing until they "submit" or just let them toggle?
        // Let's assume for now they can toggle until they are happy? 
        // But wait, if showResult is true, we show the answer.
        // If isPractice and showResult is true, we shouldn't allow changing.
        if (isPractice && showResult) return;

        const optionLetter = option.charAt(0);
        let newAnswer;

        if (isMultiSelect) {
            // Toggle selection
            const currentSelected = selectedAnswer ? selectedAnswer.split('') : [];
            if (currentSelected.includes(optionLetter)) {
                newAnswer = currentSelected.filter(a => a !== optionLetter).join('');
            } else {
                newAnswer = [...currentSelected, optionLetter].sort().join('');
            }
            // If empty string, maybe set to undefined? Or keep empty string.
            if (newAnswer === '') newAnswer = undefined;
        } else {
            newAnswer = optionLetter;
        }

        dispatch({
            type: 'ANSWER_QUESTION',
            payload: { questionId: question.id, answer: newAnswer }
        });
    };

    const getOptionStyle = (option) => {
        const optionLetter = option.charAt(0);
        const isSelected = selectedAnswer ? selectedAnswer.includes(optionLetter) : false;
        const isCorrect = question.correctAnswer && question.correctAnswer.includes(optionLetter);

        let style = {
            padding: '1rem',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            marginBottom: '0.75rem',
            cursor: 'pointer',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center'
        };

        if (showResult) {
            if (isCorrect) {
                style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
                style.borderColor = 'var(--success)';
            } else if (isSelected) {
                // Selected but wrong (only if not correct)
                // Wait, if it's correct it's already green.
                // If it's selected and NOT correct, it should be red.
                style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
                style.borderColor = 'var(--error)';
            }
        } else if (isSelected) {
            style.backgroundColor = 'rgba(37, 99, 235, 0.1)';
            style.borderColor = 'var(--primary)';
        }

        return style;
    };

    return (
        <div className="card">
            <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <span style={{
                        display: 'inline-block',
                        padding: '0.25rem 0.75rem',
                        backgroundColor: 'var(--background)',
                        borderRadius: '1rem',
                        fontSize: '0.875rem',
                        color: 'var(--text-secondary)',
                    }}>
                        Question {state.currentQuestionIndex + 1} of {state.questions.length}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <button
                            onClick={() => dispatch({ type: 'TOGGLE_FLAG', payload: { questionId: question.id } })}
                            style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                color: isFlagged ? 'var(--error)' : 'var(--text-secondary)',
                                fontSize: '0.9rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.25rem',
                                padding: '0.25rem 0.5rem',
                                borderRadius: '0.5rem',
                                backgroundColor: isFlagged ? 'rgba(239, 68, 68, 0.1)' : 'rgba(0,0,0,0.05)', // Explicit light gray BG for unflagged
                                border: '1px solid transparent'
                            }}
                            title="Flag for review"
                        >
                            {isFlagged ? '🚩 Flagged' : '🏳️ Flag'}
                        </button>
                        <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: '500' }}>
                            ID: #{question.id}
                        </span>
                    </div>
                </div>
                <h3 className="question-text">
                    <HighlightableText
                        text={question.text}
                        contextId={`q-${question.id}-text`}
                    />
                </h3>
            </div>

            {showResult && (
                <div className="explanation" style={{ marginTop: '1.5rem', padding: '1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius)' }}>
                    <h4 style={{ marginBottom: '0.5rem' }}>Reference Search</h4>
                    <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                        The provided references may be inaccurate. You can search for the question online to find community discussions and PMBOK references.
                    </p>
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
                            const query = encodeURIComponent(question.text);
                            window.open(`https://www.google.com/search?q=${query}`, '_blank');
                        }}
                    >
                        <span>🔍</span> Search Question on Google
                    </button>
                </div>
            )}
            <div className="options">
                {question.options.map((option, index) => (
                    <div
                        key={index}
                        style={getOptionStyle(option)}
                        onClick={() => handleOptionClick(option)}
                    >
                        <span style={{ fontWeight: '600', marginRight: '1rem', minWidth: '1.5rem' }}>
                            {option.charAt(0)}
                        </span>
                        <HighlightableText
                            text={option.substring(3)}
                            contextId={`q-${question.id}-opt-${index}`}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}

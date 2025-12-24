import React, { createContext, useContext, useReducer, useEffect } from 'react';
import questionsData from '../data/questions.json';

const QuizContext = createContext();

// Load stats from localStorage
const loadStats = () => {
    try {
        const saved = localStorage.getItem('pmp_quiz_stats');
        return saved ? JSON.parse(saved) : {};
    } catch (e) {
        console.error("Failed to load stats", e);
        return {};
    }
};

// Load active session from localStorage
const loadSession = () => {
    try {
        const saved = localStorage.getItem('pmp_active_session');
        if (saved) {
            const session = JSON.parse(saved);
            // Reconstruct questions from IDs to save storage space
            if (session.questionIds) {
                const questionsMap = new Map(questionsData.map(q => [q.id, q]));
                session.questions = session.questionIds.map(id => questionsMap.get(id)).filter(Boolean);
                delete session.questionIds;
            }
            // Merge with default state to ensure all fields exist
            return { ...initialState, ...session, stats: loadStats() };
        }
    } catch (e) {
        console.error("Failed to load active session", e);
    }
    return null;
};

const initialState = {
    mode: 'WELCOME', // WELCOME, PRACTICE, EXAM, RESULT, BANK, HISTORY
    questions: [],
    currentQuestionIndex: 0,
    answers: {}, // { questionId: selectedOption }
    timeTaken: {}, // { questionId: seconds }
    totalTime: 0,
    isExamFinished: false,
    stats: loadStats(), // { questionId: { attempts: 0, correct: 0 } }
    currentQuestionTimer: 75,
    isPaused: false
};

// Initialize state with loaded session if available
const initializedState = loadSession() || initialState;

function quizReducer(state, action) {
    switch (action.type) {
        case 'START_PRACTICE':
            // Shuffle all questions for practice
            const practiceQuestions = [...questionsData].sort(() => 0.5 - Math.random());
            return {
                ...initialState,
                stats: state.stats, // Preserve stats
                mode: 'PRACTICE',
                questions: practiceQuestions,
            };
        case 'START_EXAM':
            // Shuffle all questions
            const shuffled = [...questionsData].sort(() => 0.5 - Math.random()).slice(0, 50);
            return {
                ...initialState,
                stats: state.stats, // Preserve stats
                mode: 'EXAM',
                questions: shuffled,
                currentQuestionTimer: 75, // 75 seconds per question
            };
        case 'START_BANK':
            return {
                ...initialState,
                stats: state.stats, // Preserve stats
                mode: 'BANK',
                questions: questionsData, // Show all in default order
                highlightedQuestionId: null,
            };
        case 'VIEW_QUESTION_IN_BANK':
            return {
                ...state,
                mode: 'BANK',
                questions: questionsData, // Ensure we have the full list
                highlightedQuestionId: action.payload.questionId
            };
        case 'VIEW_HISTORY':
            return {
                ...state,
                mode: 'HISTORY'
            };
        case 'ANSWER_QUESTION':
            const { questionId, answer } = action.payload;
            const question = state.questions.find(q => q.id === questionId);
            const correct = question && question.correctAnswer === answer;

            const newStats = { ...state.stats };
            if (!newStats[questionId]) {
                newStats[questionId] = { attempts: 0, correct: 0 };
            }

            if (state.answers[questionId] === undefined) {
                newStats[questionId].attempts += 1;
                if (correct) {
                    newStats[questionId].correct += 1;
                }
                localStorage.setItem('pmp_quiz_stats', JSON.stringify(newStats));
            }

            return {
                ...state,
                answers: {
                    ...state.answers,
                    [questionId]: answer
                },
                stats: newStats
            };
        case 'NEXT_QUESTION':
            return {
                ...state,
                currentQuestionIndex: Math.min(state.currentQuestionIndex + 1, state.questions.length - 1),
                currentQuestionTimer: 75 // Reset timer
            };
        case 'PREV_QUESTION':
            return {
                ...state,
                currentQuestionIndex: Math.max(state.currentQuestionIndex - 1, 0),
                currentQuestionTimer: 75 // Reset timer
            };
        case 'FINISH_EXAM':
            // Calculate stats for history
            let correctCount = 0;
            let answeredCount = 0;
            state.questions.forEach(q => {
                if (state.answers[q.id] !== undefined) {
                    answeredCount++;
                    if (state.answers[q.id] === q.correctAnswer) {
                        correctCount++;
                    }
                }
            });

            const examResult = {
                id: Date.now(),
                date: new Date().toISOString(),
                score: correctCount,
                totalQuestions: state.questions.length,
                answered: answeredCount,
                timeTaken: state.timeTaken // Save time taken per question
            };

            // Save to history
            try {
                const history = JSON.parse(localStorage.getItem('pmp_exam_history') || '[]');
                history.unshift(examResult); // Add new result to top
                localStorage.setItem('pmp_exam_history', JSON.stringify(history));
            } catch (e) {
                console.error("Failed to save exam history", e);
            }

            return {
                ...state,
                mode: 'RESULT',
                isExamFinished: true
            };
        case 'TOGGLE_PAUSE':
            return {
                ...state,
                isPaused: !state.isPaused
            };
        case 'UPDATE_TIMER':
            if (state.mode === 'EXAM' && !state.isPaused) {
                const currentQ = state.questions[state.currentQuestionIndex];
                const qId = currentQ ? currentQ.id : null;

                // Decrement countdown
                // Allow it to go below zero to track extra time used
                const newTimer = (state.currentQuestionTimer || 75) - 1;

                // Increment time taken for this question
                const newTimeTaken = { ...state.timeTaken };
                if (qId) {
                    newTimeTaken[qId] = (newTimeTaken[qId] || 0) + 1;
                }

                return {
                    ...state,
                    currentQuestionTimer: newTimer,
                    timeTaken: newTimeTaken
                };
            }
            return state;
        case 'RESET':
            localStorage.removeItem('pmp_active_session'); // Clear session
            return { ...initialState, stats: state.stats }; // Keep stats loaded
        default:
            return state;
    }
}

export function QuizProvider({ children }) {
    const [state, dispatch] = useReducer(quizReducer, initializedState);

    // Save session to localStorage whenever state changes
    useEffect(() => {
        // Don't save if we are in WELCOME mode (nothing to save)
        if (state.mode === 'WELCOME') {
            return;
        }

        // Debounce or just save? 
        // Since we have a timer running every second, this will fire every second.
        // We should optimize to not save the full questions array every time.
        // We'll save IDs.

        const sessionToSave = {
            mode: state.mode,
            currentQuestionIndex: state.currentQuestionIndex,
            answers: state.answers,
            timeTaken: state.timeTaken,
            totalTime: state.totalTime,
            isExamFinished: state.isExamFinished,
            currentQuestionTimer: state.currentQuestionTimer,
            isPaused: state.isPaused,
            // Save question IDs only
            questionIds: state.questions.map(q => q.id)
        };

        localStorage.setItem('pmp_active_session', JSON.stringify(sessionToSave));

    }, [state]);

    return (
        <QuizContext.Provider value={{ state, dispatch }}>
            {children}
        </QuizContext.Provider>
    );
}

export function useQuiz() {
    return useContext(QuizContext);
}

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
    totalExamTimer: 240 * 60,
    isPaused: false,
    highlights: {}, // { contextId: [{start, end, color}] }
    isHighlighterActive: false,
    flags: {} // { questionId: boolean }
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
            // Shuffle all questions and filter valid ones
            const validQuestions = questionsData.filter(q => q && q.text && q.options && q.options.length > 0 && q.correctAnswer);
            const shuffled = [...validQuestions].sort(() => 0.5 - Math.random()).slice(0, 180);
            return {
                ...initialState,
                stats: state.stats, // Preserve stats
                mode: 'EXAM',
                questions: shuffled,
                currentQuestionTimer: 75, // Keep for Practice mode if needed, but for Exam we use total
                totalExamTimer: 240 * 60, // 240 minutes in seconds
                timeTaken: {}, // Reset time taken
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
                currentQuestionTimer: 75 // Reset per-question timer (only for Practice)
            };
        case 'PREV_QUESTION':
            return {
                ...state,
                currentQuestionIndex: Math.max(state.currentQuestionIndex - 1, 0),
                currentQuestionTimer: 75 // Reset per-question timer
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
        case 'TOGGLE_HIGHLIGHTER':
            return {
                ...state,
                isHighlighterActive: !state.isHighlighterActive
            };
        case 'ADD_HIGHLIGHT':
            // payload: { contextId, start, end, color }
            const { contextId, start, end, color } = action.payload;
            const currentHighlights = state.highlights[contextId] || [];
            // Basic overlap handling: could merge, but for now just appending.
            // A more complex implementation would merge overlapping ranges.
            // Let's just append and let rendering handle it (rendering might look weird if transparent).
            // Better: merge if simpler, but appending is MVP.
            return {
                ...state,
                highlights: {
                    ...state.highlights,
                    [contextId]: [...currentHighlights, { start, end, color: color || 'yellow' }]
                }
            };
        case 'TOGGLE_FLAG':
            const { questionId: flagQId } = action.payload;
            return {
                ...state,
                flags: {
                    ...state.flags,
                    [flagQId]: !state.flags[flagQId]
                }
            };
        case 'UPDATE_TIMER':
            if (state.mode === 'EXAM' && !state.isPaused) {
                // Total Exam Timer
                const newTotalTimer = (state.totalExamTimer || 0) - 1;

                // Also track time taken for current question for stats/history?
                // We can still do that.
                const currentQ = state.questions[state.currentQuestionIndex];
                const qId = currentQ ? currentQ.id : null;
                const newTimeTaken = { ...state.timeTaken };
                if (qId) {
                    newTimeTaken[qId] = (newTimeTaken[qId] || 0) + 1;
                }

                // Auto-finish if timer hits 0?
                // For now, let it go to negative or stop at 0? Usually stop.
                // If newTotalTimer <= 0, maybe finish? Let's technically allow it to go negative or just stop?
                // "count down" typically implies stop or auto-submit.
                // Let's just track it.

                return {
                    ...state,
                    totalExamTimer: newTotalTimer,
                    timeTaken: newTimeTaken
                };
            } else if (state.mode === 'PRACTICE') {
                // Practice mode usually doesn't have a timer, or uses the per-question one?
                // The previous code had a per-question timer for Practice as well?
                // Wait, previously START_EXAM set currentQuestionTimer: 75.
                // START_PRACTICE didn't explicitly set it but reset logic used it.
                // Let's keep existing logic for non-EXAM modes if needed, or just do nothing for Practice if no timer requested.
                // Previous logic:
                /*
                const currentQ = state.questions[state.currentQuestionIndex];
                const qId = currentQ ? currentQ.id : null;
                const newTimer = (state.currentQuestionTimer || 75) - 1;
                const newTimeTaken = { ...state.timeTaken };
                if (qId) {
                    newTimeTaken[qId] = (newTimeTaken[qId] || 0) + 1;
                }
                return { ...state, currentQuestionTimer: newTimer, timeTaken: newTimeTaken };
                */
                // Let's keep per-question timer for Practice for now as it was there?
                // Or maybe the user only cares about Exam timer now.
                // I will preserve the logic for Practice mode to be safe (per question 75s).

                const currentQ = state.questions[state.currentQuestionIndex];
                const qId = currentQ ? currentQ.id : null;
                const newTimer = (state.currentQuestionTimer || 75) - 1;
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
            totalExamTimer: state.totalExamTimer,
            isPaused: state.isPaused,
            highlights: state.highlights,
            flags: state.flags,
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

import React from 'react';
import { QuizProvider, useQuiz } from './context/QuizContext';
import WelcomeScreen from './components/WelcomeScreen';
import QuizScreen from './components/QuizScreen';
import ResultScreen from './components/ResultScreen';
import QuestionBank from './components/QuestionBank';
import HistoryScreen from './components/HistoryScreen';

function AppContent() {
    const { state } = useQuiz();

    return (
        <div className="app-container">
            <header style={{ padding: '1rem 2rem', borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary)' }}>PMP Mock Exam Portal</h1>
            </header>
            <main className="container">
                {state.mode === 'WELCOME' && <WelcomeScreen />}
                {(state.mode === 'PRACTICE' || state.mode === 'EXAM') && <QuizScreen />}
                {state.mode === 'RESULT' && <ResultScreen />}
                {state.mode === 'BANK' && <QuestionBank />}
                {state.mode === 'HISTORY' && <HistoryScreen />}
            </main>
        </div>
    );
}

function App() {
    return (
        <QuizProvider>
            <AppContent />
        </QuizProvider>
    );
}

export default App;

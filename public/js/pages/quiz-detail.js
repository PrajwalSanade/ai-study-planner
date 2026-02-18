import { api } from '../api.js';
import { showToast } from '../utils.js';

let currentAnswers = {};

export async function renderQuizDetailPage(id) {
    const quiz = await api.getQuiz(id);
    currentAnswers = {};
    
    return `
        ${renderNav()}
        <div class="container" style="max-width: 800px;">
            <div style="margin-bottom: 2rem;">
                <h1 style="font-size: 2rem; font-weight: 700; margin-bottom: 0.5rem;">Quiz: ${quiz.material_title}</h1>
                <p style="color: var(--text-secondary);">${quiz.questions.length} questions</p>
            </div>

            <form id="quiz-form">
                ${quiz.questions.map((q, index) => renderQuestion(q, index)).join('')}
                
                <div class="card" style="margin-top: 2rem;">
                    <button type="submit" class="btn btn-success" style="width: 100%;">Submit Quiz</button>
                </div>
            </form>

            <div id="results-section" class="hidden" style="margin-top: 2rem;">
                <div class="card">
                    <div class="card-header">
                        <h2 class="card-title">Results</h2>
                    </div>
                    <div class="card-body" id="results-content"></div>
                </div>
            </div>
        </div>
    `;
}

function renderQuestion(question, index) {
    return `
        <div class="card" style="margin-bottom: 1.5rem;">
            <div style="font-size: 0.875rem; color: var(--text-tertiary); margin-bottom: 0.5rem;">
                Question ${index + 1}
            </div>
            <div style="font-size: 1.125rem; font-weight: 600; margin-bottom: 1.5rem;">
                ${question.question}
            </div>
            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                ${question.options.map((option, optIndex) => `
                    <label style="display: flex; align-items: center; padding: 1rem; background-color: var(--bg-elevated); border: 2px solid var(--border-default); border-radius: var(--radius-md); cursor: pointer; transition: all 0.2s;">
                        <input 
                            type="radio" 
                            name="question-${question.id}" 
                            value="${optIndex}"
                            style="margin-right: 0.75rem;"
                            data-question-id="${question.id}"
                        />
                        <span>${option}</span>
                    </label>
                `).join('')}
            </div>
        </div>
    `;
}

function renderNav() {
    return `
        <nav class="nav">
            <a href="/dashboard" data-link class="nav-brand">StudyAI</a>
            <ul class="nav-menu">
                <li><a href="/dashboard" data-link class="nav-link">Dashboard</a></li>
                <li><a href="/materials" data-link class="nav-link">Materials</a></li>
                <li><a href="/quizzes" data-link class="nav-link active">Quizzes</a></li>
                <li><a href="/progress" data-link class="nav-link">Progress</a></li>
            </ul>
        </nav>
    `;
}

export function initQuizDetailPage(id) {
    const form = document.getElementById('quiz-form');
    form?.addEventListener('submit', (e) => handleSubmit(e, id));
    
    // Track answers
    document.querySelectorAll('input[type="radio"]').forEach(input => {
        input.addEventListener('change', (e) => {
            const questionId = e.target.getAttribute('data-question-id');
            currentAnswers[questionId] = parseInt(e.target.value);
            
            // Highlight selected option
            const label = e.target.closest('label');
            const allLabels = label.parentElement.querySelectorAll('label');
            allLabels.forEach(l => l.style.borderColor = 'var(--border-default)');
            label.style.borderColor = 'var(--accent-primary)';
        });
    });
}

async function handleSubmit(e, quizId) {
    e.preventDefault();
    
    const quiz = await api.getQuiz(quizId);
    const allAnswered = quiz.questions.every(q => currentAnswers[q.id] !== undefined);
    
    if (!allAnswered) {
        showToast('Please answer all questions', 'error');
        return;
    }
    
    const submitButton = e.target.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = 'Submitting...';
    
    try {
        const result = await api.submitQuiz(quizId, currentAnswers);
        displayResults(result, quiz);
        showToast(`Quiz completed! Score: ${result.score}%`, 'success');
    } catch (error) {
        showToast(error.message || 'Failed to submit quiz', 'error');
        submitButton.disabled = false;
        submitButton.textContent = 'Submit Quiz';
    }
}

function displayResults(result, quiz) {
    const section = document.getElementById('results-section');
    const content = document.getElementById('results-content');
    
    const correctCount = result.correct_answers;
    const totalCount = quiz.questions.length;
    const percentage = result.score;
    
    content.innerHTML = `
        <div style="text-align: center; padding: 2rem 0;">
            <div style="font-size: 4rem; font-weight: 700; color: var(--success); margin-bottom: 0.5rem;">
                ${percentage}%
            </div>
            <div style="font-size: 1.25rem; color: var(--text-secondary);">
                ${correctCount} out of ${totalCount} correct
            </div>
        </div>
        
        <div style="margin-top: 2rem;">
            <h3 style="font-size: 1.125rem; font-weight: 600; margin-bottom: 1rem;">Review</h3>
            ${quiz.questions.map((q, index) => {
                const userAnswer = currentAnswers[q.id];
                const isCorrect = userAnswer === q.correct_answer;
                
                return `
                    <div style="padding: 1rem; background-color: var(--bg-elevated); border-radius: var(--radius-md); margin-bottom: 1rem; border-left: 4px solid ${isCorrect ? 'var(--success)' : 'var(--error)'};">
                        <div style="font-weight: 600; margin-bottom: 0.5rem;">${q.question}</div>
                        <div style="color: var(--text-secondary); font-size: 0.875rem;">
                            Your answer: ${q.options[userAnswer]} ${isCorrect ? '✓' : '✗'}
                        </div>
                        ${!isCorrect ? `
                            <div style="color: var(--success); font-size: 0.875rem; margin-top: 0.25rem;">
                                Correct answer: ${q.options[q.correct_answer]}
                            </div>
                        ` : ''}
                    </div>
                `;
            }).join('')}
        </div>
    `;
    
    section.classList.remove('hidden');
    document.getElementById('quiz-form').classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

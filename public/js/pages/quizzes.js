import { api } from '../api.js';
import { formatDate } from '../utils.js';

export async function renderQuizzesPage() {
    const quizzes = await api.getQuizzes();
    
    return `
        ${renderNav()}
        <div class="container">
            <h1 style="font-size: 2rem; font-weight: 700; margin-bottom: 2rem;">Quizzes</h1>

            ${quizzes.length > 0 ? renderQuizzesList(quizzes) : renderEmptyState()}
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

function renderQuizzesList(quizzes) {
    return `
        <div style="display: flex; flex-direction: column; gap: 1rem;">
            ${quizzes.map(quiz => `
                <a href="/quizzes/${quiz.id}" data-link class="card" style="text-decoration: none;">
                    <div class="flex items-center justify-between">
                        <div style="flex: 1;">
                            <h3 style="font-size: 1.125rem; font-weight: 600; margin-bottom: 0.5rem;">
                                Quiz: ${quiz.material_title}
                            </h3>
                            <p style="color: var(--text-secondary); font-size: 0.875rem;">
                                ${quiz.questions?.length || 0} questions
                            </p>
                        </div>
                        <div style="text-align: right;">
                            ${quiz.best_score !== null ? `
                                <div style="font-size: 1.5rem; font-weight: 700; color: var(--success);">
                                    ${quiz.best_score}%
                                </div>
                                <div style="font-size: 0.75rem; color: var(--text-tertiary);">Best Score</div>
                            ` : `
                                <div style="padding: 0.5rem 1rem; background-color: var(--accent-primary); color: white; border-radius: var(--radius-md); font-weight: 500;">
                                    Start Quiz
                                </div>
                            `}
                        </div>
                    </div>
                </a>
            `).join('')}
        </div>
    `;
}

function renderEmptyState() {
    return `
        <div class="card text-center" style="padding: 4rem 2rem;">
            <div style="font-size: 3rem; margin-bottom: 1rem;">📝</div>
            <h3 style="font-size: 1.25rem; font-weight: 600; margin-bottom: 0.5rem;">No quizzes yet</h3>
            <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">
                Generate quizzes from your study materials to test your knowledge
            </p>
            <a href="/materials" data-link class="btn btn-primary">Go to Materials</a>
        </div>
    `;
}

export function initQuizzesPage() {
    // No specific initialization needed
}

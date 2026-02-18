import { api } from '../api.js';
import { router } from '../router.js';
import { showToast, formatDate } from '../utils.js';

export async function renderMaterialDetailPage(id) {
    const material = await api.getMaterial(id);
    
    return `
        ${renderNav()}
        <div class="container" style="max-width: 900px;">
            <div style="margin-bottom: 2rem;">
                <div style="margin-bottom: 1rem;">
                    <span style="display: inline-block; padding: 0.25rem 0.75rem; background-color: var(--bg-elevated); border-radius: var(--radius-sm); font-size: 0.875rem; color: var(--accent-primary);">
                        ${material.subject}
                    </span>
                </div>
                <h1 style="font-size: 2rem; font-weight: 700; margin-bottom: 0.5rem;">${material.title}</h1>
                <p style="color: var(--text-tertiary); font-size: 0.875rem;">Created ${formatDate(material.created_at)}</p>
            </div>

            <div class="grid grid-cols-3" style="margin-bottom: 2rem;">
                <button id="summarize-btn" class="btn btn-primary">
                    <span>✨</span>
                    <span>Generate Summary</span>
                </button>
                <button id="quiz-btn" class="btn btn-primary">
                    <span>📝</span>
                    <span>Generate Quiz</span>
                </button>
                <button id="flashcards-btn" class="btn btn-primary">
                    <span>🎴</span>
                    <span>Generate Flashcards</span>
                </button>
            </div>

            <div id="summary-section" class="hidden" style="margin-bottom: 2rem;">
                <div class="card">
                    <div class="card-header">
                        <h2 class="card-title">AI Summary</h2>
                    </div>
                    <div class="card-body" id="summary-content">
                        <div class="flex items-center gap-2">
                            <div class="spinner" style="width: 24px; height: 24px;"></div>
                            <span>Generating summary...</span>
                        </div>
                    </div>
                </div>
            </div>

            <div id="flashcards-section" class="hidden" style="margin-bottom: 2rem;">
                <div class="card">
                    <div class="card-header">
                        <h2 class="card-title">Flashcards</h2>
                    </div>
                    <div class="card-body" id="flashcards-content">
                        <div class="flex items-center gap-2">
                            <div class="spinner" style="width: 24px; height: 24px;"></div>
                            <span>Generating flashcards...</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card">
                <div class="card-header flex items-center justify-between">
                    <h2 class="card-title">Content</h2>
                    <button id="delete-btn" class="btn btn-danger">Delete</button>
                </div>
                <div class="card-body">
                    <div style="white-space: pre-wrap; line-height: 1.8; color: var(--text-secondary);">
                        ${material.content}
                    </div>
                </div>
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
                <li><a href="/materials" data-link class="nav-link active">Materials</a></li>
                <li><a href="/quizzes" data-link class="nav-link">Quizzes</a></li>
                <li><a href="/progress" data-link class="nav-link">Progress</a></li>
            </ul>
        </nav>
    `;
}

export function initMaterialDetailPage(id) {
    document.getElementById('summarize-btn')?.addEventListener('click', () => handleSummarize(id));
    document.getElementById('quiz-btn')?.addEventListener('click', () => handleGenerateQuiz(id));
    document.getElementById('flashcards-btn')?.addEventListener('click', () => handleGenerateFlashcards(id));
    document.getElementById('delete-btn')?.addEventListener('click', () => handleDelete(id));
}

async function handleSummarize(id) {
    const section = document.getElementById('summary-section');
    const content = document.getElementById('summary-content');
    const button = document.getElementById('summarize-btn');
    
    section.classList.remove('hidden');
    button.disabled = true;
    
    try {
        const summary = await api.generateSummary(id);
        content.innerHTML = `<div style="line-height: 1.8;">${summary.summary_text}</div>`;
        showToast('Summary generated!', 'success');
    } catch (error) {
        content.innerHTML = `<div style="color: var(--error);">Failed to generate summary. Please try again.</div>`;
        showToast(error.message || 'Failed to generate summary', 'error');
    } finally {
        button.disabled = false;
    }
}

async function handleGenerateQuiz(id) {
    const button = document.getElementById('quiz-btn');
    button.disabled = true;
    button.textContent = 'Generating...';
    
    try {
        const quiz = await api.generateQuiz(id, 5);
        showToast('Quiz generated!', 'success');
        router.navigate(`/quizzes/${quiz.id}`);
    } catch (error) {
        showToast(error.message || 'Failed to generate quiz', 'error');
        button.disabled = false;
        button.innerHTML = '<span>📝</span><span>Generate Quiz</span>';
    }
}

async function handleGenerateFlashcards(id) {
    const section = document.getElementById('flashcards-section');
    const content = document.getElementById('flashcards-content');
    const button = document.getElementById('flashcards-btn');
    
    section.classList.remove('hidden');
    button.disabled = true;
    
    try {
        const flashcards = await api.generateFlashcards(id, 10);
        content.innerHTML = renderFlashcards(flashcards);
        showToast('Flashcards generated!', 'success');
    } catch (error) {
        content.innerHTML = `<div style="color: var(--error);">Failed to generate flashcards. Please try again.</div>`;
        showToast(error.message || 'Failed to generate flashcards', 'error');
    } finally {
        button.disabled = false;
    }
}

function renderFlashcards(flashcards) {
    return `
        <div style="display: grid; gap: 1rem;">
            ${flashcards.map((card, index) => `
                <div style="padding: 1rem; background-color: var(--bg-elevated); border-radius: var(--radius-md); cursor: pointer;" 
                     class="flashcard" 
                     data-flipped="false">
                    <div style="font-size: 0.75rem; color: var(--text-tertiary); margin-bottom: 0.5rem;">Card ${index + 1}</div>
                    <div class="flashcard-front" style="font-weight: 600; margin-bottom: 0.5rem;">${card.front}</div>
                    <div class="flashcard-back hidden" style="color: var(--text-secondary);">${card.back}</div>
                    <div style="font-size: 0.75rem; color: var(--accent-primary); margin-top: 0.5rem;">Click to flip</div>
                </div>
            `).join('')}
        </div>
    `;
}

async function handleDelete(id) {
    if (!confirm('Are you sure you want to delete this material?')) return;
    
    try {
        await api.deleteMaterial(id);
        showToast('Material deleted', 'success');
        router.navigate('/materials');
    } catch (error) {
        showToast(error.message || 'Failed to delete material', 'error');
    }
}

// Add flashcard flip functionality
document.addEventListener('click', (e) => {
    const card = e.target.closest('.flashcard');
    if (!card) return;
    
    const front = card.querySelector('.flashcard-front');
    const back = card.querySelector('.flashcard-back');
    const isFlipped = card.getAttribute('data-flipped') === 'true';
    
    if (isFlipped) {
        front.classList.remove('hidden');
        back.classList.add('hidden');
        card.setAttribute('data-flipped', 'false');
    } else {
        front.classList.add('hidden');
        back.classList.remove('hidden');
        card.setAttribute('data-flipped', 'true');
    }
});

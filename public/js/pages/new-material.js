import { api } from '../api.js';
import { router } from '../router.js';
import { showToast } from '../utils.js';

export async function renderNewMaterialPage() {
    return `
        ${renderNav()}
        <div class="container" style="max-width: 800px;">
            <h1 style="font-size: 2rem; font-weight: 700; margin-bottom: 2rem;">Add Study Material</h1>
            
            <form id="new-material-form" class="card">
                <div class="form-group">
                    <label class="form-label" for="title">Title</label>
                    <input 
                        type="text" 
                        id="title" 
                        class="form-input" 
                        placeholder="e.g., Chapter 5: Photosynthesis"
                        required
                    />
                </div>

                <div class="form-group">
                    <label class="form-label" for="subject">Subject</label>
                    <input 
                        type="text" 
                        id="subject" 
                        class="form-input" 
                        placeholder="e.g., Biology, Mathematics, History"
                        required
                    />
                </div>

                <div class="form-group">
                    <label class="form-label" for="content">Content</label>
                    <textarea 
                        id="content" 
                        class="form-textarea" 
                        placeholder="Paste or type your study material here..."
                        required
                        style="min-height: 300px;"
                    ></textarea>
                    <p style="font-size: 0.75rem; color: var(--text-tertiary); margin-top: 0.5rem;">
                        Add your lecture notes, textbook content, or any study material you want to learn from.
                    </p>
                </div>

                <div class="flex gap-2">
                    <button type="submit" class="btn btn-primary">Save Material</button>
                    <a href="/materials" data-link class="btn btn-secondary">Cancel</a>
                </div>
            </form>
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

export function initNewMaterialPage() {
    const form = document.getElementById('new-material-form');
    form.addEventListener('submit', handleSubmit);
}

async function handleSubmit(e) {
    e.preventDefault();
    
    const title = document.getElementById('title').value;
    const subject = document.getElementById('subject').value;
    const content = document.getElementById('content').value;
    const submitButton = e.target.querySelector('button[type="submit"]');
    
    submitButton.disabled = true;
    submitButton.textContent = 'Saving...';
    
    try {
        const material = await api.createMaterial({ title, subject, content });
        showToast('Material saved successfully!', 'success');
        router.navigate(`/materials/${material.id}`);
    } catch (error) {
        showToast(error.message || 'Failed to save material', 'error');
        submitButton.disabled = false;
        submitButton.textContent = 'Save Material';
    }
}

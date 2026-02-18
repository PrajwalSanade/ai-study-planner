import { api } from '../api.js';
import { formatDate } from '../utils.js';

export async function renderMaterialsPage() {
    const materials = await api.getMaterials();
    
    return `
        ${renderNav()}
        <div class="container">
            <div class="flex items-center justify-between mb-4">
                <h1 style="font-size: 2rem; font-weight: 700;">Study Materials</h1>
                <a href="/materials/new" data-link class="btn btn-primary">+ Add Material</a>
            </div>

            ${materials.length > 0 ? renderMaterialsList(materials) : renderEmptyState()}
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

function renderMaterialsList(materials) {
    return `
        <div style="display: flex; flex-direction: column; gap: 1rem;">
            ${materials.map(material => `
                <a href="/materials/${material.id}" data-link class="card" style="text-decoration: none;">
                    <div class="flex items-center justify-between">
                        <div style="flex: 1;">
                            <div style="margin-bottom: 0.5rem;">
                                <span style="display: inline-block; padding: 0.25rem 0.75rem; background-color: var(--bg-elevated); border-radius: var(--radius-sm); font-size: 0.75rem; color: var(--accent-primary);">
                                    ${material.subject}
                                </span>
                            </div>
                            <h3 style="font-size: 1.125rem; font-weight: 600; margin-bottom: 0.5rem;">${material.title}</h3>
                            <p style="color: var(--text-secondary); font-size: 0.875rem;">
                                ${material.content?.substring(0, 150)}...
                            </p>
                        </div>
                        <div style="text-align: right; color: var(--text-tertiary); font-size: 0.875rem;">
                            <div>Created ${formatDate(material.created_at)}</div>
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
            <div style="font-size: 3rem; margin-bottom: 1rem;">📚</div>
            <h3 style="font-size: 1.25rem; font-weight: 600; margin-bottom: 0.5rem;">No study materials yet</h3>
            <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">
                Get started by adding your first study material
            </p>
            <a href="/materials/new" data-link class="btn btn-primary">Add Your First Material</a>
        </div>
    `;
}

export function initMaterialsPage() {
    // No specific initialization needed
}

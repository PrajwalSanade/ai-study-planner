import { api } from '../api.js';
import { state } from '../state.js';
import { showToast, formatDate } from '../utils.js';

export async function renderDashboardPage() {
    try {
        // Fetch data with error handling
        let materials = [];
        let analytics = {
            total_study_time_minutes: 0,
            total_materials: 0,
            total_quizzes_taken: 0,
            avg_quiz_score: 0
        };

        try {
            const materialsResponse = await api.getMaterials();
            materials = materialsResponse.materials || materialsResponse || [];
        } catch (error) {
            console.error('Failed to load materials:', error);
            showToast('Failed to load materials', 'error');
        }

        try {
            const statsResponse = await api.getStats();
            analytics = statsResponse.stats || statsResponse || analytics;
        } catch (error) {
            console.error('Failed to load analytics:', error);
            // Continue with default analytics
        }

        return `
            ${renderNav()}
            <div class="container">
                <div style="margin-bottom: 2rem;">
                    <h1 style="font-size: 2rem; font-weight: 700; margin-bottom: 0.5rem;">Dashboard</h1>
                    <p style="color: var(--text-secondary);">Welcome back, ${state.get('user')?.full_name || state.get('user')?.email || 'Student'}!</p>
                </div>

                ${renderStats(analytics)}
                
                <div style="margin-top: 3rem;">
                    <div class="flex items-center justify-between mb-4">
                        <h2 style="font-size: 1.5rem; font-weight: 600;">Study Materials</h2>
                        <a href="/materials/new" data-link class="btn btn-primary">+ Add Material</a>
                    </div>
                    
                    ${materials.length > 0 ? renderMaterialsGrid(materials) : renderEmptyState()}
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Dashboard render error:', error);
        return `
            ${renderNav()}
            <div class="container">
                <div class="card" style="padding: 2rem; text-align: center;">
                    <h2 style="color: var(--error); margin-bottom: 1rem;">Error Loading Dashboard</h2>
                    <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">
                        We encountered an error while loading your dashboard. Please try refreshing the page.
                    </p>
                    <button onclick="window.location.reload()" class="btn btn-primary">Refresh Page</button>
                </div>
            </div>
        `;
    }
}

function renderNav() {
    return `
        <nav class="nav">
            <a href="/dashboard" data-link class="nav-brand">StudyAI</a>
            <ul class="nav-menu">
                <li><a href="/dashboard" data-link class="nav-link active">Dashboard</a></li>
                <li><a href="/materials" data-link class="nav-link">Materials</a></li>
                <li><a href="/quizzes" data-link class="nav-link">Quizzes</a></li>
                <li><a href="/progress" data-link class="nav-link">Progress</a></li>
                <li><button id="logout-btn" class="btn btn-secondary">Logout</button></li>
            </ul>
        </nav>
    `;
}

function renderStats(analytics) {
    const totalStudyHours = Math.round((analytics.total_study_time_minutes || 0) / 60);
    const totalMaterials = analytics.total_materials || 0;
    const totalQuizzes = analytics.total_quizzes_taken || 0;
    const avgScore = Math.round(analytics.avg_quiz_score || 0);

    const stats = [
        { label: 'Total Study Time', value: `${totalStudyHours}h`, color: 'var(--accent-primary)' },
        { label: 'Materials', value: totalMaterials, color: 'var(--accent-secondary)' },
        { label: 'Quizzes Taken', value: totalQuizzes, color: 'var(--accent-tertiary)' },
        { label: 'Avg Quiz Score', value: `${avgScore}%`, color: 'var(--success)' },
    ];

    return `
        <div class="grid grid-cols-4">
            ${stats.map(stat => `
                <div class="card">
                    <div style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.5rem;">${stat.label}</div>
                    <div style="font-size: 2rem; font-weight: 700; color: ${stat.color};">${stat.value}</div>
                </div>
            `).join('')}
        </div>
    `;
}

function renderMaterialsGrid(materials) {
    return `
        <div class="grid grid-cols-3">
            ${materials.map(material => `
                <a href="/materials/${material.id}" data-link class="card" style="text-decoration: none; transition: transform 0.2s;">
                    <div style="margin-bottom: 1rem;">
                        ${material.subject ? `
                            <div style="display: inline-block; padding: 0.25rem 0.75rem; background-color: var(--bg-elevated); border-radius: var(--radius-sm); font-size: 0.75rem; color: var(--accent-primary); margin-bottom: 0.75rem;">
                                ${material.subject}
                            </div>
                        ` : ''}
                        <h3 style="font-size: 1.125rem; font-weight: 600; margin-bottom: 0.5rem;">${material.title || 'Untitled'}</h3>
                        <p style="color: var(--text-secondary); font-size: 0.875rem; line-height: 1.5;">
                            ${material.content ? material.content.substring(0, 100) + '...' : 'No content'}
                        </p>
                    </div>
                    ${material.created_at ? `
                        <div style="font-size: 0.75rem; color: var(--text-tertiary);">
                            Created ${formatDate(material.created_at)}
                        </div>
                    ` : ''}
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

export function initDashboardPage() {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
}

async function handleLogout() {
    try {
        await api.logout();
        state.clearUser();
        showToast('Logged out successfully', 'success');
        window.location.href = '/login';
    } catch (error) {
        showToast('Logout failed', 'error');
    }
}

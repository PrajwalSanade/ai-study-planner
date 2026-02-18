import { api } from '../api.js';
import { formatDate, formatDuration } from '../utils.js';
import { showToast } from '../utils.js';

export async function renderProgressPage() {
    const [analytics, sessions, goals] = await Promise.all([
        api.getAnalytics(),
        api.getStudySessions(),
        api.getStudyGoals(),
    ]);
    
    return `
        ${renderNav()}
        <div class="container">
            <h1 style="font-size: 2rem; font-weight: 700; margin-bottom: 2rem;">Progress & Analytics</h1>

            ${renderOverview(analytics)}
            
            <div class="grid grid-cols-2" style="margin-top: 3rem; gap: 2rem;">
                <div>
                    <div class="flex items-center justify-between mb-4">
                        <h2 style="font-size: 1.5rem; font-weight: 600;">Study Goals</h2>
                        <button id="add-goal-btn" class="btn btn-primary">+ Add Goal</button>
                    </div>
                    ${renderGoals(goals)}
                </div>
                
                <div>
                    <h2 style="font-size: 1.5rem; font-weight: 600; margin-bottom: 1rem;">Recent Sessions</h2>
                    ${renderSessions(sessions)}
                </div>
            </div>

            <div id="goal-modal" class="hidden" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background-color: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000;">
                <div class="card" style="max-width: 500px; width: 100%; margin: 2rem;">
                    <div class="card-header">
                        <h3 class="card-title">Add Study Goal</h3>
                    </div>
                    <form id="goal-form">
                        <div class="form-group">
                            <label class="form-label" for="goal-type">Goal Type</label>
                            <select id="goal-type" class="form-select" required>
                                <option value="daily">Daily Study Time</option>
                                <option value="weekly">Weekly Study Time</option>
                                <option value="material">Complete Material</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="goal-target">Target (minutes)</label>
                            <input type="number" id="goal-target" class="form-input" placeholder="60" required min="1" />
                        </div>
                        <div class="flex gap-2">
                            <button type="submit" class="btn btn-primary">Create Goal</button>
                            <button type="button" id="cancel-goal-btn" class="btn btn-secondary">Cancel</button>
                        </div>
                    </form>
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
                <li><a href="/materials" data-link class="nav-link">Materials</a></li>
                <li><a href="/quizzes" data-link class="nav-link">Quizzes</a></li>
                <li><a href="/progress" data-link class="nav-link active">Progress</a></li>
            </ul>
        </nav>
    `;
}

function renderOverview(analytics) {
    const stats = [
        { 
            label: 'Total Study Time', 
            value: formatDuration(analytics.total_study_time || 0),
            description: 'All time',
            color: 'var(--accent-primary)'
        },
        { 
            label: 'This Week', 
            value: formatDuration(analytics.weekly_study_time || 0),
            description: 'Last 7 days',
            color: 'var(--accent-secondary)'
        },
        { 
            label: 'Avg Quiz Score', 
            value: `${analytics.avg_quiz_score || 0}%`,
            description: `${analytics.total_quizzes || 0} quizzes taken`,
            color: 'var(--success)'
        },
        { 
            label: 'Study Streak', 
            value: `${analytics.study_streak || 0} days`,
            description: 'Current streak',
            color: 'var(--accent-tertiary)'
        },
    ];

    return `
        <div class="grid grid-cols-4">
            ${stats.map(stat => `
                <div class="card">
                    <div style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.5rem;">${stat.label}</div>
                    <div style="font-size: 2rem; font-weight: 700; color: ${stat.color}; margin-bottom: 0.25rem;">${stat.value}</div>
                    <div style="font-size: 0.75rem; color: var(--text-tertiary);">${stat.description}</div>
                </div>
            `).join('')}
        </div>
    `;
}

function renderGoals(goals) {
    if (goals.length === 0) {
        return `
            <div class="card text-center" style="padding: 2rem;">
                <p style="color: var(--text-secondary); margin-bottom: 1rem;">No goals set yet</p>
                <p style="font-size: 0.875rem; color: var(--text-tertiary);">Set goals to track your progress</p>
            </div>
        `;
    }

    return `
        <div style="display: flex; flex-direction: column; gap: 1rem;">
            ${goals.map(goal => {
                const progress = Math.min(100, (goal.current_value / goal.target_value) * 100);
                const isCompleted = goal.status === 'completed';
                
                return `
                    <div class="card">
                        <div style="margin-bottom: 1rem;">
                            <div style="font-weight: 600; margin-bottom: 0.25rem;">${formatGoalType(goal.goal_type)}</div>
                            <div style="font-size: 0.875rem; color: var(--text-secondary);">
                                ${goal.current_value} / ${goal.target_value} minutes
                            </div>
                        </div>
                        <div style="background-color: var(--bg-elevated); border-radius: var(--radius-sm); height: 8px; overflow: hidden;">
                            <div style="width: ${progress}%; height: 100%; background-color: ${isCompleted ? 'var(--success)' : 'var(--accent-primary)'}; transition: width 0.3s;"></div>
                        </div>
                        ${isCompleted ? `
                            <div style="margin-top: 0.5rem; color: var(--success); font-size: 0.875rem; font-weight: 500;">✓ Completed</div>
                        ` : ''}
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

function renderSessions(sessions) {
    if (sessions.length === 0) {
        return `
            <div class="card text-center" style="padding: 2rem;">
                <p style="color: var(--text-secondary);">No study sessions recorded yet</p>
            </div>
        `;
    }

    return `
        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${sessions.slice(0, 10).map(session => `
                <div class="card">
                    <div class="flex items-center justify-between">
                        <div>
                            <div style="font-weight: 500; margin-bottom: 0.25rem;">${session.material_title || 'Study Session'}</div>
                            <div style="font-size: 0.875rem; color: var(--text-tertiary);">${formatDate(session.created_at)}</div>
                        </div>
                        <div style="text-align: right;">
                            <div style="font-weight: 600; color: var(--accent-primary);">${formatDuration(session.duration)}</div>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function formatGoalType(type) {
    const types = {
        'daily': 'Daily Study Time',
        'weekly': 'Weekly Study Time',
        'material': 'Complete Material'
    };
    return types[type] || type;
}

export function initProgressPage() {
    document.getElementById('add-goal-btn')?.addEventListener('click', showGoalModal);
    document.getElementById('cancel-goal-btn')?.addEventListener('click', hideGoalModal);
    document.getElementById('goal-form')?.addEventListener('submit', handleCreateGoal);
}

function showGoalModal() {
    document.getElementById('goal-modal')?.classList.remove('hidden');
}

function hideGoalModal() {
    document.getElementById('goal-modal')?.classList.add('hidden');
}

async function handleCreateGoal(e) {
    e.preventDefault();
    
    const type = document.getElementById('goal-type').value;
    const target = parseInt(document.getElementById('goal-target').value);
    const submitButton = e.target.querySelector('button[type="submit"]');
    
    submitButton.disabled = true;
    submitButton.textContent = 'Creating...';
    
    try {
        await api.createStudyGoal({
            goal_type: type,
            target_value: target,
        });
        showToast('Goal created!', 'success');
        window.location.reload();
    } catch (error) {
        showToast(error.message || 'Failed to create goal', 'error');
        submitButton.disabled = false;
        submitButton.textContent = 'Create Goal';
    }
}

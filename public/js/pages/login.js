import { api } from '../api.js';
import { router } from '../router.js';
import { state } from '../state.js';
import { showToast } from '../utils.js';

export async function renderLoginPage() {
    return `
        <div class="container" style="max-width: 450px; margin-top: 4rem;">
            <div class="card">
                <div class="card-header text-center">
                    <h1 class="card-title" style="font-size: 2rem; margin-bottom: 0.5rem;">StudyAI</h1>
                    <p style="color: var(--text-secondary);">Sign in to your account</p>
                </div>
                <div class="card-body">
                    <form id="login-form">
                        <div class="form-group">
                            <label class="form-label" for="email">Email</label>
                            <input 
                                type="email" 
                                id="email" 
                                class="form-input" 
                                placeholder="you@example.com"
                                required
                            />
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="password">Password</label>
                            <input 
                                type="password" 
                                id="password" 
                                class="form-input" 
                                placeholder="Enter your password"
                                required
                            />
                        </div>
                        <button type="submit" class="btn btn-primary" style="width: 100%;">
                            Sign In
                        </button>
                    </form>
                    <p class="text-center mt-4" style="color: var(--text-secondary);">
                        Don't have an account? 
                        <a href="/signup" data-link style="color: var(--accent-primary);">Sign up</a>
                    </p>
                </div>
            </div>
        </div>
    `;
}

export function initLoginPage() {
    const form = document.getElementById('login-form');
    form.addEventListener('submit', handleLogin);
}

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const submitButton = e.target.querySelector('button[type="submit"]');
    
    submitButton.disabled = true;
    submitButton.textContent = 'Signing in...';
    
    try {
        const data = await api.login(email, password);
        state.setUser(data.user);
        showToast('Welcome back!', 'success');
        router.navigate('/dashboard');
    } catch (error) {
        showToast(error.message || 'Login failed', 'error');
        submitButton.disabled = false;
        submitButton.textContent = 'Sign In';
    }
}

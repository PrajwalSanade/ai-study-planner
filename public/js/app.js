import { router } from './router.js';
import { state } from './state.js';
import { api } from './api.js';
import { renderLoginPage, initLoginPage } from './pages/login.js';
import { renderSignupPage, initSignupPage } from './pages/signup.js';
import { renderDashboardPage, initDashboardPage } from './pages/dashboard.js';
import { renderMaterialsPage, initMaterialsPage } from './pages/materials.js';
import { renderMaterialDetailPage, initMaterialDetailPage } from './pages/material-detail.js';
import { renderNewMaterialPage, initNewMaterialPage } from './pages/new-material.js';
import { renderQuizzesPage, initQuizzesPage } from './pages/quizzes.js';
import { renderQuizDetailPage, initQuizDetailPage } from './pages/quiz-detail.js';
import { renderProgressPage, initProgressPage } from './pages/progress.js';

// Auth guard middleware
router.beforeNavigate(async (path) => {
    const publicRoutes = ['/login', '/signup'];
    const isPublicRoute = publicRoutes.includes(path);
    const isAuthenticated = state.get('isAuthenticated');

    // Check if we have a token and try to get user
    if (!isAuthenticated && api.token) {
        try {
            const response = await api.getCurrentUser();
            const user = response.user || response;
            state.setUser(user);
        } catch (error) {
            console.error('Failed to get current user:', error);
            api.setToken(null);
        }
    }

    // Redirect logic
    if (!state.get('isAuthenticated') && !isPublicRoute) {
        router.navigate('/login');
        return false;
    }

    if (state.get('isAuthenticated') && isPublicRoute) {
        router.navigate('/dashboard');
        return false;
    }

    return true;
});

// Register routes
router.register('/', async () => {
    const isAuthenticated = state.get('isAuthenticated');
    router.navigate(isAuthenticated ? '/dashboard' : '/login');
    return '';
});

router.register('/login', async () => {
    const content = await renderLoginPage();
    setTimeout(initLoginPage, 0);
    return content;
});

router.register('/signup', async () => {
    const content = await renderSignupPage();
    setTimeout(initSignupPage, 0);
    return content;
});

router.register('/dashboard', async () => {
    const content = await renderDashboardPage();
    setTimeout(initDashboardPage, 0);
    return content;
});

router.register('/materials', async () => {
    const content = await renderMaterialsPage();
    setTimeout(initMaterialsPage, 0);
    return content;
});

router.register('/materials/new', async () => {
    const content = await renderNewMaterialPage();
    setTimeout(initNewMaterialPage, 0);
    return content;
});

router.register('/materials/:id', async (params) => {
    const content = await renderMaterialDetailPage(params.id);
    setTimeout(() => initMaterialDetailPage(params.id), 0);
    return content;
});

router.register('/quizzes', async () => {
    const content = await renderQuizzesPage();
    setTimeout(initQuizzesPage, 0);
    return content;
});

router.register('/quizzes/:id', async (params) => {
    const content = await renderQuizDetailPage(params.id);
    setTimeout(() => initQuizDetailPage(params.id), 0);
    return content;
});

router.register('/progress', async () => {
    const content = await renderProgressPage();
    setTimeout(initProgressPage, 0);
    return content;
});

// Start the app
document.addEventListener('DOMContentLoaded', () => {
    router.handleRoute();
});

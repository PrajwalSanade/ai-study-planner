const API_BASE_URL = '/api';

class APIClient {
    constructor() {
        this.token = localStorage.getItem('auth_token');
    }

    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('auth_token', token);
        } else {
            localStorage.removeItem('auth_token');
        }
    }

    async request(endpoint, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const config = {
            ...options,
            headers,
        };

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error('[v0] API request failed:', error);
            throw error;
        }
    }

    // Auth endpoints
    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        // Handle Supabase session structure
        const token = data.session?.access_token || data.token;
        this.setToken(token);
        return data;
    }

    async signup(email, password, fullName) {
        const data = await this.request('/auth/signup', {
            method: 'POST',
            body: JSON.stringify({ email, password, full_name: fullName }),
        });
        // Handle Supabase session structure
        const token = data.session?.access_token || data.token;
        this.setToken(token);
        return data;
    }

    async logout() {
        await this.request('/auth/logout', { method: 'POST' });
        this.setToken(null);
    }

    async getCurrentUser() {
        return this.request('/auth/me');
    }

    // Study Materials endpoints
    async getMaterials() {
        return this.request('/materials');
    }

    async getMaterial(id) {
        return this.request(`/materials/${id}`);
    }

    async createMaterial(data) {
        return this.request('/materials', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async updateMaterial(id, data) {
        return this.request(`/materials/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async deleteMaterial(id) {
        return this.request(`/materials/${id}`, {
            method: 'DELETE',
        });
    }

    // AI Features
    async generateSummary(materialId) {
        return this.request(`/materials/${materialId}/summarize`, {
            method: 'POST',
        });
    }

    async generateQuiz(materialId, numQuestions) {
        return this.request(`/materials/${materialId}/quiz`, {
            method: 'POST',
            body: JSON.stringify({ num_questions: numQuestions }),
        });
    }

    async generateFlashcards(materialId, numCards) {
        return this.request(`/materials/${materialId}/flashcards`, {
            method: 'POST',
            body: JSON.stringify({ num_cards: numCards }),
        });
    }

    // Quiz endpoints
    async getQuizzes() {
        return this.request('/materials/quizzes');
    }

    async getQuiz(id) {
        return this.request(`/materials/quizzes/${id}`);
    }

    async submitQuiz(quizId, answers) {
        return this.request(`/materials/quizzes/${quizId}/submit`, {
            method: 'POST',
            body: JSON.stringify({ answers }),
        });
    }

    // Flashcards endpoints
    async getFlashcards(materialId) {
        return this.request(`/materials/${materialId}/flashcards`);
    }

    // Progress endpoints
    async getStudySessions() {
        return this.request('/progress/sessions');
    }

    async createStudySession(data) {
        return this.request('/progress/sessions', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async getStudyGoals() {
        return this.request('/progress/goals');
    }

    async createStudyGoal(data) {
        return this.request('/progress/goals', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async updateStudyGoal(id, data) {
        return this.request(`/progress/goals/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async getAnalytics() {
        return this.request('/progress/stats');
    }
    
    async getStats(days = 30) {
        return this.request(`/progress/stats?days=${days}`);
    }
}

export const api = new APIClient();

import { state } from './state.js';

class Router {
    constructor() {
        this.routes = new Map();
        this.currentRoute = null;
        this.beforeNavigateHooks = [];
        
        window.addEventListener('popstate', () => this.handleRoute());
        document.addEventListener('click', (e) => this.handleLinkClick(e));
    }

    register(path, handler) {
        this.routes.set(path, handler);
    }

    beforeNavigate(hook) {
        this.beforeNavigateHooks.push(hook);
    }

    handleLinkClick(e) {
        const link = e.target.closest('a[data-link]');
        if (!link) return;

        e.preventDefault();
        this.navigate(link.getAttribute('href'));
    }

    async navigate(path) {
        // Run before navigate hooks
        for (const hook of this.beforeNavigateHooks) {
            const result = await hook(path);
            if (result === false) return; // Cancel navigation
        }

        window.history.pushState({}, '', path);
        await this.handleRoute();
    }

    async handleRoute() {
        const path = window.location.pathname;
        
        // Find matching route
        let matchedRoute = null;
        let params = {};

        for (const [routePath, handler] of this.routes) {
            const match = this.matchRoute(routePath, path);
            if (match) {
                matchedRoute = handler;
                params = match;
                break;
            }
        }

        // Handle 404
        if (!matchedRoute) {
            matchedRoute = this.routes.get('/404') || (() => '<h1>404 Not Found</h1>');
        }

        this.currentRoute = path;
        
        // Execute route handler
        try {
            const content = await matchedRoute(params);
            this.render(content);
        } catch (error) {
            console.error('[v0] Route handler error:', error);
            this.render('<div class="container"><h1>Error loading page</h1></div>');
        }
    }

    matchRoute(routePath, path) {
        const routeParts = routePath.split('/').filter(Boolean);
        const pathParts = path.split('/').filter(Boolean);

        if (routeParts.length !== pathParts.length) {
            return null;
        }

        const params = {};

        for (let i = 0; i < routeParts.length; i++) {
            if (routeParts[i].startsWith(':')) {
                const paramName = routeParts[i].slice(1);
                params[paramName] = pathParts[i];
            } else if (routeParts[i] !== pathParts[i]) {
                return null;
            }
        }

        return params;
    }

    render(content) {
        const app = document.getElementById('app');
        app.innerHTML = content;
    }

    getCurrentPath() {
        return window.location.pathname;
    }
}

export const router = new Router();

class State {
    constructor() {
        this.data = {
            user: null,
            isAuthenticated: false,
            materials: [],
            currentMaterial: null,
        };
        this.listeners = new Map();
    }

    get(key) {
        return this.data[key];
    }

    set(key, value) {
        this.data[key] = value;
        this.notify(key, value);
    }

    subscribe(key, callback) {
        if (!this.listeners.has(key)) {
            this.listeners.set(key, []);
        }
        this.listeners.get(key).push(callback);

        // Return unsubscribe function
        return () => {
            const callbacks = this.listeners.get(key);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        };
    }

    notify(key, value) {
        const callbacks = this.listeners.get(key);
        if (callbacks) {
            callbacks.forEach(callback => callback(value));
        }
    }

    setUser(user) {
        this.set('user', user);
        this.set('isAuthenticated', !!user);
    }

    clearUser() {
        this.set('user', null);
        this.set('isAuthenticated', false);
    }
}

export const state = new State();

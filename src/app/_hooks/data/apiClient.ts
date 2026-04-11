/**
 * Centralized API client for data layer (queries/data)
 * All API calls from hooks and data modules should use this client.
 */

interface ApiClientOptions extends RequestInit {
    skipAuthCheck?: boolean; // Skip automatic logout on 401 errors
}

/**
 * Extracts a human-readable message from an API error response body.
 *
 * Backend routes return a grab-bag of shapes: `{ error: '...' }`, `{ message: '...' }`,
 * or the generic Express error middleware's `{ success: false, error: '...' }`.
 * We type-guard each field so a non-string payload (e.g. `errors: string[]` or a
 * nested object) can't leak `[object Object]` into the toast/UI.
 */
function extractApiErrorMessage(data: unknown): string {
    if (typeof data === 'object' && data !== null) {
        const maybeRecord = data as Record<string, unknown>;
        if (typeof maybeRecord.error === 'string' && maybeRecord.error.length > 0) {
            return maybeRecord.error;
        }
        if (typeof maybeRecord.message === 'string' && maybeRecord.message.length > 0) {
            return maybeRecord.message;
        }
    }
    return 'Unknown error';
}

class ApiClient {
    private baseUrl: string;

    constructor() {
        this.baseUrl = process.env.NEXT_PUBLIC_ROOT_URL || '';
    }

    async request<T = unknown>(endpoint: string, options: ApiClientOptions = {}): Promise<T> {
        const { skipAuthCheck = false, ...fetchOptions } = options;

        try {
            const response = await fetch(`${this.baseUrl}${endpoint}`, {
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                    ...fetchOptions.headers,
                },
                ...fetchOptions,
            });

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 401 && !skipAuthCheck) {
                    console.log('API returned 401 - triggering logout');
                    this.handleAuthError();
                    throw new Error('Authentication failed. Please sign in again.');
                }
                throw new Error(extractApiErrorMessage(data));
            }

            return data;
        } catch (error: unknown) {
            if (error instanceof Error && error.message && error.message.includes('Authentication failed')) {
                throw error;
            }

            if (error instanceof Error && error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error('Network error. Please check your connection.');
            }

            throw error;
        }
    }

    private handleAuthError() {
        if (typeof window !== 'undefined' && window.__handleAuthError) {
            window.__handleAuthError();
        } else {
            console.warn('Auth error handler not set. Please ensure UserProvider is initialized.');
        }
    }

    async get<T = unknown>(endpoint: string, options: ApiClientOptions = {}): Promise<T> {
        return this.request<T>(endpoint, { ...options, method: 'GET' });
    }

    async post<T = unknown>(endpoint: string, body?: unknown, options: ApiClientOptions = {}): Promise<T> {
        return this.request<T>(endpoint, {
            ...options,
            method: 'POST',
            body: body ? JSON.stringify(body) : undefined,
        });
    }

    async put<T = unknown>(endpoint: string, body?: unknown, options: ApiClientOptions = {}): Promise<T> {
        return this.request<T>(endpoint, {
            ...options,
            method: 'PUT',
            body: body ? JSON.stringify(body) : undefined,
        });
    }

    async delete<T = unknown>(endpoint: string, options: ApiClientOptions = {}): Promise<T> {
        return this.request<T>(endpoint, { ...options, method: 'DELETE' });
    }
}

export const apiClient = new ApiClient();

declare global {
    interface Window {
        __handleAuthError?: () => void;
    }
}

export { ApiClient };


/**
 * Centralized API client that handles authentication errors globally
 * All API calls should use this utility instead of direct fetch calls
 */

interface ApiClientOptions extends RequestInit {
    skipAuthCheck?: boolean; // Skip automatic logout on 401 errors
}

class ApiClient {
    private baseUrl: string;

    constructor() {
        this.baseUrl = process.env.NEXT_PUBLIC_ROOT_URL || '';
    }

    /**
     * Makes an API request with automatic authentication error handling
     * @param endpoint - API endpoint (without base URL)
     * @param options - Fetch options
     * @returns Promise with the response data
     */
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
                // Handle 401 authentication errors
                if (response.status === 401 && !skipAuthCheck) {
                    console.log('API returned 401 - triggering logout');
                    // Import and call the logout function
                    this.handleAuthError();
                    throw new Error('Authentication failed. Please sign in again.');
                }
                
                // Handle other errors
                const errorMessage = data.message || data.errors || 'Unknown error';
                throw new Error(errorMessage);
            }

            return data;
        } catch (error: unknown) {
            // Re-throw authentication errors as-is
            if (error instanceof Error && error.message && error.message.includes('Authentication failed')) {
                throw error;
            }
            
            // Handle network errors
            if (error instanceof Error && error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error('Network error. Please check your connection.');
            }
            
            throw error;
        }
    }

    /**
     * Handles authentication errors by triggering logout
     * This will be set by the User context
     */
    private handleAuthError() {
        // This will be set by the User context when the app initializes
        if (window.__handleAuthError) {
            window.__handleAuthError();
        } else {
            console.warn('Auth error handler not set. Please ensure UserProvider is initialized.');
        }
    }

    // Convenience methods for common HTTP verbs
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

// Create a singleton instance
export const apiClient = new ApiClient();

// Global type declaration for the auth error handler
declare global {
    interface Window {
        __handleAuthError?: () => void;
    }
}

// Export the class for testing or custom instances
export { ApiClient };

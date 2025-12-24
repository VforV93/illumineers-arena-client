const TERMS_ACCEPTANCE_KEY = 'illumineers_arena_terms_acceptance';
const TERMS_EXPIRATION_DAYS = 7;

interface TermsAcceptanceData {
    accepted: boolean;
    acceptedDate: number; // timestamp
}

/**
 * Get the Terms of Service acceptance status from cache
 * @returns true if accepted and not expired, false otherwise
 */
export const getTermsAcceptance = (): boolean => {
    if (typeof window === 'undefined') return false;

    try {
        const cached = localStorage.getItem(TERMS_ACCEPTANCE_KEY);
        if (!cached) return false;

        const data: TermsAcceptanceData = JSON.parse(cached);
        
        if (!data.accepted || !data.acceptedDate) return false;

        // Check if expired (7 days)
        const expirationTime = data.acceptedDate + (TERMS_EXPIRATION_DAYS * 24 * 60 * 60 * 1000);
        const now = Date.now();

        if (now > expirationTime) {
            // Expired, remove from cache
            localStorage.removeItem(TERMS_ACCEPTANCE_KEY);
            return false;
        }

        return true;
    } catch (error) {
        console.error('Error reading terms acceptance from cache:', error);
        return false;
    }
};

/**
 * Store Terms of Service acceptance in cache with expiration date
 */
export const setTermsAcceptance = (): void => {
    if (typeof window === 'undefined') return;

    try {
        const data: TermsAcceptanceData = {
            accepted: true,
            acceptedDate: Date.now(),
        };
        localStorage.setItem(TERMS_ACCEPTANCE_KEY, JSON.stringify(data));
    } catch (error) {
        console.error('Error storing terms acceptance in cache:', error);
    }
};

/**
 * Clear Terms of Service acceptance from cache
 */
export const clearTermsAcceptance = (): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(TERMS_ACCEPTANCE_KEY);
};


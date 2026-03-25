'use client';

import { useEffect } from 'react';

const ServiceWorkerRegistration = () => {
    useEffect(() => {
        if (typeof window === 'undefined') return;

        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker
                    .register('/sw.js')
                    .catch((error) => {
                        // eslint-disable-next-line no-console
                        console.error('Service worker registration failed', error);
                    });
            });
        }
    }, []);

    return null;
};

export default ServiceWorkerRegistration;


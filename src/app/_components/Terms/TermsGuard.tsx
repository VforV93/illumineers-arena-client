'use client';
import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import TermsAcceptanceModal from './TermsAcceptanceModal';
import { getTermsAcceptance } from '@/app/_utils/termsCache';

interface TermsGuardProps {
    children: React.ReactNode;
}

const TermsGuard: React.FC<TermsGuardProps> = ({ children }) => {
    const [showModal, setShowModal] = useState(false);
    const [isChecking, setIsChecking] = useState(true);
    const pathname = usePathname();

    useEffect(() => {
        // Don't show modal on auth pages or Terms page
        if (pathname?.startsWith('/auth')) {
            setIsChecking(false);
            return;
        }

        // Check Terms acceptance
        const accepted = getTermsAcceptance();
        setShowModal(!accepted);
        setIsChecking(false);
    }, [pathname]);

    const handleAccept = () => {
        setShowModal(false);
    };

    // Show nothing while checking (prevents flash)
    if (isChecking) {
        return null;
    }

    return (
        <>
            {showModal && (
                <TermsAcceptanceModal
                    open={showModal}
                    onAccept={handleAccept}
                />
            )}
            {!showModal && children}
        </>
    );
};

export default TermsGuard;


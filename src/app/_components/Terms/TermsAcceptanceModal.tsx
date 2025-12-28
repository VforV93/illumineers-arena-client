'use client';
import React, { useState, useRef, useEffect } from 'react';
import { Box, Typography, Modal, Divider } from '@mui/material';
import PreferenceButton from '@/app/_components/_sharedcomponents/Preferences/_subComponents/PreferenceButton';
import TermsContent from './TermsContent';
import { setTermsAcceptance } from '@/app/_utils/termsCache';

interface TermsAcceptanceModalProps {
    open: boolean;
    onAccept: () => void;
}

const TermsAcceptanceModal: React.FC<TermsAcceptanceModalProps> = ({ open, onAccept }) => {
    const [canAccept, setCanAccept] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(undefined);

    const checkScrollPosition = () => {
        if (!scrollRef.current) return;

        const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
        // Check if scrolled to bottom (with 10px threshold for rounding)
        const isAtBottom = scrollHeight - scrollTop - clientHeight <= 10;
        setCanAccept(isAtBottom);
    };

    useEffect(() => {
        if (open) {
            // Check scroll position after a short delay to ensure content is rendered
            const timer = setTimeout(() => {
                checkScrollPosition();
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [open]);

    const handleAccept = () => {
        if (canAccept) {
            setTermsAcceptance();
            onAccept();
        }
    };

    const styles = {
        modal: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
        },
        backdrop: {
             backgroundColor: 'transparent',
        },
        modalContent: {
            position: 'relative' as const,
            width: 'min(90vw, 1000px)',
            maxHeight: '90vh',
            backgroundColor: '#00000080',
            backdropFilter: 'blur(6px)',
            borderRadius: '18px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
            color: 'white',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column' as const,
            outline: 'none',
        },
        titleContainer: {
            display: 'flex',
            flexDirection: 'row' as const,
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
        },
        titleText: {
            margin: '0 auto',
            lineHeight: 1,
            display: 'flex',
        },
        scrollContainer: {
            flex: 1,
            minHeight: 0,
            marginBottom: '24px',
        },
        footer: {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            paddingTop: '16px',
            borderTop: '1px solid rgba(255, 255, 255, 0.2)',
        },
        acceptButton: {
            minWidth: '200px',
        },
        scrollHint: {
            textAlign: 'center' as const,
            color: 'rgba(255, 255, 255, 0.7)',
            fontSize: '0.875rem',
            marginTop: '8px',
            fontStyle: 'italic',
        },
    };

    return (
        <Modal
            open={open}
            sx={styles.modal}
            disableEscapeKeyDown
            disableAutoFocus
            BackdropProps={{
                sx: styles.backdrop,
            }}
        >
            <Box sx={styles.modalContent}>
                <Box sx={styles.titleContainer}>
                    <Typography variant="h1" sx={styles.titleText}>
                        Terms of Service
                    </Typography>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Box sx={styles.scrollContainer}>
                    <TermsContent
                        scrollable={true}
                        scrollRef={scrollRef as React.RefObject<HTMLDivElement>}
                        onScroll={checkScrollPosition}
                    />
                </Box>
                <Box sx={styles.footer}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                        <PreferenceButton
                            variant="standard"
                            text="I Accept"
                            buttonFnc={handleAccept}
                            disabled={!canAccept}
                            sx={styles.acceptButton}
                        />
                    </Box>
                </Box>
            </Box>
        </Modal>
    );
};

export default TermsAcceptanceModal;


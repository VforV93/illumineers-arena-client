'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/app/_components/ui/dialog';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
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
        const isAtBottom = scrollHeight - scrollTop - clientHeight <= 10;
        setCanAccept(isAtBottom);
    };

    useEffect(() => {
        if (open) {
            const timer = setTimeout(() => checkScrollPosition(), 100);
            return () => clearTimeout(timer);
        }
    }, [open]);

    const handleAccept = () => {
        if (canAccept) {
            setTermsAcceptance();
            onAccept();
        }
    };

    return (
        <Dialog open={open} onOpenChange={() => {}}>
            <DialogContent
                className="
                    w-[min(95vw,1000px)] max-w-[calc(100vw-2rem)]
                    max-h-[min(90vh,100dvh)]
                    flex flex-col gap-0 p-0
                    rounded-none border-0 shadow-none
                    sm:rounded-xl sm:border sm:shadow-xl
                    bg-card text-card-foreground
                    overflow-hidden
                "
                onInteractOutside={(e) => e.preventDefault()}
                onEscapeKeyDown={(e) => e.preventDefault()}
            >
                <DialogHeader className="p-4 pb-0 sm:p-6 sm:pb-0 text-center sm:text-left shrink-0">
                    <DialogTitle className="text-xl font-semibold text-foreground m-0 sm:text-2xl">
                        Terms of Service
                    </DialogTitle>
                    <DialogDescription className="sr-only">
                        Scroll through the full terms, then accept to continue.
                    </DialogDescription>
                </DialogHeader>
                <div className="my-3 border-t border-border mx-4 sm:my-4 sm:mx-6 shrink-0" />
                <div className="flex-1 min-h-0 mb-4 mx-4 overflow-hidden flex flex-col sm:mb-6 sm:mx-6">
                    <TermsContent
                        scrollable={true}
                        scrollRef={scrollRef as React.RefObject<HTMLDivElement>}
                        onScroll={checkScrollPosition}
                    />
                </div>
                <DialogFooter
                    className="
                        flex justify-center items-center gap-2
                        pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]
                        border-t border-border px-4 sm:px-6
                        shrink-0
                    "
                >
                    <AppButton
                        onClick={handleAccept}
                        disabled={!canAccept}
                        className="w-full min-h-11 sm:w-auto sm:min-w-[200px]"
                    >
                        I Accept
                    </AppButton>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default TermsAcceptanceModal;


'use client';

import React from 'react';
import parse from 'html-react-parser';
import { setWelcomeUpdateMessage } from '@/app/_hooks/data/users';
import { articles } from '@/app/_constants/mockData';
import { AppDialog } from '@/app/_components/ui/AppDialog/AppDialog';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

const latestArticle = articles[0];

interface WhatsNewPopupProps {
    open: boolean;
    onClose: () => void;
}

const WhatsNewPopup: React.FC<WhatsNewPopupProps> = ({ open, onClose }) => {
    const handleClose = async () => {
        await setWelcomeUpdateMessage();
        onClose();
    };

    return (
        <AppDialog
            open={open}
            // Keep the dialog non-dismissable via backdrop / ESC;
            // closing is controlled via the explicit action.
            onOpenChange={() => {}}
            title={latestArticle.title}
            className="max-h-[90vh] grid grid-rows-[auto_1fr_auto]"
            footer={
                <div className="flex justify-end">
                    <AppButton type="button" onClick={handleClose}>
                        Got it!
                    </AppButton>
                </div>
            }
        >
            <div className="min-h-0 overflow-y-auto space-y-4 pt-2 text-sm text-muted-foreground">
                {latestArticle.image && (
                    <img
                        src={latestArticle.image}
                        alt={latestArticle.imageAlt ?? ''}
                        className="rounded-lg max-h-48 w-full object-cover"
                    />
                )}
                <div className="flex justify-end text-muted-foreground">{latestArticle.date}</div>
                <div className="text-foreground news-content [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4">
                    {parse(latestArticle.content)}
                </div>
            </div>
        </AppDialog>
    );
};

export default WhatsNewPopup;
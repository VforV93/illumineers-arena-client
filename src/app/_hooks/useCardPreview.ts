import { useState, useRef, useCallback } from 'react';
import { PopoverOrigin } from '@mui/material';

interface UseCardPreviewOptions {
    hoverDelay?: number;
    defaultAnchorOrigin?: PopoverOrigin;
    defaultTransformOrigin?: PopoverOrigin;
}

interface UseCardPreviewReturn {
    anchorElement: HTMLElement | null;
    open: boolean;
    previewImage: string | null;
    handlePreviewOpen: (event: React.MouseEvent<HTMLElement>, imageUrl?: string) => void;
    handlePreviewOpenElement: (element: HTMLElement, imageUrl?: string) => void;
    handlePreviewClose: () => void;
    setPreviewImage: (image: string | null) => void;
    popoverConfig: () => { anchorOrigin: PopoverOrigin; transformOrigin: PopoverOrigin };
}

export const useCardPreview = (options: UseCardPreviewOptions = {}): UseCardPreviewReturn => {
    const {
        hoverDelay = 200,
        defaultAnchorOrigin = { vertical: 'bottom', horizontal: 'right' },
        defaultTransformOrigin = { vertical: 'top', horizontal: 'left' }
    } = options;

    const [anchorElement, setAnchorElement] = useState<HTMLElement | null>(null);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const hoverTimeout = useRef<number | undefined>(undefined);

    const open = Boolean(anchorElement);

    const handlePreviewOpen = useCallback((event: React.MouseEvent<HTMLElement>, imageUrl?: string) => {
        const target = event.currentTarget;

        // Clear any existing timeout
        clearTimeout(hoverTimeout.current);

        hoverTimeout.current = window.setTimeout(() => {
            setAnchorElement(target);
            if (imageUrl) {
                setPreviewImage(imageUrl);
            }
        }, hoverDelay);
    }, [hoverDelay]);

    const handlePreviewOpenElement = useCallback((element: HTMLElement, imageUrl?: string) => {
        clearTimeout(hoverTimeout.current);
        setAnchorElement(element);
        if (imageUrl) {
            setPreviewImage(imageUrl);
        }
    }, []);

    const handlePreviewClose = useCallback(() => {
        clearTimeout(hoverTimeout.current);
        setAnchorElement(null);
        setPreviewImage(null);
    }, []);

    const popoverConfig = useCallback((): { anchorOrigin: PopoverOrigin; transformOrigin: PopoverOrigin } => {
        return {
            anchorOrigin: defaultAnchorOrigin,
            transformOrigin: defaultTransformOrigin
        };
    }, [defaultAnchorOrigin, defaultTransformOrigin]);

    return {
        anchorElement,
        open,
        previewImage,
        handlePreviewOpen,
        handlePreviewOpenElement,
        handlePreviewClose,
        setPreviewImage,
        popoverConfig
    };
};

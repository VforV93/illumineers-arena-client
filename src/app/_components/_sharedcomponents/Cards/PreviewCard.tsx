import React from 'react';
import PreviewCardWithVariant from './PreviewCardWithVariant';

interface PreviewCardProps {
    type: string;
    count: number;
    url: string;
    notImplemented?: boolean;
    isNew?: boolean;
    size?: 'sm' | 'md';
    /** Overrides width from `size` (e.g. `w-20 md:w-28` for responsive card size). */
    containerClassName?: string;
    inkColors?: string[];
}

/**
 * PreviewCard - A simplified wrapper around PreviewCardWithVariant without variant functionality.
 * This component maintains backward compatibility while using the unified implementation.
 */
const PreviewCard: React.FC<PreviewCardProps> = (props) => {
    return <PreviewCardWithVariant {...props} />;
};

export default PreviewCard;


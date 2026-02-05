import React from 'react';
import PreviewCardWithVariant from './PreviewCardWithVariant';

interface PreviewCardProps {
    type: string;
    count: number;
    url: string;
    cardId?: string;
    notImplemented?: boolean;
    isEditMode?: boolean;
    onRemoveCard?: (cardId: string) => void;
    onIncrementCard?: (cardId: string) => void;
    onDecrementCard?: (cardId: string) => void;
}

/**
 * PreviewCard - A simplified wrapper around PreviewCardWithVariant without variant functionality.
 * This component maintains backward compatibility while using the unified implementation.
 */
const PreviewCard: React.FC<PreviewCardProps> = (props) => {
    return <PreviewCardWithVariant {...props} />;
};

export default PreviewCard;


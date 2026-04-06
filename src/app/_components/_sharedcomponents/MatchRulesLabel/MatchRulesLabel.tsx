import React from 'react';

type MatchRulesLabelVariant = 'quick' | 'lobby';

interface MatchRulesLabelProps {
    variant: MatchRulesLabelVariant;
}

const MatchRulesLabel: React.FC<MatchRulesLabelProps> = ({ variant }) => {
    if (variant === 'quick') {
        return (
            <p className="text-xs text-muted-foreground leading-snug">
                Quick fun match against a randomly selected opponent. These games are{' '}
                <b>casual only</b> and do not affect your ranking.
            </p>
        );
    }

    return (
        <p className="text-xs text-muted-foreground leading-snug">
            Create a private lobby and share the link with a friend to play together.
            These games are <b>casual only</b> and do not affect your ranking and have no game timer.
        </p>
    );
};

export default MatchRulesLabel;


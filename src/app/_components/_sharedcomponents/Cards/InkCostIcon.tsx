import React from 'react';
import { lorcanaNumberFont } from '@/app/lorcanaNumberFont';

interface InkCostIconProps {
    cost: number;
    inkable: boolean;
    className?: string;
}

const InkCostIcon: React.FC<InkCostIconProps> = ({ cost, inkable, className }) => {
    const src = inkable ? '/lorcana/game/inkable.svg' : '/lorcana/game/not_inkable.svg';

    return (
        <div
            className={`text-center text-xs leading-9 size-9 mx-0.5 inline-block bg-center bg-black border rounded-full bg-no-repeat bg-contain ${className ?? ''}`}
            style={{
                backgroundImage: `url("${src}")`,
                fontFamily: lorcanaNumberFont.style.fontFamily,
            }}
        >
            {cost}
        </div>
    );
};

export default InkCostIcon;

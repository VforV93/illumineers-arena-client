import React from 'react';
import { lorcanaNumberFont } from '@/app/lorcanaNumberFont';

interface InkCostIconProps {
    cost: number;
    printedCost?: number;
    inkable: boolean;
    className?: string;
}

const InkCostIcon: React.FC<InkCostIconProps> = ({ cost, printedCost, inkable, className }) => {
    const src = inkable ? '/lorcana/game/inkable.svg' : '/lorcana/game/not_inkable.svg';
    const printed = printedCost ?? cost;
    const costDiffers = cost !== printed;
    const costClassName = costDiffers
        ? cost < printed
            ? 'text-emerald-300'
            : 'text-amber-300'
        : 'text-white';

    return (
        <div
            className={`flex items-center justify-center text-xs leading-none size-9 mx-0.5 inline-flex bg-center bg-black border rounded-full bg-no-repeat bg-contain ${className ?? ''}`}
            style={{
                backgroundImage: `url("${src}")`,
                fontFamily: lorcanaNumberFont.style.fontFamily,
            }}
        >
            <span className={`relative ${costClassName}`}>{cost}</span>
        </div>
    );
};

export default InkCostIcon;

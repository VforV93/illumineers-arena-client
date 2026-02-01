'use client';

import { useState, useRef } from 'react';

export interface DistributionEntry {
    uuid: string;
    amount: number;
}

export interface IDistributionPromptData {
    type: string;
    valueDistribution: DistributionEntry[];
}

export interface IUIDistributionPromptData {
    amount: number;
    type: string;
    canChooseNoTargets?: boolean;
    canDistributeLess?: boolean;
    isIndirectDamage?: boolean;
    maxTargets?: number | null;
    maxPerTarget?: number | null;
}

export function useDistributionPrompt() {
    const [distributionPromptData, setDistributionPromptData] = useState<IDistributionPromptData | null>(null);
    const distributionPromptDataRef = useRef<IDistributionPromptData | null>(null);

    const setDistributionPrompt = (uuid: string, amount: number, promptData: IUIDistributionPromptData): void => {
        const totalAmount = promptData.amount;
        const maxPerTarget = promptData.maxPerTarget ?? null;

        setDistributionPromptData((prevData) => {
            if (!prevData) return null;
            const targets = prevData.valueDistribution;
            const currentTotal = targets.reduce((sum, item) => sum + item.amount, 0);
            const currentTargetAmount = targets.find((item) => item.uuid === uuid)?.amount ?? 0;
            const nextTargetAmount = currentTargetAmount + amount;

            const exceedsTotal = amount > 0 && currentTotal + amount > totalAmount;
            const exceedsPerTarget = amount > 0 && maxPerTarget != null && nextTargetAmount > maxPerTarget;
            const belowZero = amount < 0 && currentTargetAmount <= 0;

            if (exceedsTotal || exceedsPerTarget || belowZero) return prevData;

            const clampedNextAmount = Math.max(0, nextTargetAmount);

            const newTargetData = targets.map(item =>
                item.uuid === uuid ? { ...item, amount: clampedNextAmount } : item
            ).filter(item => item.amount > 0);

            if (!targets.some(item => item.uuid === uuid) && clampedNextAmount > 0) {
                newTargetData.push({ uuid, amount: clampedNextAmount });
            }

            const updatedStateData = { ...prevData, valueDistribution: newTargetData }
            distributionPromptDataRef.current = updatedStateData;

            return updatedStateData;
        });
    }

    const initDistributionPrompt = (promptData: IUIDistributionPromptData) => {
        if (distributionPromptDataRef.current) {
            setDistributionPromptData(distributionPromptDataRef.current);
        } else {
            setDistributionPromptData({ type: promptData.type, valueDistribution: [] });
        }
    }

    const clearDistributionPrompt = () => {
        setDistributionPromptData(null);
        distributionPromptDataRef.current = null;
    }

    return { distributionPromptData, setDistributionPrompt, clearDistributionPrompt, initDistributionPrompt };
}

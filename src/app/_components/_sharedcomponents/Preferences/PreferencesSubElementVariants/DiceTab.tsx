'use client';

import React, { useMemo, useState } from 'react';
import Dice from '@/app/_components/ui/Dice';
import { useUser } from '@/app/_contexts/User.context';
import { useChangeDiceMutation } from '@/app/_hooks/queries';
import { useQueryClient } from '@tanstack/react-query';
import { USER_QUERY_KEYS } from '@/app/_hooks/queries/queryKeys';
import { isCardBacksAvailable, Role } from '@/app/_utils/roleUtils';
import UpgradeButton from '@/app/_components/_sharedcomponents/UpgradeButton';
import {
    DICE_STYLE_OPTIONS,
    diceCustomizationToDiceProps,
    normalizeDiceCustomization,
    type DiceCustomization,
} from '@/app/_constants/diceCustomization';

function diceBackgroundKey(bg: string[]): string {
    return bg.join('|');
}

function diceEqual(a: DiceCustomization | undefined, b: DiceCustomization): boolean {
    if (!a) return false;
    return (
        a.number === b.number &&
        a.colorNumber === b.colorNumber &&
        a.colorBackground.length === b.colorBackground.length &&
        a.colorBackground.every((c, i) => c === b.colorBackground[i]) &&
        (a.customSix ?? '') === (b.customSix ?? '')
    );
}

type DiceTabContentProps = {
    savedDice: DiceCustomization;
};

function DiceTabContent({ savedDice }: DiceTabContentProps) {
    const { user, updateDice } = useUser();
    const queryClient = useQueryClient();
    const { mutateAsync: changeDice } = useChangeDiceMutation();
    const [previewDice, setPreviewDice] = useState<DiceCustomization>(() => normalizeDiceCustomization(savedDice));

    const previewProps = useMemo(() => diceCustomizationToDiceProps(previewDice), [previewDice]);

    const diceStylesAvailable = isCardBacksAvailable(user?.role);

    const applyDiceStyle = async (next: DiceCustomization) => {
        setPreviewDice({ ...next });
        try {
            const fromServer = await changeDice({ dice: next });
            updateDice(fromServer);
            await queryClient.invalidateQueries({ queryKey: USER_QUERY_KEYS.DETAIL });
        } catch (error) {
            console.error('Error changing dice:', error);
        }
    };

    const handlePickStyle = (option: DiceCustomization, index: number) => {
        if (index > 0 && !diceStylesAvailable) return;
        void applyDiceStyle(option);
    };

    return (
        <>
            <h2 className="mb-2 text-lg font-semibold">Dice</h2>
            <hr className="mb-5 border-border" />
            {user && user.role === Role.Common && (
                <div className="mb-6 p-4 rounded-lg bg-muted/80 flex justify-between items-center gap-4 flex-wrap">
                    <p className="text-sm text-foreground max-w-[28rem]">
                        Dice customization is available for <strong>Legendary</strong> and higher roles.
                        Upgrade to unlock all styles and support the project.
                    </p>
                    <UpgradeButton />
                </div>
            )}

            <div className="flex flex-col items-center gap-6 mb-8">
                <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-2">Preview — click the die to roll</p>
                    <div className="flex flex-col items-center pt-4 h-40">
                        <Dice
                            key={`${previewDice.number}-${previewDice.colorNumber}-${diceBackgroundKey(previewDice.colorBackground)}-${previewDice.customSix ?? ''}`}
                            size={140}
                            defaultValue={6}
                            rollingTime={900}
                            // numberFontSize="2.5rem"
                            {...previewProps}
                        />
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap justify-center gap-x-3 gap-y-4 mb-6">
                {DICE_STYLE_OPTIONS.map((opt, index) => {
                    const selected = diceEqual(savedDice, opt.dice);
                    const disabled = index > 0 && !diceStylesAvailable;
                    const thumbProps = diceCustomizationToDiceProps(opt.dice);
                    return (
                        <button
                            key={opt.label}
                            type="button"
                            disabled={disabled}
                            onClick={() => handlePickStyle(opt.dice, index)}
                            className={`
                                flex flex-col items-center gap-1.5 p-5 w-36 h-36 rounded-xl border-2 transition-colors overflow-visible
                                ${selected ? 'border-primary bg-primary/5' : 'border-border bg-muted/30'}
                                ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-primary/60 cursor-pointer'}
                            `}
                        >
                            <Dice
                                size={52}
                                defaultValue={6}
                                triggers={[]}
                                presentation="showcase"
                                numberFontSize="2rem"
                                {...thumbProps}
                            />
                            <span className="text-xs font-medium text-foreground max-w-[5.5rem] text-center leading-tight pt-4">
                                {opt.label}
                            </span>
                        </button>
                    );
                })}
            </div>
        </>
    );
}

function DiceTab() {
    const { user } = useUser();
    const savedDice = normalizeDiceCustomization(user?.preferences?.dice);
    const savedSyncKey = `${savedDice.number}-${savedDice.colorNumber}-${diceBackgroundKey(savedDice.colorBackground)}-${savedDice.customSix ?? ''}`;
    return <DiceTabContent key={savedSyncKey} savedDice={savedDice} />;
}

export default DiceTab;

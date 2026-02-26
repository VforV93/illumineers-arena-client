'use client';

import React, { useState, useEffect } from 'react';
import PreferenceOption from '@/app/_components/_sharedcomponents/Preferences/_subComponents/PreferenceOption';
import VolumeSlider from '@/app/_components/_sharedcomponents/Preferences/_subComponents/VolumeSlider';
import { useUser } from '@/app/_contexts/User.context';
import { loadPreferencesFromLocalStorage } from '@/app/_utils/localStorageUtils';
import { ISoundPreferences, LocalStoragePreferences } from '@/app/_contexts/UserTypes';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { savePreferencesGeneric } from '@/app/_utils/genericPreferenceFunctions';
import { useSoundHandler } from '@/app/_hooks/useSoundHandler';
import { cn } from '@/lib/utils';

interface SoundOptionsTabProps {
    setHasNewChanges?: React.Dispatch<React.SetStateAction<boolean>>;
}

enum SaveStatus {
    NoChange = 'NoChange',
    Success = 'Success',
    Error = 'Error',
}

function SoundOptionsTab({ setHasNewChanges }: SoundOptionsTabProps) {
    const { user } = useUser();
    const {
        saveVolumeToLocalStorage,
        getVolumeFromLocalStorage,
        getPreferences,
    } = useSoundHandler();

    const [soundPreferences, setSoundPreferences] =
        useState<LocalStoragePreferences['sound']>(() => getPreferences().sound);
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<SaveStatus>(SaveStatus.NoChange);
    const [saveMessage, setSaveMessage] = useState<string | undefined>();
    const [hasChanges, setHasChanges] = useState(false);
    const [volume, setVolume] = useState(() =>
        Math.round(getVolumeFromLocalStorage() * 100)
    );
    const [originalPreferences, setOriginalPreferences] =
        useState<LocalStoragePreferences['sound']>(undefined);

    const tempAudio = new Audio('/audio/wow.wav');

    const handleVolumeChangeCommitted = (value: number) => {
        const volumeLevel = value / 100;
        try {
            tempAudio.volume = volumeLevel;
            tempAudio.currentTime = 0;
            tempAudio.play().catch(() => {});
            saveVolumeToLocalStorage(volumeLevel);
        } catch {
            // ignore
        }
    };

    useEffect(() => {
        const localPreferences = loadPreferencesFromLocalStorage();
        setSoundPreferences(localPreferences.sound!);
        setOriginalPreferences(localPreferences.sound!);
    }, [user]);

    useEffect(() => {
        if (!originalPreferences) return;
        const hasUnsavedChanges =
            JSON.stringify(soundPreferences) !==
                JSON.stringify(originalPreferences) ||
            volume !== Math.round(getVolumeFromLocalStorage() * 100);
        setHasChanges(hasUnsavedChanges);
        setHasNewChanges?.(hasUnsavedChanges);
    }, [soundPreferences, originalPreferences, volume]);

    const handlePreferenceChange = <T extends keyof ISoundPreferences>(
        key: T,
        value: ISoundPreferences[T]
    ) => {
        setSoundPreferences((prev) => ({ ...prev, [key]: value }));
        setSaveStatus(SaveStatus.NoChange);
    };

    const handleSavePreferences = async () => {
        setIsSaving(true);
        setSaveStatus(SaveStatus.NoChange);
        saveVolumeToLocalStorage(volume / 100);
        try {
            savePreferencesGeneric({ sound: soundPreferences });
            setOriginalPreferences(soundPreferences);
            setSaveStatus(SaveStatus.Success);
            setSaveMessage('Sound preferences saved successfully.');
            setTimeout(() => setSaveStatus(SaveStatus.NoChange), 3000);
            setHasChanges(false);
            setHasNewChanges?.(false);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <>
            <section className="mb-14">
                <h2 className="mb-2 text-lg font-semibold">General Sound</h2>
                <hr className="mb-5 border-border" />
                <div className="mb-6">
                    <PreferenceOption
                        option="Mute"
                        optionDescription="Remove all in-game sounds."
                        iconType="mute"
                        onChange={(muted) =>
                            handlePreferenceChange('muteAllSound', muted)
                        }
                        defaultChecked={soundPreferences?.muteAllSound}
                    />
                </div>
                <VolumeSlider
                    label="Game Volume"
                    description="Adjust the volume of all game sounds."
                    defaultValue={volume}
                    onChange={setVolume}
                    onChangeCommitted={handleVolumeChangeCommitted}
                    disabled={soundPreferences?.muteAllSound ?? false}
                />
            </section>

            <section className="mb-14">
                <h2 className="mb-2 text-lg font-semibold">In-game Sound</h2>
                <hr className="mb-5 border-border" />
                {[
                    {
                        key: 'muteCardAndButtonClickSound' as const,
                        option: 'Card & Button Clicks',
                        desc: 'Sound when clicking on cards, buttons and prompts.',
                    },
                    {
                        key: 'muteYourTurn' as const,
                        option: 'Your turn indicator',
                        desc: 'Sound when it is your turn to perform an action.',
                    },
                    {
                        key: 'muteChatSound' as const,
                        option: 'Chat',
                        desc: 'Sound for incoming chat messages.',
                    },
                    {
                        key: 'muteOpponentFoundSound' as const,
                        option: 'Opponent Found',
                        desc: 'Sound when an opponent is found.',
                    },
                    {
                        key: 'muteWinSound' as const,
                        option: 'Win',
                        desc: 'Sound when you win the game.',
                    },
                ].map(({ key, option, desc }) => (
                    <div key={key} className="mb-6">
                        <PreferenceOption
                            option={option}
                            optionDescription={desc}
                            iconType="mute"
                            onChange={(muted) => handlePreferenceChange(key, muted)}
                            defaultChecked={soundPreferences?.[key]}
                            disabled={soundPreferences?.muteAllSound}
                        />
                    </div>
                ))}
            </section>

            <div className="flex justify-start items-center gap-4 mt-8 mb-8 pb-8">
                <AppButton
                    onClick={handleSavePreferences}
                    disabled={!hasChanges || isSaving}
                >
                    Save Changes
                </AppButton>
                {saveStatus === SaveStatus.Success && (
                    <p
                        className={cn(
                            'flex-1 text-sm text-green-600 dark:text-green-400'
                        )}
                        role="status"
                    >
                        {saveMessage}
                    </p>
                )}
                {saveStatus === SaveStatus.Error && (
                    <p className="flex-1 text-sm text-destructive" role="alert">
                        {saveMessage}
                    </p>
                )}
            </div>
        </>
    );
}

export default SoundOptionsTab;

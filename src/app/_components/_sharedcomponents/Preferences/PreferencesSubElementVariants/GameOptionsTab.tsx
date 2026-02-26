'use client';

import React from 'react';
import PreferenceOption from '@/app/_components/_sharedcomponents/Preferences/_subComponents/PreferenceOption';

function GameOptionsTab() {
    return (
        <>
            <section className="mb-14">
                <h2 className="mb-2 text-lg font-semibold">Graphics & Sound</h2>
                <hr className="mb-5 border-border" />
                <PreferenceOption
                    option="Dynamic Scaling (beta)"
                    optionDescription="UI elements adjust dynamically to the viewport."
                />
                <PreferenceOption
                    option="Accesibility Mode"
                    optionDescription="Changes the UI with larger texts, more contrast elements."
                />
                <PreferenceOption
                    option="Mute"
                    optionDescription="Remove all in-game sounds."
                />
            </section>
            <section className="mb-0">
                <h2 className="mb-2 text-lg font-semibold">Options</h2>
                <hr className="mb-5 border-border" />
                <PreferenceOption
                    option="Disable Chat"
                    optionDescription="Text messages with opponent are not allowed."
                />
                <PreferenceOption
                    option="Disable Stats"
                    optionDescription="Game results will not be saved in your profile history."
                />
                <PreferenceOption
                    option="Disable Animations"
                    optionDescription="Improve performance."
                />
                <PreferenceOption
                    option="Enable Caster Mode"
                    optionDescription="Improves the quality of the UI for streaming purposes."
                />
                <PreferenceOption
                    option="Enable Streamer Mode"
                    optionDescription="Improves the quality of the UI for streaming purposes."
                />
            </section>
        </>
    );
}

export default GameOptionsTab;

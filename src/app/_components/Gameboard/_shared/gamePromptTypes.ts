export interface IGamePromptButton {
    command: string;
    arg: string;
    text: string;
    uuid: string;
    disabled?: boolean;
}

export function shouldShowGameTrayPromptButtons(promptState: {
    promptType?: string;
    selectCardMode?: boolean;
}): boolean {
    return (
        promptState.promptType === 'actionWindow' ||
        promptState.promptType === 'ink' ||
        promptState.promptType === 'distributeAmongTargets' ||
        !!promptState.selectCardMode
    );
}

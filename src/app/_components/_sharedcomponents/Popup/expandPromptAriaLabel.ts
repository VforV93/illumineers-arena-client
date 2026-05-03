import type { PopupData } from '@/app/_contexts/Popup.context';

export function expandPromptAriaLabel(popup: PopupData): string {
    if (popup.type === 'leaveGame') {
        return 'Expand leave game dialog';
    }
    return `Expand prompt: ${popup.title}`;
}

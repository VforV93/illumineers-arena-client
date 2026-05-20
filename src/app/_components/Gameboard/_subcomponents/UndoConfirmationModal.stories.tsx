import type { Meta, StoryObj } from '@storybook/react';
import { ThemeProvider, createTheme } from '@mui/material';
import UndoConfirmationModal from './UndoConfirmationModal';

const darkTheme = createTheme({ palette: { mode: 'dark' } });

const meta: Meta<typeof UndoConfirmationModal> = {
    title: 'Gameboard/UndoConfirmationModal',
    component: UndoConfirmationModal,
    decorators: [
        (Story) => (
            <ThemeProvider theme={darkTheme}>
                <div style={{ background: 'rgba(30,30,40,0.95)', width: 600, height: 300, position: 'relative' }}>
                    <Story />
                </div>
            </ThemeProvider>
        ),
    ],
    args: {
        sendGameMessage: (args) => console.log('sendGameMessage', args),
    },
};

export default meta;
type Story = StoryObj<typeof UndoConfirmationModal>;

export const PendingRequest: Story = {
    name: 'Pending Request (Allow / Deny)',
    args: {
        promptState: {
            promptType: 'UndoConfirmation',
            promptUuid: 'undo-uuid-1',
            menuTitle: 'Your opponent would like to undo their previous action',
            buttons: [
                { text: 'Allow', arg: 0, command: 'menuButton', uuid: 'undo-uuid-1' },
                { text: 'Deny', arg: 1, command: 'menuButton', uuid: 'undo-uuid-1' },
            ],
        },
    },
};

export const WithBlockOption: Story = {
    name: 'Repeated Request (Allow / Deny / Deny and Block)',
    args: {
        promptState: {
            promptType: 'UndoConfirmation',
            promptUuid: 'undo-uuid-2',
            menuTitle: 'Your opponent would like to undo their previous action',
            buttons: [
                { text: 'Allow', arg: 0, command: 'menuButton', uuid: 'undo-uuid-2' },
                { text: 'Deny', arg: 1, command: 'menuButton', uuid: 'undo-uuid-2' },
                { text: 'Deny and Block Requests', arg: 2, command: 'menuButton', uuid: 'undo-uuid-2' },
            ],
        },
    },
};

export const NotActive: Story = {
    name: 'Not Active (hidden — wrong promptType)',
    args: {
        promptState: {
            promptType: 'actionWindow',
            promptUuid: 'other-uuid',
            menuTitle: 'Take an action',
            buttons: [],
        },
    },
};

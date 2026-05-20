import type { Meta, StoryObj } from '@storybook/react';
import { ThemeProvider, createTheme } from '@mui/material';
import UndoControls from './UndoControls';
import { QuickUndoAvailableState } from '@/app/_constants/undoTypes';

const darkTheme = createTheme({ palette: { mode: 'dark' } });

const meta: Meta<typeof UndoControls> = {
    title: 'Gameboard/UndoControls',
    component: UndoControls,
    decorators: [
        (Story) => (
            <ThemeProvider theme={darkTheme}>
                <div style={{ background: 'rgba(0,0,0,0.8)', padding: '1rem', width: 256 }}>
                    <Story />
                </div>
            </ThemeProvider>
        ),
    ],
    args: {
        undoEnabled: true,
        winners: [],
        sendGameMessage: (args) => console.log('sendGameMessage', args),
        isSpectator: false,
        playerId: 'storybook-player',
    },
};

export default meta;
type Story = StoryObj<typeof UndoControls>;

export const FreeUndo: Story = {
    name: 'Free Undo Available',
    args: {
        snapshotData: {
            quickSnapshotAvailable: QuickUndoAvailableState.FreeUndoAvailable,
            actionSnapshots: 2,
            actionPhaseSnapshots: 1,
            readyPhaseSnapshots: 1,
            startOfCurrentAction: true,
        },
    },
};

export const RequestUndo: Story = {
    name: 'Request Undo Available',
    args: {
        snapshotData: {
            quickSnapshotAvailable: QuickUndoAvailableState.RequestUndoAvailable,
            actionSnapshots: 1,
            actionPhaseSnapshots: 0,
            readyPhaseSnapshots: 0,
            startOfCurrentAction: false,
        },
    },
};

export const WaitingForConfirmation: Story = {
    name: 'Waiting for Opponent Confirmation',
    args: {
        snapshotData: {
            quickSnapshotAvailable: QuickUndoAvailableState.WaitingForConfirmation,
            actionSnapshots: 1,
            actionPhaseSnapshots: 0,
            readyPhaseSnapshots: 0,
            startOfCurrentAction: false,
        },
    },
};

export const NoSnapshot: Story = {
    name: 'No Snapshot Available (hidden)',
    args: {
        snapshotData: {
            quickSnapshotAvailable: QuickUndoAvailableState.NoSnapshotAvailable,
            actionSnapshots: 0,
            actionPhaseSnapshots: 0,
            readyPhaseSnapshots: 0,
            startOfCurrentAction: false,
        },
    },
};

export const UndoDisabled: Story = {
    name: 'Undo Disabled (hidden)',
    args: {
        undoEnabled: false,
        snapshotData: null,
    },
};

export const GameEnded: Story = {
    name: 'Game Ended (hidden)',
    args: {
        winners: ['player1'],
        snapshotData: {
            quickSnapshotAvailable: QuickUndoAvailableState.FreeUndoAvailable,
            actionSnapshots: 1,
            actionPhaseSnapshots: 0,
            readyPhaseSnapshots: 0,
            startOfCurrentAction: true,
        },
    },
};

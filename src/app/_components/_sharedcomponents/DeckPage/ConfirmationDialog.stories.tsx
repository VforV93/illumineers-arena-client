import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import ConfirmationDialog from './ConfirmationDialog';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

const meta: Meta<typeof ConfirmationDialog> = {
    title: 'SharedComponents/ConfirmationDialog',
    component: ConfirmationDialog,
    parameters: {
        layout: 'centered',
    },
};

export default meta;

type Story = StoryObj<typeof ConfirmationDialog>;

function ConfirmationDialogDemo(props: {
    title: string;
    message: string;
    confirmButtonText?: string;
    cancelButtonText?: string;
    confirmVariant?: 'primary' | 'danger';
}) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <AppButton variant="danger" onClick={() => setOpen(true)}>
                Delete decks
            </AppButton>
            <ConfirmationDialog
                open={open}
                title={props.title}
                message={props.message}
                onCancel={() => setOpen(false)}
                onConfirm={() => {
                    console.log('Confirmed');
                    setOpen(false);
                }}
                confirmButtonText={props.confirmButtonText}
                cancelButtonText={props.cancelButtonText}
                confirmVariant={props.confirmVariant}
            />
        </>
    );
}

export const DeleteDecks: Story = {
    render: () => (
        <ConfirmationDialogDemo
            title="Delete Decks"
            message="Are you sure you want to delete 2 decks? This action cannot be undone."
            confirmButtonText="Delete"
            cancelButtonText="Cancel"
        />
    ),
};

export const DestructiveAction: Story = {
    render: () => (
        <ConfirmationDialogDemo
            title="Leave lobby?"
            message="If you leave now, the game will be cancelled for all players."
            confirmButtonText="Leave"
            cancelButtonText="Stay"
            confirmVariant="danger"
        />
    ),
};

export const PrimaryConfirm: Story = {
    render: () => (
        <ConfirmationDialogDemo
            title="Confirm action"
            message="Do you want to continue?"
            confirmButtonText="Yes"
            cancelButtonText="No"
            confirmVariant="primary"
        />
    ),
};

export const Open: Story = {
    args: {
        open: true,
        title: 'Delete Decks',
        message: 'Are you sure you want to delete the selected deck? This action cannot be undone.',
        onCancel: () => {},
        onConfirm: () => {},
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel',
    },
};

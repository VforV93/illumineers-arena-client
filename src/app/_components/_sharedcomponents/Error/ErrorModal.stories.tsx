import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { ErrorModal } from './ErrorModal';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import {
    DeckValidationFailureReason,
    IDeckValidationFailures,
} from '@/app/_validators/DeckValidation/DeckValidationTypes';

const meta: Meta<typeof ErrorModal> = {
    title: 'SharedComponents/ErrorModal',
    component: ErrorModal,
    parameters: {
        layout: 'centered',
    },
};

export default meta;

type Story = StoryObj<typeof ErrorModal>;

function ErrorModalDemo({
    title,
    errors,
    format,
}: {
    title: string;
    errors?: IDeckValidationFailures | string;
    format?: string;
}) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <AppButton variant="danger" onClick={() => setOpen(true)}>
                Show error
            </AppButton>
            <ErrorModal
                open={open}
                onClose={() => setOpen(false)}
                title={title}
                errors={errors}
                format={format}
            />
        </>
    );
}

export const SingleStringError: Story = {
    render: () => (
        <ErrorModalDemo
            title="Something went wrong"
            errors="Unable to save the deck. Please try again."
        />
    ),
};

export const DeckValidationErrors: Story = {
    render: () => (
        <ErrorModalDemo
            title="Deck validation failed"
            format="Constructed"
            errors={{
                [DeckValidationFailureReason.MinDecklistSizeNotMet]: {
                    minDecklistSize: 60,
                    actualDecklistSize: 45,
                },
                [DeckValidationFailureReason.TooManyLeaders]: true,
            }}
        />
    ),
};

export const UnknownError: Story = {
    render: () => (
        <ErrorModalDemo title="Error" errors={undefined} />
    ),
};

export const Open: Story = {
    args: {
        open: true,
        onClose: () => {},
        title: 'Validation Error',
        errors: 'Minimum deck size is 60, this deck only has 50 cards.',
    },
};

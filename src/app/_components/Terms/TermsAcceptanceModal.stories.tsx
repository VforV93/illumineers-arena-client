import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import TermsAcceptanceModal from './TermsAcceptanceModal';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

const meta: Meta<typeof TermsAcceptanceModal> = {
    title: 'Terms/TermsAcceptanceModal',
    component: TermsAcceptanceModal,
    parameters: {
        layout: 'centered',
    },
};

export default meta;

type Story = StoryObj<typeof TermsAcceptanceModal>;

function TermsAcceptanceModalDemo() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <AppButton onClick={() => setOpen(true)}>
                Show Terms
            </AppButton>
            <TermsAcceptanceModal
                open={open}
                onAccept={() => {
                    setOpen(false);
                }}
            />
        </>
    );
}

export const WithTrigger: Story = {
    render: () => <TermsAcceptanceModalDemo />,
};

export const Open: Story = {
    args: {
        open: true,
        onAccept: () => {},
    },
};

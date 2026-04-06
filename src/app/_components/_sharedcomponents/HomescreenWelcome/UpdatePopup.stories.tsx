import type { Meta, StoryObj } from '@storybook/react';
import React, { useState } from 'react';
import WhatsNewPopup from './UpdatePopup';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

const meta: Meta<typeof WhatsNewPopup> = {
    title: 'SharedComponents/HomescreenWelcome/UpdatePopup',
    component: WhatsNewPopup,
    parameters: {
        layout: 'centered',
    },
};

export default meta;

type Story = StoryObj<typeof WhatsNewPopup>;

function UpdatePopupDemo() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <AppButton variant="primary" onClick={() => setOpen(true)}>
                Show update popup
            </AppButton>
            <WhatsNewPopup open={open} onClose={() => setOpen(false)} />
        </>
    );
}

export const Interactive: Story = {
    render: () => <UpdatePopupDemo />,
};

export const Open: Story = {
    args: {
        open: true,
        onClose: () => {},
    },
};


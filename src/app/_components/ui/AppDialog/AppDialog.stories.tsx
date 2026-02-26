import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { AppDialog } from './AppDialog';
import { AppButton } from '../AppButton/AppButton';

const meta: Meta<typeof AppDialog> = {
    title: 'UI/AppDialog',
    component: AppDialog,
};

export default meta;

type Story = StoryObj<typeof AppDialog>;

function DialogDemo() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <AppButton onClick={() => setOpen(true)}>Open dialog</AppButton>
            <AppDialog
                open={open}
                onOpenChange={setOpen}
                title="Dialog title"
                description="Optional description for the dialog."
                footer={
                    <>
                        <AppButton variant="secondary" onClick={() => setOpen(false)}>
                            Cancel
                        </AppButton>
                        <AppButton onClick={() => setOpen(false)}>Confirm</AppButton>
                    </>
                }
            >
                <p className="text-sm text-slate-600 dark:text-slate-400">
                    Dialog body content.
                </p>
            </AppDialog>
        </>
    );
}

export const Default: Story = {
    render: () => <DialogDemo />,
};

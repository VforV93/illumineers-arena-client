import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from './dialog';
import { Button } from './button';

const meta: Meta<typeof Dialog> = {
    title: 'UI/Dialog',
    component: Dialog,
};

export default meta;

type Story = StoryObj<typeof Dialog>;

function DialogDemo() {
    const [open, setOpen] = useState(false);
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline">Open dialog</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Dialog title</DialogTitle>
                    <DialogDescription>
                        Optional description. Close with the button or escape.
                    </DialogDescription>
                </DialogHeader>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                    Dialog body content.
                </p>
                <DialogFooter>
                    <Button variant="secondary" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button onClick={() => setOpen(false)}>Confirm</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export const Default: Story = {
    render: () => <DialogDemo />,
};

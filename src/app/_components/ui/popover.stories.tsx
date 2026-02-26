import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './button';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

const meta: Meta<typeof Popover> = {
    title: 'UI/Popover',
    component: Popover,
};

export default meta;

type Story = StoryObj<typeof Popover>;

export const Default: Story = {
    render: () => (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline">Open popover</Button>
            </PopoverTrigger>
            <PopoverContent>
                <p className="text-sm">
                    This is the popover content. It can contain any text or components.
                </p>
            </PopoverContent>
        </Popover>
    ),
};

export const WithTitle: Story = {
    render: () => (
        <Popover>
            <PopoverTrigger asChild>
                <Button>Beta version</Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="max-w-[320px]">
                <h4 className="font-semibold mb-2">Beta version</h4>
                <p className="text-sm text-muted-foreground">
                    This is a beta version of the software. You may experience some
                    slowdowns and unexpected disconnections. Your feedback helps us improve.
                </p>
            </PopoverContent>
        </Popover>
    ),
};

export const AlignEnd: Story = {
    render: () => (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline">Align end</Button>
            </PopoverTrigger>
            <PopoverContent align="end">
                <p className="text-sm">Content aligned to the end of the trigger.</p>
            </PopoverContent>
        </Popover>
    ),
};

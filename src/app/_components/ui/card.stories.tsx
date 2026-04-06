import type { Meta, StoryObj } from '@storybook/react';
import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    CardFooter,
} from './card';
import { Button } from './button';

const meta: Meta<typeof Card> = {
    title: 'UI/Card',
    component: Card,
};

export default meta;

type Story = StoryObj<typeof Card>;

export const Default: Story = {
    render: () => (
        <Card className="w-[350px]">
            <CardHeader>
                <CardTitle>Card title</CardTitle>
                <CardDescription>Card description</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm">Card content goes here.</p>
            </CardContent>
            <CardFooter>
                <Button>Save</Button>
            </CardFooter>
        </Card>
    ),
};

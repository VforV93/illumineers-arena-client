import type { Meta, StoryObj } from '@storybook/react';
import { withPageLayout } from '../../../.storybook/decorators/withPageLayout';
import TermsOfService from './page';

const meta: Meta<typeof TermsOfService> = {
    title: 'Pages/Terms',
    component: TermsOfService,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [withPageLayout],
};

export default meta;

type Story = StoryObj<typeof TermsOfService>;

export const Default: Story = {
    render: () => <TermsOfService />,
};

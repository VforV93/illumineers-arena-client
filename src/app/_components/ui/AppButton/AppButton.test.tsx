import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AppButton } from './AppButton';

describe('AppButton', () => {
    it('renders children', () => {
        render(<AppButton>Click me</AppButton>);
        expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument();
    });

    it('can be disabled', () => {
        render(<AppButton disabled>Disabled</AppButton>);
        expect(screen.getByRole('button')).toBeDisabled();
    });
});

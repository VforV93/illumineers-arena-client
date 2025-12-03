import { styled, TooltipProps, Tooltip, tooltipClasses } from '@mui/material';


// Styled BootstrapTooltip component
export const BlackTooltip = styled(({ className, ...props }: TooltipProps) => (
    <Tooltip {...props} classes={{ popper: className }} disableInteractive />
))(() => ({
    [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        color: 'white',
        fontSize: '0.75rem',
        fontWeight: 500,
        borderRadius: '0.375rem',
    },
}));
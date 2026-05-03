import { styled, TooltipProps, Tooltip, tooltipClasses } from '@mui/material';


// Popper must sit above fixed UI (e.g. CardActionPanel z-[2000]); MUI default theme.zIndex.tooltip is 1500.
export const BlackTooltip = styled(({ className, ...props }: TooltipProps) => (
    <Tooltip {...props} classes={{ popper: className }} disableInteractive />
))(() => ({
    zIndex: 2000,
    [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        color: 'white',
        fontSize: '0.75rem',
        fontWeight: 500,
        borderRadius: '0.375rem',
    },
}));
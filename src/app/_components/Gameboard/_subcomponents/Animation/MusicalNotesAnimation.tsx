import React from 'react';
import { Box } from '@mui/material';
import { keyframes } from '@mui/system';
import { IInkColor } from '@/app/_components/_sharedcomponents/Cards/CardTypes';

const inkColors = {
    amber: {
        textShadow: '0 0 10px rgba(255, 215, 0, 0.8), 0 0 20px rgba(255, 215, 0, 0.6)',
        color: ' #f3b413',
    },
    emerald: {
        textShadow: '0 0 10px rgba(94, 156, 59, 0.8), 0 0 20px rgba(94, 156, 59, 0.6)',
        color: ' #689f4a',
    },
    amethyst: {
        textShadow: '0 0 10px rgba(155, 34, 199, 0.8), 0 0 20px rgba(146, 122, 155, 0.6)',
        color: 'rgb(142, 26, 231)',
    },
    ruby: {
        textShadow: '0 0 10px rgba(210, 33, 56, 0.8), 0 0 20px rgba(210, 33, 56, 0.6)',
        color: ' #d22138',
    },
    sapphire: {
        textShadow: '0 0 10px rgba(5, 173, 221, 0.8), 0 0 20px rgba(5, 173, 221, 0.6)',
        color: ' #05addd',
    },
    steel: {
        textShadow: '0 0 10px rgba(157, 170, 173, 0.8), 0 0 20px rgba(157, 170, 173, 0.6)',
        color: ' #9daaad',
    }
};



const musicalNoteFloat1 = keyframes({
    '0%': {
        opacity: 0,
        transform: 'translateY(0) translateX(0) rotate(0deg) scale(0.5)',
    },
    '10%': {
        opacity: 1,
    },
    '100%': {
        opacity: 0,
        transform: 'translateY(-200px) translateX(-60px) rotate(15deg) scale(1.2)',
    },
});

const musicalNoteFloat2 = keyframes({
    '0%': {
        opacity: 0,
        transform: 'translateY(0) translateX(0) rotate(0deg) scale(0.5)',
    },
    '10%': {
        opacity: 1,
    },
    '100%': {
        opacity: 0,
        transform: 'translateY(-200px) translateX(-30px) rotate(-20deg) scale(1.2)',
    },
});

const musicalNoteFloat3 = keyframes({
    '0%': {
        opacity: 0,
        transform: 'translateY(0) translateX(0) rotate(0deg) scale(0.5)',
    },
    '10%': {
        opacity: 1,
    },
    '100%': {
        opacity: 0,
        transform: 'translateY(-200px) translateX(30px) rotate(25deg) scale(1.2)',
    },
});

const musicalNoteFloat4 = keyframes({
    '0%': {
        opacity: 0,
        transform: 'translateY(0) translateX(0) rotate(0deg) scale(0.5)',
    },
    '10%': {
        opacity: 1,
    },
    '100%': {
        opacity: 0,
        transform: 'translateY(-200px) translateX(60px) rotate(-15deg) scale(1.2)',
    },
});

const musicalNoteFloat5 = keyframes({
    '0%': {
        opacity: 0,
        transform: 'translateY(0) translateX(0) rotate(0deg) scale(0.5)',
    },
    '10%': {
        opacity: 1,
    },
    '100%': {
        opacity: 0,
        transform: 'translateY(-200px) translateX(0px) rotate(30deg) scale(1.2)',
    },
});

const musicalNoteFloat6 = keyframes({
    '0%': {
        opacity: 0,
        transform: 'translateY(0) translateX(0) rotate(0deg) scale(0.5)',
    },
    '10%': {
        opacity: 1,
    },
    '100%': {
        opacity: 0,
        transform: 'translateY(-200px) translateX(-40px) rotate(-25deg) scale(1.2)',
    },
});

const useStyles = (inkColor: IInkColor) => ({
    musicalNotesContainer: (left: boolean, visualScale: number) => ({
        position: 'absolute' as const,
        top: '50%',
        left: left ? '20%' : '50%',
        transform: left
            ? `translate(-20%, -50%) scale(${visualScale})`
            : `translate(-50%, -50%) scale(${visualScale})`,
        transformOrigin: left ? '20% 50%' : '50% 50%',
        width: '100%',
        height: '100%',
        pointerEvents: 'none' as const,
        zIndex: 1001,
    }),
    musicalNote1: {
        position: 'absolute' as const,
        fontSize: '2rem',
        color: inkColors[inkColor].color,
        textShadow: inkColors[inkColor].textShadow,
        animation: `${musicalNoteFloat1} 3s ease-out forwards`,
        top: '40%',
        left: '20%',
        animationDelay: '0s',
    },
    musicalNote2: {
        position: 'absolute' as const,
        fontSize: '2rem',
        color: inkColors[inkColor].color,
        textShadow: inkColors[inkColor].textShadow,
        animation: `${musicalNoteFloat2} 3s ease-out forwards`,
        top: '50%',
        left: '30%',
        animationDelay: '0.2s',
    },
    musicalNote3: {
        position: 'absolute' as const,
        fontSize: '2rem',
        color: inkColors[inkColor].color,
        textShadow: inkColors[inkColor].textShadow,
        animation: `${musicalNoteFloat3} 3s ease-out forwards`,
        top: '45%',
        left: '50%',
        animationDelay: '0.4s',
    },
    musicalNote4: {
        position: 'absolute' as const,
        fontSize: '2rem',
        color: inkColors[inkColor].color,
        textShadow: inkColors[inkColor].textShadow,
        animation: `${musicalNoteFloat4} 3s ease-out forwards`,
        top: '55%',
        left: '70%',
        animationDelay: '0.6s',
    },
    musicalNote5: {
        position: 'absolute' as const,
        fontSize: '2rem',
        color: inkColors[inkColor].color,
        textShadow: inkColors[inkColor].textShadow,
        animation: `${musicalNoteFloat5} 3s ease-out forwards`,
        top: '60%',
        left: '50%',
        animationDelay: '0.8s',
    },
    musicalNote6: {
        position: 'absolute' as const,
        fontSize: '2rem',
        color: inkColors[inkColor].color,
        textShadow: inkColors[inkColor].textShadow,
        animation: `${musicalNoteFloat6} 3s ease-out forwards`,
        top: '35%',
        left: '60%',
        animationDelay: '1s',
    },
});

const MusicalNotesAnimation: React.FC<{
    left: boolean;
    inkColor: IInkColor;
    /** Scales note size and float distance together (e.g. mobile portrait). */
    visualScale?: number;
}> = ({ left, inkColor, visualScale = 1 }) => {
    const styles = useStyles(inkColor);
    return (
        <Box sx={styles.musicalNotesContainer(left, visualScale)}>
            <Box sx={styles.musicalNote1}>♪</Box>
            <Box sx={styles.musicalNote2}>♫</Box>
            <Box sx={styles.musicalNote3}>♪</Box>
            <Box sx={styles.musicalNote4}>♫</Box>
            <Box sx={styles.musicalNote5}>♪</Box>
            <Box sx={styles.musicalNote6}>♫</Box>
        </Box>
    );
};

export default MusicalNotesAnimation;


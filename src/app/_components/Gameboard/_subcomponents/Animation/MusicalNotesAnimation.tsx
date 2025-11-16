import React from 'react';
import { Box } from '@mui/material';
import { keyframes } from '@mui/system';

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

const styles = {
    musicalNotesContainer: (left: boolean) => ({
        position: 'absolute' as const,
        top: '50%',
        left: left ? '20%' : '50%',
        transform: left ? 'translate(-20%, -50%)' : 'translate(-50%, -50%)',
        width: '100%',
        height: '100%',
        pointerEvents: 'none' as const,
        zIndex: 1001,
    }),
    musicalNote1: {
        position: 'absolute' as const,
        fontSize: '2rem',
        color: '#FFD700',
        textShadow: '0 0 10px rgba(255, 215, 0, 0.8), 0 0 20px rgba(255, 215, 0, 0.6)',
        animation: `${musicalNoteFloat1} 3s ease-out forwards`,
        top: '40%',
        left: '20%',
        animationDelay: '0s',
    },
    musicalNote2: {
        position: 'absolute' as const,
        fontSize: '2rem',
        color: '#FFD700',
        textShadow: '0 0 10px rgba(255, 215, 0, 0.8), 0 0 20px rgba(255, 215, 0, 0.6)',
        animation: `${musicalNoteFloat2} 3s ease-out forwards`,
        top: '50%',
        left: '30%',
        animationDelay: '0.2s',
    },
    musicalNote3: {
        position: 'absolute' as const,
        fontSize: '2rem',
        color: '#FFD700',
        textShadow: '0 0 10px rgba(255, 215, 0, 0.8), 0 0 20px rgba(255, 215, 0, 0.6)',
        animation: `${musicalNoteFloat3} 3s ease-out forwards`,
        top: '45%',
        left: '50%',
        animationDelay: '0.4s',
    },
    musicalNote4: {
        position: 'absolute' as const,
        fontSize: '2rem',
        color: '#FFD700',
        textShadow: '0 0 10px rgba(255, 215, 0, 0.8), 0 0 20px rgba(255, 215, 0, 0.6)',
        animation: `${musicalNoteFloat4} 3s ease-out forwards`,
        top: '55%',
        left: '70%',
        animationDelay: '0.6s',
    },
    musicalNote5: {
        position: 'absolute' as const,
        fontSize: '2rem',
        color: '#FFD700',
        textShadow: '0 0 10px rgba(255, 215, 0, 0.8), 0 0 20px rgba(255, 215, 0, 0.6)',
        animation: `${musicalNoteFloat5} 3s ease-out forwards`,
        top: '60%',
        left: '50%',
        animationDelay: '0.8s',
    },
    musicalNote6: {
        position: 'absolute' as const,
        fontSize: '2rem',
        color: '#FFD700',
        textShadow: '0 0 10px rgba(255, 215, 0, 0.8), 0 0 20px rgba(255, 215, 0, 0.6)',
        animation: `${musicalNoteFloat6} 3s ease-out forwards`,
        top: '35%',
        left: '60%',
        animationDelay: '1s',
    },
};

const MusicalNotesAnimation: React.FC<{ left: boolean }> = ({ left }) => {
    return (
        <Box sx={styles.musicalNotesContainer(left)}>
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


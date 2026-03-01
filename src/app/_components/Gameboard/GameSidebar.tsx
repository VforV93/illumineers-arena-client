'use client';

import { Box, Typography, Button } from '@mui/material';

interface GameSidebarProps {
    open: boolean;
}

export default function GameSidebar({ open }: GameSidebarProps) {
    const styles = {
        sidebar: {
            width: open ? '256px' : '0px',
            minWidth: open ? '256px' : '0px',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
            backgroundColor: '#1a1a1a',
            transition: 'width 0.3s ease, min-width 0.3s ease',
            overflow: 'hidden',
        },
        sidebarHeader: {
            padding: '1rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        },
        sidebarTitle: {
            fontSize: '1.25rem',
            fontWeight: 'bold',
            cursor: 'pointer',
            '&:hover': {
                color: '#6366f1',
                transition: 'color 0.2s',
            },
        },
        playersSection: {
            padding: '1rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        },
        sectionTitle: {
            fontSize: '0.75rem',
            fontWeight: 600,
            color: 'rgba(255, 255, 255, 0.6)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '0.75rem',
        },
        playerCard: {
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem',
            borderRadius: '0.5rem',
            marginBottom: '0.5rem',
            backgroundColor: 'rgba(99, 102, 241, 0.15)',
            transition: 'all 0.2s',
        },
        opponentCard: {
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem',
            borderRadius: '0.5rem',
            marginBottom: '0.5rem',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            transition: 'all 0.2s',
        },
        playerName: {
            flex: 1,
            fontWeight: 500,
            fontSize: '0.875rem',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
        },
        timer: {
            fontFamily: 'monospace',
            fontWeight: 'bold',
            color: '#10b981',
        },
        gameLogSection: {
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            overflow: 'hidden',
        },
        gameLogHeader: {
            padding: '1rem 1rem 0.5rem 1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
        },
        gameLogContent: {
            flex: 1,
            overflowY: 'auto',
            padding: '0 1rem 1rem 1rem',
            display: 'flex',
            flexDirection: 'column-reverse',
        },
        logEntry: {
            fontSize: '0.75rem',
            padding: '0.375rem 0',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            '&:last-child': {
                borderBottom: 'none',
            },
        },
        sidebarFooter: {
            padding: '0.75rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
        },
        button: {
            width: '100%',
            textTransform: 'none',
            fontSize: '0.75rem',
        },
    };

    return (
        <Box sx={styles.sidebar}>
            <Box sx={styles.sidebarHeader}>
                <Typography sx={styles.sidebarTitle}>
                    Illumineers Arena
                </Typography>
            </Box>

            {/* Players Section */}
            <Box sx={styles.playersSection}>
                <Typography sx={styles.sectionTitle}>Players</Typography>
                
                {/* Current Player */}
                <Box sx={styles.playerCard}>
                    <Box sx={{ 
                        width: '20px', 
                        height: '20px', 
                        borderRadius: '50%', 
                        backgroundColor: '#6366f1',
                    }} />
                    <Typography sx={styles.playerName}>
                        You <span style={{ color: '#6366f1' }}>(You)</span>
                    </Typography>
                    <Typography sx={styles.timer}>0:44</Typography>
                </Box>

                {/* Opponent */}
                <Box sx={styles.opponentCard}>
                    <Box sx={{ 
                        width: '16px', 
                        height: '16px', 
                        borderRadius: '50%', 
                        backgroundColor: 'rgba(255, 255, 255, 0.3)',
                    }} />
                    <Typography sx={styles.playerName}>
                        Bot
                    </Typography>
                    <Typography sx={{ ...styles.timer, color: 'rgba(255, 255, 255, 0.5)' }}>
                        1:30
                    </Typography>
                </Box>

                <Button 
                    variant="outlined" 
                    sx={{ 
                        ...styles.button, 
                        color: 'rgba(255, 255, 255, 0.6)',
                        borderColor: 'rgba(255, 255, 255, 0.2)',
                        '&:hover': {
                            borderColor: 'rgba(255, 255, 255, 0.4)',
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        }
                    }}
                >
                    🏳️ Concede
                </Button>
            </Box>

            {/* Game Log */}
            <Box sx={styles.gameLogSection}>
                <Box sx={styles.gameLogHeader}>
                    <Typography sx={styles.sectionTitle}>Game Log</Typography>
                </Box>
                <Box sx={styles.gameLogContent}>
                    <Box sx={styles.logEntry}>
                        <Typography sx={{ fontSize: '0.75rem', color: '#10b981' }}>
                            Set step
                        </Typography>
                    </Box>
                    <Box sx={styles.logEntry}>
                        <Typography sx={{ fontSize: '0.75rem', color: '#10b981' }}>
                            Ready step: cards readied
                        </Typography>
                    </Box>
                    <Box sx={styles.logEntry}>
                        <Typography sx={{ fontSize: '0.75rem', color: '#10b981' }}>
                            Your turn begins
                        </Typography>
                    </Box>
                    <Box sx={styles.logEntry}>
                        <Typography sx={{ fontSize: '0.75rem', color: '#6366f1', fontWeight: 500 }}>
                            Game started!
                        </Typography>
                    </Box>
                    <Box sx={styles.logEntry}>
                        <Typography sx={{ fontSize: '0.75rem', color: '#f59e0b' }}>
                            Opponent kept their hand
                        </Typography>
                    </Box>
                    <Box sx={styles.logEntry}>
                        <Typography sx={{ fontSize: '0.75rem', color: '#10b981' }}>
                            You kept your hand
                        </Typography>
                    </Box>
                </Box>
            </Box>

            {/* Footer Buttons */}
            <Box sx={styles.sidebarFooter}>
                <Button 
                    variant="outlined" 
                    sx={{ 
                        ...styles.button,
                        color: 'rgba(255, 255, 255, 0.6)',
                        borderColor: 'rgba(255, 255, 255, 0.2)',
                    }}
                    disabled
                >
                    Quest with all (0)
                </Button>
                <Button 
                    variant="contained" 
                    sx={{ 
                        ...styles.button,
                        backgroundColor: '#6366f1',
                        '&:hover': {
                            backgroundColor: '#5558e3',
                        }
                    }}
                >
                    End Turn →
                </Button>
            </Box>
        </Box>
    );
}

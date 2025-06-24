import React, { useEffect, useRef, useState } from 'react';
import { Box, Card, Typography } from '@mui/material';
import { useGame } from '@/app/_contexts/Game.context';
import { useRouter } from 'next/navigation';
import { useUser } from '@/app/_contexts/User.context';
import styles from './SearchingForGame.module.css';
import Image from 'next/image';

const SearchingForGame: React.FC = () => {
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const { lastQueueHeartbeat } = useGame();
    const router = useRouter();
    const lastQueueHeartbeatState = useRef<number>(0);
    const { user, anonymousUserId } = useUser();

    const loaderImages = [
        '/lorcana/loader/COLOR_AMBER_RGB.webp',
        '/lorcana/loader/COLOR_AMETHYST_RGB.webp',
        '/lorcana/loader/COLOR_EMERALD_RGB.webp',
        '/lorcana/loader/COLOR_RUBY_RGB.webp',
        '/lorcana/loader/COLOR_SAPPHIRE_RGB.webp',
        '/lorcana/loader/COLOR_STEEL_RGB.webp'
    ];

    const [current, setCurrent] = useState(0);

    const checkTimeout = () => {
        timerRef.current = setTimeout(() => {
            const secondsSinceLastHeartbeat = Math.floor((Date.now() - lastQueueHeartbeatState.current) / 1000);

            if (secondsSinceLastHeartbeat > 3) {
                alert(`Connection lost. Please try again.\nUser ID: ${user?.id || anonymousUserId}`);
                router.push('/');
            } else {
                checkTimeout();
            }
        }, 1000);
    }

    useEffect(() => {
        checkTimeout();

        // Cleanup the timer when the component unmounts
        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        lastQueueHeartbeatState.current = lastQueueHeartbeat;
    }, [lastQueueHeartbeat]);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrent((prev) => (prev + 1) % loaderImages.length);
        }, 1000); // 1s per image
        return () => clearInterval(interval);
    }, []);
    
    const inlineStyles = {
        searchBox: {
            width: '35rem',
            // height: '15rem',
            minHeight: '15rem',
            backgroundColor: '#000000',
            border: '3px solid #2F2F2F',
            borderRadius: '15px',
            padding: '30px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
        },
        connectingText: {
            fontFamily: 'var(--font-barlow), sans-serif',
            fontWeight: '700',
            fontSize: '2.0em',
            textAlign: 'center',
        },
        subtext: {
            fontFamily: 'var(--font-barlow), sans-serif',
            fontWeight: '400',
            fontSize: '1.5em',
            textAlign: 'center',
        }
    };

    return (
        <Card sx={inlineStyles.searchBox}>
            <Box>
                <div className={styles.loaderContainer}>
                    {loaderImages.map((src, idx) => (
                        <Image
                            key={src}
                            src={src}
                            alt=""
                            width={80}
                            height={80}
                            className={styles.loaderImage}
                            style={{
                                opacity: idx === current ? 1 : 0,
                                transform: idx === current ? 'scale(1)' : 'scale(0)',
                                transition: 'opacity 0.2s, transform 0.2s'
                            }}
                        />
                    ))}
                </div>
            </Box>
            <Box>
                <Typography sx={inlineStyles.connectingText}>
                    Connecting
                </Typography>
                <Typography sx={inlineStyles.subtext}>
                    Looking for an opponent
                </Typography>
            </Box>
        </Card>
    );
};

export default SearchingForGame;
import React, { useEffect, useRef, useState } from 'react';
import { Card } from '@/app/_components/ui/card';
import { useGame } from '@/app/_contexts/Game.context';
import { useRouter } from 'next/navigation';
import { useUser } from '@/app/_contexts/User.context';
import styles from './SearchingForGame.module.css';
import Image from 'next/image';

const SearchingForGame: React.FC<{ leaveQueue: () => void }> = ({ leaveQueue }) => {
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const reconnectingRef = useRef(false);
    const { lastQueueHeartbeat, createNewSocket } = useGame();
    const router = useRouter();
    const lastQueueHeartbeatState = useRef<number>(0);
    const { user } = useUser();

    const loaderImages = [
        '/lorcana/loader/COLOR_AMBER_RGB.webp',
        '/lorcana/loader/COLOR_AMETHYST_RGB.webp',
        '/lorcana/loader/COLOR_EMERALD_RGB.webp',
        '/lorcana/loader/COLOR_RUBY_RGB.webp',
        '/lorcana/loader/COLOR_SAPPHIRE_RGB.webp',
        '/lorcana/loader/COLOR_STEEL_RGB.webp'
    ];

    const [current, setCurrent] = useState(0);

    useEffect(() => {
        timerRef.current = setInterval(() => {
            const secondsSinceLastHeartbeat = Math.floor((Date.now() - lastQueueHeartbeatState.current) / 1000);

            if (secondsSinceLastHeartbeat > 15) {
                alert(`Connection lost. Please try again.\nUser ID: ${user?.id}`);
                router.push('/');
                return;
            }

            if (secondsSinceLastHeartbeat >= 5 && !reconnectingRef.current) {
                reconnectingRef.current = true;
                void createNewSocket();

                setTimeout(() => {
                    reconnectingRef.current = false;
                }, 2000);
            }
        }, 1000);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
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

    return (
        <div className="flex w-full items-center justify-center pb-10">
            <Card className="relative w-full max-w-3xl min-h-[15rem] text-sm text-foreground/90 rounded-2xl border border-border bg-black/60 p-6 md:p-7 leading-relaxed shadow-lg flex flex-col items-center justify-center">
                <button
                    onClick={leaveQueue}
                    className="absolute top-4 right-4 font-semibold text-base no-underline cursor-pointer text-white hover:text-[#e3caa8] transition-colors"
                >
                    Leave queue
                </button>
                <div>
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
                </div>
                <div className="flex flex-col items-center">
                    <h2 className="font-barlow font-bold text-[2em] text-center text-foreground">
                        Connecting
                    </h2>
                    <p className="font-barlow font-normal text-[1.5em] text-center text-foreground">
                        Looking for an opponent
                    </p>
                </div>
            </Card>
        </div>
    );
};

export default SearchingForGame;
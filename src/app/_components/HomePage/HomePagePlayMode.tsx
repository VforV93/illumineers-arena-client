import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import CreateGameForm from '../_sharedcomponents/CreateGameForm/CreateGameForm';
import { useUser } from '@/app/_contexts/User.context';
import QuickGameForm from '@/app/_components/_sharedcomponents/QuickGameForm/QuickGameForm';
import BotGameForm from '@/app/_components/_sharedcomponents/BotGameForm/BotGameForm';
import DeepTroubleGameForm from '@/app/_components/_sharedcomponents/DeepTroubleGameForm/DeepTroubleGameForm';
import WelcomePopup from '@/app/_components/_sharedcomponents/HomescreenWelcome/WelcomePopup';
import UpdatePopup from '@/app/_components/_sharedcomponents/HomescreenWelcome/UpdatePopup';
import { TITLE_LOWER } from '@/app/_utils/commonStrings';
import { useDecksQuery } from '@/app/_hooks/queries';
import { useFavouriteDeck } from '@/app/_hooks/queries';
import { AppCard, CardContent } from '@/app/_components/ui/AppCard';
import { AppTabs, TabItem } from '@/app/_components/ui/AppTabs';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

const TAB_QUICK = 'quick';
const TAB_CREATE = 'create';
const TAB_BOT = 'bot';
const TAB_COOP = 'coop';
const TAB_TEST = 'test';

const oneHourMs = 60 * 60 * 1000;
const isCreatedWithinLastHour = (createdAt: string | undefined): boolean => {
    if (!createdAt) return false;
    const created = new Date(createdAt).getTime();
    const now = Date.now();
    return Math.abs(now - created) <= oneHourMs;
};

const HomePagePlayMode: React.FC = () => {
    const router = useRouter();
    const [value, setValue] = React.useState(() =>
        process.env.NEXT_PUBLIC_DISABLE_LOCAL_QUICK_MATCH === 'true' ? TAB_CREATE : TAB_QUICK
    );
    const [testGameList, setTestGameList] = React.useState<string[]>([]);
    const [showWelcomePopup, setShowWelcomePopup] = useState(false);
    const [showUpdatePopup, setShowUpdatePopup] = useState(false);
    const { user, updateWelcomeMessage } = useUser();
    
    // Fetch decks once at parent level to share between both forms
    const { savedDecks } = useDecksQuery();
    const { favouriteDeck, setFavouriteDeck } = useFavouriteDeck(savedDecks as { deckID: string }[]);


    const closeWelcomePopup = () => {
        setShowWelcomePopup(false);
        setShowUpdatePopup(true);
        updateWelcomeMessage();
    };

    const closeUpdatePopup = () => {
        setShowUpdatePopup(false);
        updateWelcomeMessage();
    }

    const showTestGames = process.env.NODE_ENV === 'development' && (user?.id === 'dev_exe66' || user?.id === 'dev_th3w4y');
    const showQuickMatch = process.env.NEXT_PUBLIC_DISABLE_LOCAL_QUICK_MATCH !== 'true';

    const handleTabChange = (newValue: string) => {
        setValue(newValue);
    };

    const handleStartTestGame = async (filename: string) => {
        try {
            // const payload = {
            // 	user: user,
            // 	deck: deckData
            // };
            const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/start-test-game`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ filename: filename }),
                }
            );

            if (!response.ok) {
                throw new Error('Failed to start test game');
            }

            router.push('/GameBoard');
        } catch (error) {
            console.error(error);
        }
    }

    useEffect(() => {
        if (user && user.showWelcomeMessage && !showUpdatePopup) {
            if (isCreatedWithinLastHour(user.createdAt)) {
                setShowWelcomePopup(true);
            } else {
                setShowUpdatePopup(true);
            }
        }
        if (process.env.NODE_ENV !== 'development') return;
        const fetchGameList = async () => {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/test-game-setups`,
                    {
                        method: 'GET',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                    }
                );
    
                if (!response.ok) {
                    throw new Error('Failed to get test game list');
                }
    
                const data = await response.json();
                setTestGameList(data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchGameList();
    }, [user]);

    const tabItems = useMemo((): TabItem[] => {
        const items: TabItem[] = [];
        if (showQuickMatch) {
            items.push({
                value: TAB_QUICK,
                label: 'Quick Match',
                content: (
                    <QuickGameForm
                        savedDecks={savedDecks}
                        favouriteDeck={favouriteDeck}
                        setFavouriteDeck={setFavouriteDeck}
                    />
                ),
            });
        }
        items.push({
            value: TAB_CREATE,
            label: 'Private Lobby',
            content: (
                <CreateGameForm
                    savedDecks={savedDecks}
                    favouriteDeck={favouriteDeck}
                    setFavouriteDeck={setFavouriteDeck}
                />
            ),
        });
        items.push({
            value: TAB_BOT,
            label: 'Play vs Bot',
            content: (
                <BotGameForm
                    savedDecks={savedDecks}
                    favouriteDeck={favouriteDeck}
                    setFavouriteDeck={setFavouriteDeck}
                />
            ),
        });
        items.push({
            value: TAB_COOP,
            label: 'Deep Trouble (Co-op)',
            content: (
                <DeepTroubleGameForm
                    savedDecks={savedDecks}
                    favouriteDeck={favouriteDeck}
                    setFavouriteDeck={setFavouriteDeck}
                />
            ),
        });
        if (showTestGames) {
            items.push({
                value: TAB_TEST,
                label: 'Test',
                content: (
                    <div className="space-y-4">
                        <h2 className="text-xl font-semibold text-foreground">Test Game Setups</h2>
                        <div className="flex flex-col gap-2">
                            {testGameList.map((filename, index) => (
                                <AppButton
                                    key={index}
                                    variant="secondary"
                                    onClick={() => handleStartTestGame(filename)}
                                >
                                    {filename}
                                </AppButton>
                            ))}
                        </div>
                        <AppButton variant="secondary" onClick={() => router.push('/GameBoard')}>
                            Join Test Game
                        </AppButton>
                    </div>
                ),
            });
        }
        return items;
    }, [showQuickMatch, showTestGames, savedDecks, favouriteDeck, setFavouriteDeck, testGameList]);

    const defaultTab = tabItems[0]?.value ?? TAB_CREATE;

    return (
        <>
            <AppCard
                className="h-full bg-black/60 backdrop-blur-[20px] p-0 border-border text-card-foreground"
            >
                {process.env.NEXT_PUBLIC_DISABLE_CREATE_GAMES === 'true' ? (
                    <CardContent className="p-6">
                        <h2 className="text-2xl font-bold text-foreground">MAINTENANCE</h2>
                        <p className="text-lg mt-1 text-muted-foreground">
                            {TITLE_LOWER} is currently under maintenance.
                        </p>
                        <p className="text-lg text-muted-foreground">Be back soon!</p>
                    </CardContent>
                ) : (
                    <CardContent className="flex flex-col h-full overflow-hidden p-6">
                        <AppTabs
                            tabs={tabItems}
                            value={value}
                            onValueChange={handleTabChange}
                            defaultValue={defaultTab}
                            listClassName="pb-0 border-border"
                            contentClassName="min-h-0 overflow-auto"
                        />
                    </CardContent>
                )}
            </AppCard>
            <WelcomePopup open={showWelcomePopup} onClose={closeWelcomePopup} />
            <UpdatePopup open={showUpdatePopup} onClose={closeUpdatePopup} />
        </>
    );
};

export default HomePagePlayMode;

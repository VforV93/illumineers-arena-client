import React from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/app/_contexts/User.context';
import { IJoinableGameProps } from '../../HomePageTypes';
import { s3CardImageURL } from '@/app/_utils/s3Utils';
import { CardStyle, ISetCode } from '@/app/_components/_sharedcomponents/Cards/CardTypes';
import { ILobbyCardData } from '../../HomePageTypes';
import { getUserPayload } from '@/app/_utils/DeckStorageUtils';
import { parseSetId } from '@/app/_components/_sharedcomponents/Cards/cardUtils';
import { Popover, PopoverAnchor, PopoverContent } from '@/app/_components/ui/popover';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';

const JoinableGame: React.FC<IJoinableGameProps> = ({ lobby }) => {
    const router = useRouter();
    const { user } = useUser();
    const [popoverOpen, setPopoverOpen] = React.useState(false);
    const [previewImage, setPreviewImage] = React.useState<string | null>(null);
    const hoverTimeout = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    const handlePreviewOpen = (event: React.MouseEvent<HTMLElement>) => {
        const imageUrl = event.currentTarget.getAttribute('data-card-url');
        if (!imageUrl) return;
        hoverTimeout.current = setTimeout(() => {
            setPreviewImage(imageUrl);
            setPopoverOpen(true);
        }, 300);
    };

    const handlePreviewClose = () => {
        if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
        setPopoverOpen(false);
        setPreviewImage(null);
    };
    const joinLobby = async (lobbyId: string) => {
        try {
            const payload = {
                lobbyId: lobbyId,
                user: getUserPayload(user),
            };
            const response = await fetch(`${process.env.NEXT_PUBLIC_ROOT_URL}/join-lobby`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                credentials: 'include',
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('Error joining lobby:', errorData.message);
                alert(errorData.message);
                return;
            }
            router.push('/lobby');
        } catch (error) {
            console.error('Error joining lobby:', error);
        }
    };

    const createCardObject = (cardData: ILobbyCardData): ISetCode => {
        const { set, number } = parseSetId(cardData.id);
        
        return {
            id: cardData.id,
            setId: {
                set,
                number
            },
            type: 'unit',
            types: ['unit']
        };
    };

    const cardPreviewClass =
        'rounded-lg bg-cover w-[clamp(3rem,7vw,10rem)] aspect-[1.39] flex justify-center items-center relative border-2 border-transparent cursor-pointer';

    return (
        <Popover open={popoverOpen} onOpenChange={(open) => !open && handlePreviewClose()}>
            <div key={lobby.id} className="w-full flex justify-between items-center mb-5 py-2">
                <div className="flex items-center gap-4">
                    {lobby.host && (
                        <div className="flex items-center pl-2.5">
                            <PopoverAnchor asChild>
                                <div className="relative">
                                    <div
                                        className={cardPreviewClass}
                                        style={{
                                            backgroundImage: `url(${s3CardImageURL(createCardObject(lobby.host.base), CardStyle.Plain)})`,
                                        }}
                                        title={`Base: ${lobby.host.base.id}`}
                                        onMouseEnter={handlePreviewOpen}
                                        onMouseLeave={handlePreviewClose}
                                        data-card-url={s3CardImageURL(createCardObject(lobby.host.base), CardStyle.Plain)}
                                        role="img"
                                        aria-label={`Card: ${lobby.host.base.id}`}
                                    />
                                    <div
                                        className={`absolute -left-[15px] top-6 ${cardPreviewClass}`}
                                        style={{
                                            backgroundImage: `url(${s3CardImageURL(createCardObject(lobby.host.leader), CardStyle.PlainLeader)})`,
                                        }}
                                        title={`Leader: ${lobby.host.leader.id}`}
                                        onMouseEnter={handlePreviewOpen}
                                        onMouseLeave={handlePreviewClose}
                                        data-card-url={s3CardImageURL(createCardObject(lobby.host.leader), CardStyle.PlainLeader)}
                                        role="img"
                                        aria-label={`Leader: ${lobby.host.leader.id}`}
                                    />
                                </div>
                            </PopoverAnchor>
                        </div>
                    )}
                    <p className="m-0 font-bold text-foreground">{lobby.name}</p>
                </div>
                <AppButton variant="secondary" onClick={() => joinLobby(lobby.id)}>
                    Join Game
                </AppButton>
            </div>
            <PopoverContent
                side="right"
                align="center"
                className="w-96 p-0 border-0 bg-transparent shadow-none pointer-events-none"
            >
                {previewImage && (
                    <div
                        className="rounded-md bg-cover bg-no-repeat aspect-[1.4/1] w-full"
                        style={{ backgroundImage: `url(${previewImage})` }}
                    />
                )}
            </PopoverContent>
        </Popover>
    );
};

export default JoinableGame;

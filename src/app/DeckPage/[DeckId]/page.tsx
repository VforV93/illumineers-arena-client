'use client';
import React, { useEffect, useState } from 'react';
import DeckComponent from '@/app/_components/DeckPage/DeckComponent/DeckComponent';
import { useParams, useRouter } from 'next/navigation';
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { ArrowLeft } from 'lucide-react';
import { ErrorModal } from '@/app/_components/_sharedcomponents/Error/ErrorModal';
import {
    DeckValidationFailureReason,
    IDeckValidationFailures
} from '@/app/_validators/DeckValidation/DeckValidationTypes';
import { useCardVariantMapQuery, useVariantPreferences, useDeckQuery } from '@/app/_hooks/queries';
import { useUser } from '@/app/_contexts/User.context';
import { Role } from '@/app/_utils/roleUtils';
import UpgradeButton from '@/app/_components/_sharedcomponents/UpgradeButton';

const DeckDetails: React.FC = () => {
    const router = useRouter();
    const params = useParams();
    const deckId = params?.DeckId as string;
    const { user } = useUser();
    // Variant map query
    const { data: variantMap = [], isLoading: variantMapLoading } = useCardVariantMapQuery(user?.role);

    // User's variant preferences (query + mutation)
    const { data: userVariantPreferences, saveVariantPreference: saveVariantPreferenceMutation } = useVariantPreferences(user?.role);

    // error handling
    const [errorModalOpen, setErrorModalOpen] = useState(false);

    // For the raw/technical error details
    const [deckErrorDetails, setDeckErrorDetails] = useState<IDeckValidationFailures | string | undefined>(undefined);

    // Single-deck query for this page
    const {
        deck,
        isLoading: deckLoading,
        error: deckError,
    } = useDeckQuery(deckId);

    // Handle errors from the single-deck hook
    useEffect(() => {
        if (deckError) {
            setErrorModalOpen(true);
            if (deckError.includes('403')) {
                setDeckErrorDetails({
                    [DeckValidationFailureReason.DeckSetToPrivate]: true,
                });
            } else {
                setDeckErrorDetails('Couldn\'t import. Deck is invalid.');
            }
        }
    }, [deckError]);

    const handleBackButton = () => {
        router.push('/DeckPage');
    };

    const onCloseError = () => {
        setErrorModalOpen(false);
        router.push('/DeckPage');
    }

    const handleVariantChange = async (cardId: string, newVariantId: string, rarity: string) => {
        try {
            await saveVariantPreferenceMutation.mutateAsync({
                cardId,
                variantCardId: newVariantId,
                rarity,
            });
            // The mutation will automatically invalidate and refetch preferences
        } catch (error) {
            console.error('Failed to save variant preference:', error);
        }
    }

    const hasUnimplementedCards = (deck?.unimplementedCards?.length ?? 0) > 0;

    return (
        <div className="h-full flex flex-col gap-4">
            <div className="w-full flex items-center justify-between">
                <AppButton size="icon" onClick={handleBackButton}><ArrowLeft className="h-4 w-4" /></AppButton>
                {user && (user.role === Role.Common || user?.role === Role.Legendary) && (
                    <div className="ml-4 p-3 rounded-lg bg-[rgba(46,52,64,0.9)] flex justify-between items-center gap-4 flex-wrap">
                        <p className="text-[#E5E9F0] text-sm">
                            Card variant customization is available for{' '}
                            <strong>Enchanted</strong> roles. Upgrade to unlock all card variants (including ✨holographic ones) and support the project.
                        </p>
                        <UpgradeButton />
                    </div>
                )}
            </div>
            <div className="h-full w-full flex flex-col xl:flex-row items-stretch overflow-auto gap-4">
                <div className="w-full xl:w-[30rem] h-auto xl:sticky xl:top-0 xl:self-start">
                    {/* Title Row */}
                    <div className="ml-2.5 mb-2.5 flex flex-row items-center">
                        <h3 className="mb-0 text-[1.8rem] text-foreground">
                            {deck?.deck.name}
                        </h3>
                    </div>
                    <div className="flex items-center gap-0.5 ml-2.5">
                        {deck?.deck.ink_colors.map((color, index) => (
                            <div
                                key={color}
                                className="w-[45px] h-[45px] bg-contain bg-no-repeat bg-center"
                                style={{
                                    backgroundImage: `url(/lorcana/inks/${color}.svg)`,
                                    marginLeft: index > 0 ? '-8px' : 0,
                                }}
                            />
                        ))}
                    </div>
                    {hasUnimplementedCards && (
                        <div className="mt-2 ml-2.5 flex items-start gap-1 p-1 rounded bg-[rgba(255,193,7,0.08)] border border-[rgba(255,193,7,0.6)]">
                            <div
                                className="w-6 h-6 flex-shrink-0 bg-contain bg-no-repeat bg-center mt-0.5"
                                style={{ backgroundImage: 'url(/not-implemented.svg)' }}
                            />
                            <p className="text-[#FFE082] text-sm">
                                Some cards in this deck are not yet implemented in the game. You can still play with them, but they might not behave correctly in games. <br />Join our Discord if you want to request specific cards to be implemented.
                            </p>
                        </div>
                    )}
                </div>

                {/* Right side: Sort dropdown & deck cards */}
                <div className="w-full xl:min-w-[37rem] flex-1">
                    <div className="w-full flex justify-center bg-transparent overflow-auto">
                        <DeckComponent
                            mainDeck={deck || undefined}
                            variantMap={variantMap}
                            variantMapLoading={variantMapLoading}
                            userVariantPreferences={userVariantPreferences}
                            onVariantChange={handleVariantChange}
                        />
                    </div>
                </div>
                <ErrorModal
                    open={errorModalOpen}
                    onClose={onCloseError}
                    title={'Deck Error'}
                    errors={deckErrorDetails}
                />
            </div>
        </div>
    );
};

export default DeckDetails;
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
import { PageContainer } from '@/app/_components/_sharedcomponents/PageContainer/PageContainer';
import { Card, CardHeader, CardContent } from '@/app/_components/ui/card';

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
        <PageContainer>
            <Card className="w-full flex flex-col">
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 space-y-0">
                    <AppButton size="icon" onClick={handleBackButton}>
                        <ArrowLeft className="h-4 w-4" />
                    </AppButton>
                    {user && (user.role === Role.Common || user?.role === Role.Legendary) && (
                        <div className="p-3 rounded-lg bg-muted border border-border flex justify-between items-center gap-4 flex-wrap">
                            <p className="text-muted-foreground text-sm">
                                Card variant customization is available for{' '}
                                <strong className="text-foreground">Enchanted</strong> roles. Upgrade to unlock all card variants (including ✨holographic ones) and support the project.
                            </p>
                            <UpgradeButton />
                        </div>
                    )}
                </CardHeader>
                <div className="px-6 border-t border-border shrink-0" />
                <CardContent className="p-6 pt-4">
                    <div className="w-full flex flex-col xl:flex-row items-stretch gap-4">
                        <div className="w-full xl:w-[30rem] h-auto xl:sticky xl:top-0 xl:self-start">
                            <div className="mb-2.5 flex flex-row items-center">
                                <h3 className="mb-0 text-[1.8rem] font-semibold leading-none tracking-tight text-foreground">
                                    {deck?.deck.name}
                                </h3>
                            </div>
                            <div className="flex items-center gap-0.5">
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
                                <div className="mt-2 flex items-start gap-2 p-3 rounded-lg bg-muted border border-border">
                                    <div
                                        className="w-6 h-6 flex-shrink-0 bg-contain bg-no-repeat bg-center mt-0.5"
                                        style={{ backgroundImage: 'url(/not-implemented.svg)' }}
                                    />
                                    <p className="text-muted-foreground text-sm">
                                        Some cards in this deck are not yet implemented in the game. You can still play with them, but they might not behave correctly in games. <br />Join our Discord if you want to request specific cards to be implemented.
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="w-full xl:min-w-[37rem] flex-1">
                            <div className="w-full flex justify-center overflow-auto">
                                <DeckComponent
                                    mainDeck={deck || undefined}
                                    variantMap={variantMap}
                                    variantMapLoading={variantMapLoading}
                                    userVariantPreferences={userVariantPreferences}
                                    onVariantChange={handleVariantChange}
                                />
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
            <ErrorModal
                open={errorModalOpen}
                onClose={onCloseError}
                title="Deck Error"
                errors={deckErrorDetails}
            />
        </PageContainer>
    );
};

export default DeckDetails;
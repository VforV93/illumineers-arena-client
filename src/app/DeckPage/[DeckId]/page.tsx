'use client';
import React, { useEffect, useState } from 'react';
import DeckComponent from '@/app/_components/DeckPage/DeckComponent/DeckComponent';
import { useParams, useRouter } from 'next/navigation';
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
import { AppButton } from '@/app/_components/ui/AppButton/AppButton';
import { Pencil } from 'lucide-react';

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

    const handleEditDeck = () => {
        router.push(`/DeckPage?editDeckId=${deckId}`);
    };

    const hasUnimplementedCards = (deck?.unimplementedCards?.length ?? 0) > 0;

    const deckCardCount =
        deck?.deck.deckJSON.reduce(
            (sum: number, item: { count: number }) => sum + (item.count || 0),
            0
        ) ?? 0;

    return (
        <PageContainer>
            <Card className="w-full flex flex-col">
                <CardHeader className="space-y-4">
                    <div className="flex flex-row flex-wrap items-start justify-between gap-4">
                        <div className="flex flex-col gap-2 items-start min-w-0">
                            <h3 className="mb-0 text-[1.8rem] font-semibold leading-none tracking-tight text-foreground">
                                {deck?.deck.name}
                            </h3>
                            <div className="flex items-center gap-1">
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
                        </div>
                        {hasUnimplementedCards && (
                            <div className="flex-1 flex items-start gap-2 p-3 rounded-lg bg-muted border border-border">
                                <div
                                    className="w-6 h-6 flex-shrink-0 bg-contain bg-no-repeat bg-center mt-0.5"
                                    style={{ backgroundImage: 'url(/not-implemented.svg)' }}
                                />
                                <p className="text-muted-foreground text-sm">
                                    Some cards in this deck are not yet implemented in the game. You can still play with them, but they might not behave correctly in games. <br />Join our Discord if you want to request specific cards to be implemented.
                                </p>
                            </div>
                        )}
                        <div className="flex flex-col items-center gap-3 flex-wrap">
                                <p className="text-sm text-muted-foreground">
                                    {deckCardCount} cards
                                </p>
                                <AppButton onClick={handleEditDeck}>
                                    <Pencil className="mr-2 h-4 w-4" />
                                    Edit deck
                                </AppButton>
                            </div>
                    </div>
                </CardHeader>
                <CardContent className="p-4">
                    <div className="w-full flex justify-center overflow-auto">
                        <DeckComponent
                            mainDeck={deck || undefined}
                            variantMap={variantMap}
                            variantMapLoading={variantMapLoading}
                            userVariantPreferences={userVariantPreferences}
                            onVariantChange={handleVariantChange}
                            role={user?.role}
                        />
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
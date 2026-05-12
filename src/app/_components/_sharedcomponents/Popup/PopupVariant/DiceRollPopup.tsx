import { useGame } from '@/app/_contexts/Game.context';
import { useEffect, useMemo, useRef, useState } from 'react';
import Dice, { type DiceRef, type DiceValue } from '@/app/_components/ui/Dice';
import { DiceRollPopup as DiceRollPopupType } from '../Popup.types';
import FormattedText from '../../FormattedText';
import {
    DEFAULT_DICE_CUSTOMIZATION,
    diceCustomizationToDiceProps,
    normalizeDiceCustomization,
    type DiceCustomization,
} from '@/app/_constants/diceCustomization';

interface DiceRollPopupModalProps {
    data: DiceRollPopupType;
}

const NO_TRIGGERS: string[] = [];

// How long to show the result before sending the ack to the server.
const TIE_ACK_DELAY_MS = 2000;
const WIN_ACK_DELAY_MS = 2000;

const clampDie = (value: number | null): DiceValue | null => {
    if (value == null || value < 1 || value > 6) return null;
    return value as DiceValue;
};

export const DiceRollPopupModal = ({ data }: DiceRollPopupModalProps) => {
    const { sendGameMessage, gameState, connectedPlayer } = useGame();

    const opponentId = useMemo(() => {
        if (!gameState?.players) return '';
        return Object.keys(gameState.players).find((id) => id !== connectedPlayer) ?? '';
    }, [gameState, connectedPlayer]);

    const myDiceCustomization: DiceCustomization = useMemo(() => {
        const raw = gameState?.players?.[connectedPlayer]?.user?.settings?.dice;
        return normalizeDiceCustomization(
            raw && typeof raw === 'object' ? { ...DEFAULT_DICE_CUSTOMIZATION, ...raw } : undefined,
        );
    }, [gameState, connectedPlayer]);

    const opponentDiceCustomization: DiceCustomization = useMemo(() => {
        const raw = opponentId
            ? (gameState?.players?.[opponentId]?.user?.settings?.dice as DiceCustomization | undefined)
            : undefined;
        return normalizeDiceCustomization(
            raw && typeof raw === 'object' ? { ...DEFAULT_DICE_CUSTOMIZATION, ...raw } : undefined,
        );
    }, [gameState, opponentId]);

    const myAppearanceKey = `${myDiceCustomization.number}-${myDiceCustomization.colorNumber}-${myDiceCustomization.colorBackground.join('|')}-${myDiceCustomization.customSix ?? ''}`;
    const opponentAppearanceKey = `${opponentDiceCustomization.number}-${opponentDiceCustomization.colorNumber}-${opponentDiceCustomization.colorBackground.join('|')}-${opponentDiceCustomization.customSix ?? ''}`;

    const myDiceProps = useMemo(() => diceCustomizationToDiceProps(myDiceCustomization), [myDiceCustomization]);
    const opponentDiceProps = useMemo(() => diceCustomizationToDiceProps(opponentDiceCustomization), [opponentDiceCustomization]);

    const myRoll = clampDie(data.myRoll);
    const opponentRoll = clampDie(data.opponentRoll);

    const myDiceRef = useRef<DiceRef>(null);
    const opponentDiceRef = useRef<DiceRef>(null);

    const previousMyRoll = useRef<DiceValue | null>(null);
    const previousOpponentRoll = useRef<DiceValue | null>(null);

    // Stable ref for sendGameMessage so timers never capture a stale closure.
    const sendRef = useRef(sendGameMessage);
    useEffect(() => { sendRef.current = sendGameMessage; });

    // Values landed AFTER the animation finishes — used to gate the displayed
    // numbers and win/lose banner so they never appear mid-spin.
    const [landedMyRoll, setLandedMyRoll] = useState<DiceValue | null>(null);
    const [landedOpponentRoll, setLandedOpponentRoll] = useState<DiceValue | null>(null);

    // ── Trigger my dice animation when the server sends my roll ──────────────
    useEffect(() => {
        if (myRoll == null) {
            // Roll cleared (tie reset): arm auto-roll flag and clear the landed
            // value so a new roll equal to the old one doesn't skip the animation.
            previousMyRoll.current = null;
            // Deferred to avoid calling setState synchronously in an effect body.
            const t = setTimeout(() => setLandedMyRoll(null), 0);
            return () => clearTimeout(t);
        }
        if (previousMyRoll.current !== myRoll) {
            previousMyRoll.current = myRoll;
            myDiceRef.current?.rollDice(myRoll);
        }
    }, [myRoll]);

    // ── Trigger opponent dice animation when the server sends their roll ──────
    useEffect(() => {
        if (opponentRoll == null) {
            previousOpponentRoll.current = null;
            const t = setTimeout(() => setLandedOpponentRoll(null), 0);
            return () => clearTimeout(t);
        }
        if (previousOpponentRoll.current !== opponentRoll) {
            previousOpponentRoll.current = opponentRoll;
            opponentDiceRef.current?.rollDice(opponentRoll);
        }
    }, [opponentRoll]);

    // ── Auto-roll: send the roll message as soon as the server is ready ───────
    // The server provides a rollButton when it's our turn to roll.
    // We send it automatically — no click required.
    const hasSentRollRef = useRef(false);
    useEffect(() => {
        // Re-arm when the server resets rolls after a tie.
        if (myRoll == null) {
            hasSentRollRef.current = false;
        }
    }, [myRoll]);

    useEffect(() => {
        if (data.hasRolled || !data.rollButton) return;
        if (hasSentRollRef.current) return;
        hasSentRollRef.current = true;
        const { command, arg, uuid } = data.rollButton;
        sendRef.current([command, arg, uuid]);
    }, [data.hasRolled, data.rollButton]);

    // ── Derived display values ────────────────────────────────────────────────
    // A roll is "displayed" only once the animation has landed on the server value.
    const displayedMyRoll = myRoll != null && landedMyRoll === myRoll ? landedMyRoll : null;
    const displayedOpponentRoll = opponentRoll != null && landedOpponentRoll === opponentRoll ? landedOpponentRoll : null;

    const bothDisplayed = displayedMyRoll != null && displayedOpponentRoll != null;
    const isWinner = bothDisplayed && (displayedMyRoll as number) > (displayedOpponentRoll as number);
    const isLoser = bothDisplayed && (displayedMyRoll as number) < (displayedOpponentRoll as number);

    // isTie with null rolls = rolling phase after tie was cleared ("Roll again")
    const showRollAgain = data.isTie && myRoll == null && opponentRoll == null;

    // ── Ack: tell the server both animations have finished ────────────────────
    // On a tie (isTie=true, both values shown) ack after a short pause so the
    // server clears rolls and re-arms. On a win ack after a longer pause so the
    // player can read the result before the ChooseModal takes over.
    const ackKeyRef = useRef<string | null>(null);
    useEffect(() => {
        // Reset the ack key when rolls are cleared (tie reset), so the next
        // round — whether another tie or a final win — can ack again.
        if (myRoll == null) {
            ackKeyRef.current = null;
        }
    }, [myRoll]);

    useEffect(() => {
        if (!bothDisplayed) return;
        const key = `${data.uuid}-${data.isTie}`;
        if (ackKeyRef.current === key) return;
        ackKeyRef.current = key;

        const delay = data.isTie ? TIE_ACK_DELAY_MS : WIN_ACK_DELAY_MS;
        const uuid = data.uuid;
        const timer = setTimeout(() => {
            sendRef.current(['menuButton', 'ack', uuid]);
        }, delay);
        return () => clearTimeout(timer);
    }, [bothDisplayed, data.isTie, data.uuid]);

    // ── Status text ───────────────────────────────────────────────────────────
    const statusText =
        bothDisplayed && data.isTie ? "It's a tie!"
            : showRollAgain ? 'Tie! Rolling again...'
                : bothDisplayed && isWinner ? 'You won the roll!'
                    : bothDisplayed && isLoser ? 'Opponent won the roll.'
                        : data.hasRolled ? 'Waiting for opponent...'
                            : 'Rolling...';

    return (
        <div className="flex flex-col gap-6 w-full min-w-0 items-center">
            <header className="w-full">
                <h2 className="text-xl font-medium text-center text-foreground whitespace-normal break-words sm:text-lg">
                    <FormattedText text={data.title} />
                </h2>
            </header>

            <div className="flex flex-row items-center justify-center gap-8 w-full">
                <div className="flex flex-col items-center gap-3">
                    <span className="text-sm font-semibold text-muted-foreground">You</span>
                    <Dice
                        key={myAppearanceKey}
                        ref={myDiceRef}
                        size={85}
                        triggers={NO_TRIGGERS}
                        defaultValue={1}
                        rollingTime={1500}
                        numberFontSize="3rem"
                        onRoll={(value) => setLandedMyRoll(value)}
                        {...myDiceProps}
                    />
                    <span className="text-lg font-bold text-foreground min-h-[1.75rem]">
                        {displayedMyRoll ?? ''}
                    </span>
                </div>

                <div className="text-2xl font-bold text-muted-foreground select-none">vs</div>

                <div className="flex flex-col items-center gap-3">
                    <span className="text-sm font-semibold text-muted-foreground">Opponent</span>
                    <Dice
                        key={opponentAppearanceKey}
                        ref={opponentDiceRef}
                        size={85}
                        triggers={NO_TRIGGERS}
                        defaultValue={1}
                        rollingTime={1500}
                        numberFontSize="3rem"
                        onRoll={(value) => setLandedOpponentRoll(value)}
                        {...opponentDiceProps}
                    />
                    <span className="text-lg font-bold text-foreground min-h-[1.75rem]">
                        {displayedOpponentRoll ?? ''}
                    </span>
                </div>
            </div>

            <p className="text-base font-medium text-center text-foreground min-h-[1.5rem]">
                {statusText}
            </p>
        </div>
    );
};

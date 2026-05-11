"use client";

import React, { useRef, useEffect, useState } from "react";
import { X, Clipboard } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogClose,
} from "@/app/_components/ui/dialog";
import { useGameLogQuery } from "@/app/_hooks/queries";
import type {
    IChatEntry,
    IChatObject,
    IPlayerChatMessageArray,
} from "@/app/_components/_sharedcomponents/Chat/ChatTypes";
import { ChatObjectType } from "@/app/_components/_sharedcomponents/Chat/ChatTypes";
import { useCardPreview } from "@/app/_hooks/useCardPreview";
import CardPreviewPopover from "@/app/_components/_sharedcomponents/Cards/CardPreviewPopover";
import { DEFAULT_CARDBACK_PUBLIC_PATH } from "@/app/_constants/defaultCardback";
import { s3SimpleCardImageURL } from "@/app/_utils/s3Utils";

interface GameLogDialogProps {
    gameId: string | null;
    onClose: () => void;
}

// Neutral colors for the log viewer — no game context to know which player is "me".
const LOG_COLORS = {
    player1: "#008aff",
    player2: "#ff2945",
    notification: "#08f6ff",
    warning: "yellow",
    danger: "red",
    readyStatus: "#05df72",
    messageText: "#fff",
    entryBorder: "#FFFE5031",
} as const;

const alertColors: Record<string, string> = {
    notification: LOG_COLORS.notification,
    warning: LOG_COLORS.warning,
    danger: LOG_COLORS.danger,
    readyStatus: LOG_COLORS.readyStatus,
};

// Assigns a consistent color to each player ID seen.
// First player ID encountered gets blue, second gets red.
function usePlayerColorMap() {
    const mapRef = useRef(new Map<string, string>());

    const getColor = (playerId: string): string => {
        if (!mapRef.current.has(playerId)) {
            const color =
                mapRef.current.size === 0
                    ? LOG_COLORS.player1
                    : LOG_COLORS.player2;
            mapRef.current.set(playerId, color);
        }
        return mapRef.current.get(playerId)!;
    };

    const reset = () => {
        mapRef.current = new Map();
    };

    return { getColor, reset };
}

// Build an S3 card image URL from an IChatObject whose setId uses a numeric number field.
function cardImageUrlFromChatObject(item: IChatObject): string {
    if (item.setId) {
        return s3SimpleCardImageURL(
            item.setId.set,
            String(item.setId.number)
        );
    }
    return DEFAULT_CARDBACK_PUBLIC_PATH;
}

export const GameLogDialog: React.FC<GameLogDialogProps> = ({
    gameId,
    onClose,
}) => {
    const isOpen = gameId !== null;
    const { data: logEntries, isLoading } = useGameLogQuery(
        gameId ?? undefined
    );
    const scrollRef = useRef<HTMLDivElement>(null);
    const { getColor, reset } = usePlayerColorMap();
    const [previewCardType, setPreviewCardType] = useState<string>("");

    const {
        anchorElement,
        open: previewOpen,
        handlePreviewOpen,
        handlePreviewClose,
        popoverConfig,
        previewImage,
    } = useCardPreview({
        hoverDelay: 200,
        defaultAnchorOrigin: { vertical: "center", horizontal: "left" },
        defaultTransformOrigin: { vertical: "center", horizontal: "right" },
    });

    // Reset player color map when dialog opens for a new game.
    useEffect(() => {
        reset();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [gameId]);

    // The backend returns ISerializedMessage[] which has the same shape as IChatEntry[].
    const chatEntries = (logEntries ?? []) as unknown as IChatEntry[];

    const formatMessageItem = (
        item: IChatObject | string | number,
        itemIndex: number
    ): React.ReactNode => {
        if (item == null) return "[null]";
        if (typeof item === "object") {
            if (item.type === ChatObjectType.Card) {
                const color = item.controllerId
                    ? getColor(item.controllerId)
                    : LOG_COLORS.messageText;
                const imageUrl = `url(${cardImageUrlFromChatObject(item)})`;
                const printedType = item.printedType ?? "";
                return (
                    <span
                        key={`card-${itemIndex}`}
                        className="underline decoration-dotted cursor-pointer"
                        style={{ color }}
                        onMouseEnter={(event) => {
                            setPreviewCardType(printedType);
                            handlePreviewOpen(event, imageUrl);
                        }}
                        onMouseLeave={handlePreviewClose}
                    >
                        {item.name}
                    </span>
                );
            }
            if (item.type === ChatObjectType.Player) {
                return (
                    <span
                        key={`player-${itemIndex}`}
                        style={{ color: getColor(item.id) }}
                    >
                        {item.name}
                    </span>
                );
            }
            // Unknown object type — render name if available.
            return (
                <span
                    key={`obj-${itemIndex}`}
                    style={{ color: LOG_COLORS.messageText }}
                >
                    {item.name ?? JSON.stringify(item)}
                </span>
            );
        }
        return (
            <span key={`text-${itemIndex}`}>{String(item)}</span>
        );
    };

    const formatSystemMessage = (
        messageContent: (IChatObject | string | number)[],
        index: number,
        isAlert = false,
        alertType?: string
    ) => {
        const alertStyle =
            isAlert && alertType ? alertColors[alertType] : undefined;
        return (
            <div
                key={index}
                className="py-2 px-1 text-sm leading-normal"
                style={{
                    borderTop: `1px solid ${LOG_COLORS.entryBorder}`,
                    color: alertStyle ?? LOG_COLORS.messageText,
                    overflowWrap: "break-word",
                }}
            >
                {messageContent.map((item, i) =>
                    formatMessageItem(item, i)
                )}
            </div>
        );
    };

    const formatPlayerChatMessage = (
        message: IPlayerChatMessageArray,
        index: number
    ) => {
        const [playerInfo, ...content] = message;
        const color = getColor(playerInfo.id);
        return (
            <div
                key={index}
                className="py-2 px-1 text-sm leading-normal"
                style={{
                    borderTop: `1px solid ${LOG_COLORS.entryBorder}`,
                    backgroundColor: `color-mix(in srgb, ${color} 22%, transparent)`,
                    color: LOG_COLORS.messageText,
                    overflowWrap: "break-word",
                }}
            >
                <span style={{ color, fontWeight: "bold" }}>
                    {playerInfo.name}
                </span>
                {" : "}
                {content.join("")}
            </div>
        );
    };

    const formatMessage = (message: unknown, index: number): React.ReactNode => {
        if (message == null) return null;
        if (
            typeof message === "object" &&
            "alert" in (message as Record<string, unknown>)
        ) {
            const alertMsg = (
                message as {
                    alert: {
                        type: string;
                        message: (IChatObject | string | number)[];
                    };
                }
            ).alert;
            const msgContent = Array.isArray(alertMsg.message)
                ? alertMsg.message
                : [String(alertMsg.message)];
            return formatSystemMessage(msgContent, index, true, alertMsg.type);
        }
        if (Array.isArray(message)) {
            if (
                message.length > 0 &&
                typeof message[0] === "object" &&
                message[0] !== null &&
                "type" in message[0] &&
                (message[0] as { type: string }).type === "playerChat"
            ) {
                return formatPlayerChatMessage(
                    message as IPlayerChatMessageArray,
                    index
                );
            }
            return formatSystemMessage(
                message as (IChatObject | string | number)[],
                index
            );
        }
        if (typeof message === "string") {
            return (
                <div
                    key={index}
                    className="py-2 px-1 text-sm"
                    style={{
                        color: LOG_COLORS.messageText,
                        borderTop: `1px solid ${LOG_COLORS.entryBorder}`,
                    }}
                >
                    {message}
                </div>
            );
        }
        return null;
    };

    return (
        <Dialog
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent className="max-w-2xl w-full max-h-[80vh] flex flex-col">
                <DialogHeader className="flex flex-row items-center justify-between gap-2 pr-8 shrink-0">
                    <div className="flex items-center gap-2">
                        <DialogTitle className="text-base font-semibold">
                            Game Log
                        </DialogTitle>
                        {gameId && (
                            <button
                                type="button"
                                onClick={() => {
                                    navigator.clipboard.writeText(gameId).catch(() => {});
                                }}
                                title="Copy Game ID"
                                className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                                aria-label="Copy Game ID"
                            >
                                <Clipboard className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>
                    {/* Hidden description for accessibility */}
                    <DialogDescription className="sr-only">
                        Game log entries
                    </DialogDescription>
                    <DialogClose asChild>
                        <button
                            type="button"
                            onClick={onClose}
                            className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors absolute right-4 top-4"
                            aria-label="Close"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </DialogClose>
                </DialogHeader>

                <div
                    ref={scrollRef}
                    className="flex-1 min-h-0 overflow-y-auto rounded-md bg-black/40 border border-border p-2"
                >
                    {isLoading && (
                        <div className="py-8 text-center text-sm text-muted-foreground">
                            Loading game log...
                        </div>
                    )}

                    {!isLoading && chatEntries.length === 0 && (
                        <div className="py-8 text-center text-sm text-muted-foreground">
                            No game log available.
                        </div>
                    )}

                    {!isLoading &&
                        chatEntries.length > 0 &&
                        chatEntries.map((entry, index) =>
                            formatMessage(entry.message, index)
                        )}
                </div>

                <CardPreviewPopover
                    open={previewOpen}
                    anchorElement={anchorElement}
                    onClose={handlePreviewClose}
                    cardType={previewCardType}
                    previewImage={previewImage}
                    anchorOrigin={popoverConfig().anchorOrigin}
                    transformOrigin={popoverConfig().transformOrigin}
                />
            </DialogContent>
        </Dialog>
    );
};

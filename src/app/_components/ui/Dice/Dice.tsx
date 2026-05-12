'use client';

/**
 * 3-D dice component.
 * Ported from https://github.com/avaneeshtripathi/react-dice-roll (MIT licence).
 * Kept as local source so the animation and styling can be customised freely.
 */

import * as React from 'react';
import styles from './Dice.module.css';
import { lorcanaNumberFont } from '@/app/lorcanaNumberFont';

// ─── Types ────────────────────────────────────────────────────────────────────

export type DiceValue = 1 | 2 | 3 | 4 | 5 | 6;

/** Controls what is rendered inside each face. */
export type DiceFaceVariant =
    /** Classic pips (dots) layout — default. */
    | 'dots'
    /** Large numeric character centred on the face. */
    | 'number';

/** Resting orientation: `play` shows one face head‑on (game UI); `showcase` is an isometric 3‑face view (e.g. style picker). */
export type DicePresentation = 'play' | 'showcase';

export interface DiceProps extends Omit<React.CSSProperties, 'bgColor'> {
    /** Rolling animation duration in milliseconds. Default: 1000 */
    rollingTime?: number;
    /** Called with the landed value after the animation finishes */
    onRoll?: (value: DiceValue) => void;
    /** Face shown before the first roll. Default: 6 */
    defaultValue?: DiceValue;
    /** Dice width/height in pixels. Default: 250 */
    size?: number;
    /** Custom face image URLs (array of 6) */
    faces?: string[];
    /** Whether the dice is visually disabled (greyscale) */
    disabled?: boolean;
    /** Force the dice to always land on this value */
    cheatValue?: DiceValue;
    /** Custom background colour for the face */
    faceBg?: string;
    /** Face background gradient stops (order preserved). */
    bgColor?: string[];
    /** Absolute placement shorthand, e.g. "top-left" */
    placement?: string;
    /** URL for a sound played on roll */
    sound?: string;
    /**
     * Key/click triggers for the built-in handler.
     * Pass an empty array to disable all built-in triggers (useful when you
     * want to drive rolls imperatively via the ref). Default: ['click']
     */
    triggers?: string[];
    /**
     * What to render inside each face.
     * 'dots'   – classic pip layout (default)
     * 'number' – large numeric character centred on the face
     */
    faceVariant?: DiceFaceVariant;
    /** Font size for the number variant as a CSS value. Default: '45%' */
    numberFontSize?: string;
    /** Text / pip colour for dots and number variant. Default: '#000' */
    numberColor?: string;
    /** Optional face-6 content (resolved glyph); when set, replaces dots/digit on face 6 only */
    customSixGlyph?: React.ReactNode;
    /**
     * `play` — one face toward the camera (default). `showcase` — fixed isometric view so three faces read as a solid cube.
     */
    presentation?: DicePresentation;
}

export type DiceRef = {
    rollDice: (value?: DiceValue) => void;
};

// ─── Internals ────────────────────────────────────────────────────────────────

type SingleFace = {
    className: string;
    style: React.CSSProperties;
    children: React.ReactNode;
};

const VALUE_CLASS: Record<DiceValue, string> = {
    1: styles.one,
    2: styles.two,
    3: styles.three,
    4: styles.four,
    5: styles.five,
    6: '',
};

const FACE_TRANSFORM: Record<DiceValue, (t: number) => React.CSSProperties> = {
    1: (t) => ({ transform: `rotateX(-90deg) translate3d(0, 0, ${t}px)` }),
    2: (t) => ({ transform: `translate3d(0, 0, ${t}px)` }),
    3: (t) => ({ transform: `rotateY(180deg) translate3d(0, 0, ${t}px)` }),
    4: (t) => ({ left: '50%', marginLeft: `-${t}px`, transform: `rotateY(-90deg) translate3d(0, 0, ${t}px)` }),
    5: (t) => ({ left: '50%', marginLeft: `-${t}px`, transform: `rotateY(90deg) translate3d(0, 0, ${t}px)` }),
    6: (t) => ({ transform: `rotateX(90deg) translate3d(0, 0, ${t}px)` }),
};

const DEFAULT_FACE_GRID: Record<DiceValue, number[]> = {
    1: [12],
    2: [11, 13],
    3: [6, 12, 18],
    4: [6, 8, 16, 18],
    5: [6, 8, 12, 16, 18],
    6: [6, 8, 11, 13, 16, 18],
};

const FACE_VALUES: DiceValue[] = [1, 2, 3, 4, 5, 6];

/** Stable empty default for `faces` so effect deps do not churn each render */
const NO_FACE_IMAGES: string[] = [];

const DEFAULT_BG_COLORS: string[] = ['#fff'];

function buildDiceFaceBackground(bgColors: string[]): string {
    const bgs = bgColors.length > 0 ? bgColors : DEFAULT_BG_COLORS;
    const stops =
        bgs.length === 1 ? `${bgs[0]} 0%, ${bgs[0]} 100%` : bgs.map((c, i) => `${c} ${(i / (bgs.length - 1)) * 100}%`).join(', ');
    return `linear-gradient(45deg in oklch, ${stops})`;
}

function diceFaceSurfaceStyle(bgColor: string[] | undefined): React.CSSProperties {
    const list = bgColor != null && bgColor.length > 0 ? bgColor : DEFAULT_BG_COLORS;
    return { background: buildDiceFaceBackground(list) };
}

function buildDotsChildren(value: DiceValue, bgColor: string[] | undefined, dotColor: string): React.ReactNode {
    return (
        <div className={styles.defaultFace} style={diceFaceSurfaceStyle(bgColor)}>
            {Array.from({ length: 25 }, (_, idx) => (
                <div key={idx}>
                    {DEFAULT_FACE_GRID[value].includes(idx) && (
                        <span
                            style={{
                                backgroundColor: dotColor,
                                boxShadow: `0 0 6px ${dotColor}`,
                            }}
                        />
                    )}
                </div>
            ))}
        </div>
    );
}

function buildCustomSixChildren(
    numberColor: string,
    bgColor: string[] | undefined,
    glyph: React.ReactNode,
    glyphInsetFilterId: string,
): React.ReactNode {
    return (
        <div className={styles.facePlain} style={diceFaceSurfaceStyle(bgColor)}>
            <div className={styles.customSixWrap} style={{ color: numberColor }}>
                <span
                    className={styles.customSixGlyphInset}
                    style={{ filter: `url(#${glyphInsetFilterId})` }}
                >
                    {glyph}
                </span>
            </div>
        </div>
    );
}

function buildNumberChildren(
    value: DiceValue,
    fontSize: string,
    color: string,
    bgColor: string[] | undefined,
    glyphInsetFilterId: string,
): React.ReactNode {
    return (
        <div className={styles.defaultFace} style={diceFaceSurfaceStyle(bgColor)}>
            <span
                className={styles.numberFace}
                style={{
                    fontSize,
                    color,
                    fontFamily: lorcanaNumberFont.style.fontFamily,
                    filter: `url(#${glyphInsetFilterId})`,
                }}
            >
                {value}
            </span>
        </div>
    );
}

function buildFaceArray(
    size: number,
    faces: string[],
    faceVariant: DiceFaceVariant,
    numberFontSize: string,
    numberColor: string,
    faceBg: string | undefined,
    bgColor: string[] | undefined,
    customSixGlyph: React.ReactNode | undefined,
    glyphInsetFilterId: string,
): SingleFace[] {
    return FACE_VALUES.map((value) => {
        let children: React.ReactNode = null;
        if (!faces[value - 1]) {
            if (value === 6 && customSixGlyph) {
                children = buildCustomSixChildren(numberColor, bgColor, customSixGlyph, glyphInsetFilterId);
            } else if (faceVariant === 'number') {
                children = buildNumberChildren(value, numberFontSize, numberColor, bgColor, glyphInsetFilterId);
            } else {
                children = buildDotsChildren(value, bgColor, numberColor);
            }
        }
        return {
            className: `${styles.face3d}`,
            children,
            style: {
                ...FACE_TRANSFORM[value](size / 2),
                width: size,
                height: size,
                ...(faceBg && { backgroundColor: faceBg }),
                ...(faces[value - 1] && { backgroundImage: `url(${faces[value - 1]})` }),
            },
        };
    });
}

// ─── Component ────────────────────────────────────────────────────────────────

const Dice = React.forwardRef<DiceRef, DiceProps>(function Dice(props, ref) {
    const {
        rollingTime = 1000,
        onRoll,
        defaultValue = 6,
        size = 250,
        faceBg,
        faces = NO_FACE_IMAGES,
        disabled,
        cheatValue,
        placement,
        sound,
        triggers = ['click'],
        faceVariant = 'dots',
        numberFontSize = '5rem',
        numberColor = '#000',
        bgColor = DEFAULT_BG_COLORS,
        customSixGlyph,
        presentation = 'play',
        // Remaining CSSProperties passed as wrapper inline style
        ...rest
    } = props;

    const isShowcase = presentation === 'showcase';

    const [value, setValue] = React.useState<DiceValue>(defaultValue);
    const [rolling, setRolling] = React.useState(false);
    const [faceArray, setFaceArray] = React.useState<SingleFace[]>([]);
    const [placementStyles, setPlacementStyles] = React.useState<React.CSSProperties>({});
    const [buttonStyles, setButtonStyles] = React.useState<React.CSSProperties>({});

    const bgColorKey = bgColor.join('\0');

    const showGlyphInsetFilter = faceVariant === 'number' || customSixGlyph != null;

    const glyphInsetFilterId = `dice-glyph-is-${React.useId().replace(/\W/g, '')}`;

    const handleDiceRoll = React.useCallback((landValue?: DiceValue) => {
        let diceAudio: HTMLAudioElement | undefined;
        if (sound) {
            diceAudio = new Audio(sound);
            diceAudio.play();
        }
        setRolling(true);
        setTimeout(() => {
            let rollValue = (Math.floor(Math.random() * 6) + 1) as DiceValue;
            if (landValue !== undefined) rollValue = landValue;
            if (cheatValue) rollValue = cheatValue;

            setRolling(false);
            setValue(rollValue);

            if (diceAudio) diceAudio.pause();
            onRoll?.(rollValue);
        }, rollingTime);
    }, [sound, cheatValue, rollingTime, onRoll]);

    React.useImperativeHandle(ref, () => ({ rollDice: handleDiceRoll }), [handleDiceRoll]);

    // Keyboard triggers (not used in showcase — preview is non-interactive)
    React.useEffect(() => {
        if (typeof window === 'undefined' || !triggers?.length || isShowcase) return;
        const keyPressHandler = (event: KeyboardEvent) => {
            if (triggers.includes(event.key)) handleDiceRoll();
        };
        window.addEventListener('keypress', keyPressHandler);
        return () => window.removeEventListener('keypress', keyPressHandler);
    }, [triggers, handleDiceRoll, isShowcase]);

    // Recompute faces when appearance props change
    React.useEffect(() => {
        setFaceArray(
            buildFaceArray(
                size,
                faces,
                faceVariant,
                numberFontSize,
                numberColor,
                faceBg,
                bgColor,
                customSixGlyph,
                glyphInsetFilterId,
            ),
        );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- bgColorKey serializes bgColor stops
    }, [
        size,
        faces,
        faceVariant,
        numberFontSize,
        numberColor,
        faceBg,
        bgColorKey,
        customSixGlyph,
        glyphInsetFilterId,
    ]);

    // Placement (absolute positioning shorthand)
    React.useEffect(() => {
        if (!placement) {
            setPlacementStyles({});
            return;
        }
        const positionStyles = placement.split('-').reduce<React.CSSProperties>((acc, side) => {
            return { ...acc, [side]: ['left', 'right'].includes(side) ? 0 : `-${size}px` };
        }, {});
        setPlacementStyles(positionStyles);
    }, [placement, size]);

    // Button wrapper styles
    React.useEffect(() => {
        setButtonStyles({
            ...(rest as React.CSSProperties),
            ...placementStyles,
            width: size,
            height: size,
            filter: disabled ? 'grayscale(100%)' : undefined,
        });
    }, [placementStyles, size, disabled]);

    if (!faceArray.length) return null;

    const valueClass = VALUE_CLASS[value];
    const rollingClass = rolling ? styles.rolling : '';

    const modeClasses =
        presentation === 'showcase'
            ? `${styles.showcase}${rollingClass ? ` ${rollingClass}` : ''}`
            : `${valueClass} ${rollingClass}`.trim();

    const clickHandler = () => {
        if (isShowcase || !triggers?.length || !triggers.includes('click')) return;
        handleDiceRoll();
    };

    const wrapperClassName = `${styles.space3d} ${modeClasses}`.trim();

    const cube = (
        <>
            {showGlyphInsetFilter ? (
                <svg className={styles.diceNumberInsetFilterSvg} aria-hidden width={0} height={0}>
                    <defs>
                        <filter
                            id={glyphInsetFilterId}
                            colorInterpolationFilters="sRGB"
                            x="-50%"
                            y="-50%"
                            width="200%"
                            height="200%"
                        >
                            <feGaussianBlur in="SourceAlpha" stdDeviation="1.25" result="blur" />
                            <feOffset in="blur" dx="1.5" dy="1.5" result="offsetBlur" />
                            <feComposite in="SourceAlpha" in2="offsetBlur" operator="out" result="inverse" />
                            <feFlood floodColor="#000000" floodOpacity="0.28" result="shadowColor" />
                            <feComposite in="shadowColor" in2="inverse" operator="in" result="innerShadow" />
                            <feComposite in="innerShadow" in2="SourceGraphic" operator="over" />
                        </filter>
                    </defs>
                </svg>
            ) : null}
            <div className={styles.box3d}>
                {faceArray.map((face, idx) => (
                    <div key={idx} className={face.className} style={face.style}>
                        {face.children}
                    </div>
                ))}
            </div>
        </>
    );

    if (isShowcase) {
        return (
            <div className={wrapperClassName} style={buttonStyles} aria-hidden>
                {cube}
            </div>
        );
    }

    return (
        <button type="button" className={wrapperClassName} style={buttonStyles} onClick={clickHandler}>
            {cube}
        </button>
    );
});

export default Dice;

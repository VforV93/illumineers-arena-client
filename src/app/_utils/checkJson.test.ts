import { describe, expect, it } from 'vitest';
import { parseInputAsDeckData, validateDeckJSON } from './checkJson';

const sampleCard = {
    id: '99_ROF',
    internal_name: 'improvise',
    count: 2,
    ink_colors: ['emerald'],
    type: 'action',
};

const largeDeck = Array.from({ length: 47 }, (_, index) => ({
    ...sampleCard,
    id: `${(index + 1).toString().padStart(2, '0')}_ROF`,
    internal_name: `card_${index}`,
}));

describe('parseInputAsDeckData', () => {
    it('accepts saved deck card arrays without JSON size limits', () => {
        const result = parseInputAsDeckData(largeDeck);
        expect(result.type).toBe('json');
        expect(result.data?.deck).toHaveLength(47);
    });

    it('accepts wrapped deck JSON objects', () => {
        const result = parseInputAsDeckData({ deck: [sampleCard] });
        expect(result.type).toBe('json');
        expect(result.data?.deck[0].id).toBe('99_ROF');
    });

    it('rejects plain-text deck lists', () => {
        const result = parseInputAsDeckData('2 Improvise\n1 Robin Hood - Timely Contestant');
        expect(result.type).toBe('invalid');
    });
});

describe('validateDeckJSON', () => {
    it('accepts large JSON strings above the old 5k limit', () => {
        const json = JSON.stringify(
            largeDeck.map((card, index) => ({
                ...card,
                internal_name: `very_long_internal_name_for_card_number_${index}_to_exceed_legacy_limit`,
            })),
        );
        expect(json.length).toBeGreaterThan(5000);
        expect(validateDeckJSON(json)?.deck).toHaveLength(47);
    });
});

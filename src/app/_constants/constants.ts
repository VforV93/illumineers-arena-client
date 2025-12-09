export enum MatchType {
    Custom = 'Custom',
    Private = 'Private',
    Quick = 'Quick',
}

export enum LorcanaGameFormat {
    Constructed = 'constructed',
    // NextSetPreview = 'nextSetPreview',
    // Infinity = 'infinity',
}

export const FormatLabels: Record<LorcanaGameFormat, string> = {
    [LorcanaGameFormat.Constructed]: 'Constructed'
    // [LorcanaGameFormat.NextSetPreview]: 'Next Set Preview',
    // [LorcanaGameFormat.Infinity]: 'Infinity',
};

export enum ZoneName {
    Base = 'base',
    Capture = 'capture',
    Deck = 'deck',
    Discard = 'discard',
    GroundArena = 'groundArena',
    Hand = 'hand',
    OutsideTheGame = 'outsideTheGame',
    Resource = 'resource',
    SpaceArena = 'spaceArena',
}
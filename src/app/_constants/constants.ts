export enum MatchType {
    Custom = 'Custom',
    Private = 'Private',
    Quick = 'Quick',
}

export enum LorcanaGameFormat {
    Structed = 'structed',
    NextSetPreview = 'nextSetPreview',
}

export const FormatLabels: Record<LorcanaGameFormat, string> = {
    [LorcanaGameFormat.Structed]: 'Structed',
    [LorcanaGameFormat.NextSetPreview]: 'Next Set Preview',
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
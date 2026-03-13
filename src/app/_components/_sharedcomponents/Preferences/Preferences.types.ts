export type IButtonType = {
    variant: 'concede' | 'standard';
    text?: string | React.ReactNode;
    buttonFnc?: () => void;
    disabled?: boolean;
}

export type IPreferenceOptions = {
    option: string,
    optionDescription: string,
}

export interface IVerticalTabsProps {
    tabs: string[];
    variant?: 'gameBoard' | 'homePage';
    /** When true, renders only the sidebar nav (SidebarContent + SidebarFooter). Use with contentOnly on another instance. */
    sidebarStyle?: boolean;
    /** When true, renders only the main content (TabsContent area). Requires controlled value/onValueChange. */
    contentOnly?: boolean;
    /** Controlled tab value (required when using contentOnly or sidebarStyle). */
    value?: string;
    /** Controlled tab change (required when using contentOnly or sidebarStyle). */
    onValueChange?: (value: string) => void;
}

export type IBlockedUser = {
    username: string,
}

export interface IPreferenceProps {
    isPreferenceOpen: boolean,
    sidebarOpen: boolean,
    tabs: string[],
    preferenceToggle?: () => void,
    variant?: 'gameBoard' | 'homePage'
    title?: string,
    subtitle?: string,
    /** When 'gameEnd', title is shown large (e.g. YOU WON! / YOU LOST). */
    titleVariant?: 'default' | 'gameEnd',
}
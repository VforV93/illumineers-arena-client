import { IUser } from './../../../_contexts/UserTypes';

export interface IControlHubProps {
    path?: string;
    sidebarOpen?: boolean;
    toggleSidebar?: () => void;
    user?: IUser | null;
    logout?: () => void;
    /** Called when the app title is clicked (e.g. on Unimplemented/DeckPage). Use for navigation to home. */
    onTitleClick?: () => void;
}

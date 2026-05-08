export enum Role {
    Common = 'Common',
    Legendary = 'Legendary',
    Enchanted = 'Enchanted',
    Iconic = 'Iconic',
    SuperMod = 'SuperMod',
    Bot = 'Bot',
}

export const roles_colors: Record<Role, string> = {
    [Role.Common]: 'rgba(255, 255, 255, 0.5)',
    [Role.Enchanted]: 'rgba(175, 38, 213, 0.7)',
    [Role.Legendary]: 'rgba(255, 217, 0, 0.7)',
    [Role.Iconic]: 'rgba(30, 143, 255, 0.7)', // 'rgba(255, 20, 147, 0.7)',
    [Role.SuperMod]: 'rgba(175, 38, 213, 0.7)',
    [Role.Bot]: 'rgba(233, 30, 99, 0.7)',
}
export const isCardBacksAvailable = (role: Role | undefined): boolean =>
    role ? (role === Role.SuperMod || role === Role.Iconic || role === Role.Enchanted || role === Role.Legendary || role === Role.Bot) : false;

export const isBannersAvailable = (role: Role | undefined): boolean =>
    role ? (role === Role.SuperMod || role === Role.Iconic || role === Role.Enchanted || role === Role.Legendary || role === Role.Bot) : false;



export const isCardVariantMapAvailable = (role: Role | undefined): boolean =>
    role ? (role === Role.SuperMod || role === Role.Iconic || role === Role.Enchanted || role === Role.Bot) : false;


export const isSuperModRole = (role: Role | undefined): boolean => role ? role === Role.SuperMod : false;

function isRole(value: string | null | undefined): value is Role {
    return value != null && (Object.values(Role) as string[]).includes(value);
}

export function parseRole(raw: string | null | undefined): Role {
    return isRole(raw) ? raw : Role.Common;
}

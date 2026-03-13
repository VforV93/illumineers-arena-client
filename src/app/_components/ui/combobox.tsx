'use client';

import * as React from 'react';
import { ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';

type AnyItem = any;

interface ComboboxContextValue {
    items: AnyItem[];
    filteredItems: AnyItem[];
    query: string;
    setQuery: (value: string) => void;
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    selectItem: (item: AnyItem) => void;
    itemToStringValue: (item: AnyItem) => string;
}

const ComboboxContext = React.createContext<ComboboxContextValue | undefined>(
    undefined,
);

const useComboboxContext = () => {
    const ctx = React.useContext(ComboboxContext);
    if (!ctx) {
        throw new Error('Combobox components must be used within <Combobox>');
    }
    return ctx;
};

export interface BaseComboboxProps {
    items: AnyItem[];
    value?: AnyItem | null;
    onValueChange?: (value: AnyItem | null) => void;
    itemToStringValue?: (item: AnyItem) => string;
    children: React.ReactNode;
}

export const Combobox: React.FC<BaseComboboxProps> = ({
    items,
    value,
    onValueChange,
    itemToStringValue = (item: AnyItem) =>
        typeof item === 'string' ? item : String(item),
    children,
}) => {
    const [query, setQuery] = React.useState(
        value ? itemToStringValue(value) : '',
    );
    const [isOpen, setIsOpen] = React.useState(false);
    const containerRef = React.useRef<HTMLDivElement | null>(null);

    const filteredItems = React.useMemo(
        () =>
            query
                ? items.filter((item) =>
                      itemToStringValue(item)
                          .toLowerCase()
                          .includes(query.toLowerCase()),
                  )
                : items,
        [items, query, itemToStringValue],
    );

    const selectItem = (item: AnyItem) => {
        onValueChange?.(item);
        setQuery(itemToStringValue(item));
        setIsOpen(false);
    };

    React.useEffect(() => {
        setQuery(value ? itemToStringValue(value) : '');
    }, [value, itemToStringValue]);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const ctxValue: ComboboxContextValue = {
        items,
        filteredItems,
        query,
        setQuery,
        isOpen,
        setIsOpen,
        selectItem,
        itemToStringValue,
    };

    return (
        <ComboboxContext.Provider value={ctxValue}>
            <div ref={containerRef} className="relative w-full">
                {children}
            </div>
        </ComboboxContext.Provider>
    );
};

export interface ComboboxInputProps
    extends React.InputHTMLAttributes<HTMLInputElement> {}

export const ComboboxInput = React.forwardRef<
    HTMLInputElement,
    ComboboxInputProps
>(({ className, onFocus, onChange, ...props }, ref) => {
    const { query, setQuery, setIsOpen } = useComboboxContext();

    return (
        <div className="relative">
            <input
                ref={ref}
                value={query}
                onFocus={(e) => {
                    setIsOpen(true);
                    onFocus?.(e);
                }}
                onChange={(e) => {
                    setQuery(e.target.value);
                    setIsOpen(true);
                    onChange?.(e);
                }}
                className={cn(
                    'border-white/50 flex h-9 w-full items-center rounded-md border bg-background px-3 pr-8 text-sm text-foreground shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
                    className,
                )}
                {...props}
            />
            <ChevronsUpDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
    );
});
ComboboxInput.displayName = 'ComboboxInput';

export interface ComboboxContentProps {
    children: React.ReactNode;
}

export const ComboboxContent: React.FC<ComboboxContentProps> = ({
    children,
}) => {
    const { isOpen } = useComboboxContext();
    if (!isOpen) return null;

    return (
        <div className="absolute z-50 mt-1 max-h-72 w-full overflow-y-auto rounded-md border border-border bg-popover text-popover-foreground shadow-md">
            {children}
        </div>
    );
};

export const ComboboxEmpty: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    const { filteredItems } = useComboboxContext();
    if (filteredItems.length > 0) return null;
    return (
        <div className="px-3 py-2 text-xs text-muted-foreground">{children}</div>
    );
};

export interface ComboboxListProps {
    children: (item: AnyItem) => React.ReactNode;
}

export const ComboboxList: React.FC<ComboboxListProps> = ({ children }) => {
    const { filteredItems } = useComboboxContext();
    return <div className="py-1">{filteredItems.map((item) => children(item))}</div>;
};

export interface ComboboxItemProps {
    value: AnyItem;
    children: React.ReactNode;
}

export const ComboboxItem: React.FC<ComboboxItemProps> = ({
    value,
    children,
}) => {
    const { selectItem, itemToStringValue } = useComboboxContext();

    return (
        <button
            type="button"
            className="flex w-full cursor-pointer items-center px-3 py-1.5 text-sm text-left hover:bg-accent hover:text-accent-foreground"
            onClick={() => selectItem(value)}
        >
            <span className="truncate">{children ?? itemToStringValue(value)}</span>
        </button>
    );
};


import React from "react";
import { cn } from "@/lib/utils";

interface ToggleButtonGroupProps<T extends string> {
    options: readonly T[];
    /** Currently selected values. For single-select, wrap in a Set with one element. */
    selected: Set<T>;
    onToggle: (value: T) => void;
    /** Render label for each option. Defaults to the value itself. */
    renderLabel?: (value: T) => React.ReactNode;
    /** "sm" = text-sm px-4 py-2.5/1.5, "xs" = text-xs px-4/3 py-2/1 */
    size?: "sm" | "xs";
    className?: string;
}

export function ToggleButtonGroup<T extends string>({
    options,
    selected,
    onToggle,
    renderLabel,
    size = "sm",
    className,
}: ToggleButtonGroupProps<T>) {
    const sizeClasses =
        size === "sm"
            ? "px-4 py-2.5 sm:py-1.5 text-sm"
            : "px-4 py-2 sm:px-3 sm:py-1 text-xs";

    return (
        <div
            className={cn(
                "flex items-center rounded-md border border-border overflow-hidden",
                className,
            )}
        >
            {options.map((opt) => (
                <button
                    key={opt}
                    type="button"
                    onClick={() => onToggle(opt)}
                    className={cn(
                        sizeClasses,
                        "transition-colors",
                        selected.has(opt)
                            ? "bg-primary text-primary-foreground font-medium"
                            : "text-muted-foreground hover:bg-muted/60",
                    )}
                >
                    {renderLabel ? renderLabel(opt) : opt}
                </button>
            ))}
        </div>
    );
}

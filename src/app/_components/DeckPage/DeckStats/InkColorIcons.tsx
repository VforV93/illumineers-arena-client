"use client";

import React from "react";

const SIZE_CLASS: Record<"sm" | "md", string> = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
};

interface InkColorIconsProps {
    /** Slash-separated color string, e.g. "amber/steel" */
    colors: string;
    /** Icon size — sm = 16px, md = 20px (default: sm) */
    size?: "sm" | "md";
    /** Extra classes applied to the wrapper div */
    className?: string;
}

export const InkColorIcons: React.FC<InkColorIconsProps> = ({
    colors,
    size = "sm",
    className = "flex items-center gap-0.5",
}) => {
    const colorList = colors.split("/").map((c) => c.trim());
    return (
        <div className={className}>
            {colorList.map((color) => (
                <div
                    key={color}
                    className={`${SIZE_CLASS[size]} bg-contain bg-no-repeat bg-center flex-shrink-0`}
                    style={{ backgroundImage: `url(/lorcana/inks/${color}.svg)` }}
                    title={color.charAt(0).toUpperCase() + color.slice(1)}
                />
            ))}
        </div>
    );
};

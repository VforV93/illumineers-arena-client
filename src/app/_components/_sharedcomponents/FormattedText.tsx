
import React, { CSSProperties } from 'react';
import Image from 'next/image';

const FormattedText: React.FC<{ text: string, style?: CSSProperties }> = ({ text, style }) => {
    const parts = text.split(/(\[[^\]]+\]|<EXERT>|<INK_COST>|<STRENGTH>|<LORE>|<WILLPOWER>|\n)/g);

    return (
        <>
            {parts.map((part, index) => {
                if (part.startsWith('[') && part.endsWith(']')) {
                    // Text in brackets - make it bold
                    const boldText = part.slice(1, -1);
                    return <strong key={index}>{boldText}</strong>;
                } else if (part === '<EXERT>') {
                    // Replace with Exert image
                    return (
                        <Image
                            key={index}
                            src="/lorcana/ability/Exert.svg"
                            alt="Exert"
                            width={20}
                            height={20}
                            style={{ verticalAlign: 'middle', margin: '0 2px', ...style }}
                        />
                    );
                } else if (part === '<INK_COST>') {
                    // Replace with InkCost image
                    return (
                        <Image
                            key={index}
                            src="/lorcana/ability/InkCost.svg"
                            alt="Ink Cost"
                            width={20}
                            height={20}
                            style={{ verticalAlign: 'middle', margin: '0 2px', ...style }}
                        />
                    );
                } else if (part === '<STRENGTH>') {
                    // Replace with Strength image
                    return (
                        <Image
                            key={index}
                            src="/lorcana/ability/Strength.svg"
                            alt="Strength"
                            width={20}
                            height={20}
                            style={{ verticalAlign: 'middle', margin: '0 2px', ...style }}
                        />
                    );
                } else if (part === '<LORE>') {
                    // Replace with Lore image
                    return (
                        <Image
                            key={index}
                            src="/lorcana/ability/Lore.svg"
                            alt="Lore"
                            width={20}
                            height={20}
                            style={{ verticalAlign: 'middle', margin: '0 2px', ...style }}
                        />
                    );
                } else if (part === '<WILLPOWER>') {
                    // Replace with Willpower image
                    return (
                        <Image
                            key={index}
                            src="/lorcana/ability/Willpower.svg"
                            alt="Willpower"
                            width={20}
                            height={20}
                            style={{ verticalAlign: 'middle', margin: '0 2px', ...style }}
                        />
                    );
                } else if (part === '\n') {
                    // New line
                    return <br key={index} />;
                } else {
                    // Regular text
                    return <span key={index}>{part}</span>;
                }
            })}
        </>
    );
};

export default FormattedText;
import type { Meta, StoryObj } from "@storybook/react";
import React, { useState } from "react";
import { MultiSelectFilter } from "./MultiSelectFilter";
import type { MultiSelectOption } from "./MultiSelectFilter";

const setOptions: MultiSelectOption[] = [
    { value: "set9", label: "Fabled" },
    { value: "set10", label: "Whispers in the Well" },
    { value: "set11", label: "Winterspell" },
];

const queueOptions: MultiSelectOption[] = [
    { value: "Quick", label: "Quick" },
    { value: "Custom", label: "Custom" },
    { value: "Private", label: "Private" },
];

const formatOptions: MultiSelectOption[] = [
    { value: "core", label: "Core" },
    { value: "infinity", label: "Infinity" },
];

const modeOptions: MultiSelectOption[] = [
    { value: "bestOfOne", label: "Best of 1" },
    { value: "bestOfThree", label: "Best of 3" },
];

const meta: Meta<typeof MultiSelectFilter> = {
    title: "UI/MultiSelectFilter",
    component: MultiSelectFilter,
};

export default meta;

type Story = StoryObj<typeof MultiSelectFilter>;

function ControlledFilter(props: {
    label: string;
    options: MultiSelectOption[];
    initialSelected?: string[];
}) {
    const [selected, setSelected] = useState<string[]>(props.initialSelected ?? []);
    return (
        <div className="flex flex-col gap-3">
            <MultiSelectFilter
                label={props.label}
                options={props.options}
                selected={selected}
                onChange={(next) => setSelected(next ?? [])}
            />
            <p className="text-xs text-muted-foreground">
                Selected: {selected.length === 0 ? "(all)" : selected.join(", ")}
            </p>
        </div>
    );
}

export const SetFilter: Story = {
    render: () => (
        <ControlledFilter
            label="Sets"
            options={setOptions}
            initialSelected={["set11"]}
        />
    ),
};

export const AllSelected: Story = {
    render: () => (
        <ControlledFilter label="Sets" options={setOptions} initialSelected={[]} />
    ),
};

export const QueueFilter: Story = {
    render: () => (
        <ControlledFilter label="Queues" options={queueOptions} />
    ),
};

export const FormatFilter: Story = {
    render: () => (
        <ControlledFilter label="Formats" options={formatOptions} />
    ),
};

export const ModeFilter: Story = {
    render: () => (
        <ControlledFilter label="Modes" options={modeOptions} />
    ),
};

export const FilterRow: Story = {
    render: () => {
        const [sets, setSets] = useState<string[]>(["set11"]);
        const [queues, setQueues] = useState<string[]>([]);
        const [formats, setFormats] = useState<string[]>([]);
        const [modes, setModes] = useState<string[]>([]);
        return (
            <div className="flex flex-wrap gap-2">
                <MultiSelectFilter label="Sets" options={setOptions} selected={sets} onChange={(n) => setSets(n ?? [])} />
                <MultiSelectFilter label="Queues" options={queueOptions} selected={queues} onChange={(n) => setQueues(n ?? [])} />
                <MultiSelectFilter label="Formats" options={formatOptions} selected={formats} onChange={(n) => setFormats(n ?? [])} />
                <MultiSelectFilter label="Modes" options={modeOptions} selected={modes} onChange={(n) => setModes(n ?? [])} />
            </div>
        );
    },
};

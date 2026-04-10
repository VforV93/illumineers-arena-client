import type { Meta, StoryObj } from "@storybook/react";
import React, { useState } from "react";
import { DateRangeFilter } from "./DateRangeFilter";

const meta: Meta<typeof DateRangeFilter> = {
    title: "Account/DateRangeFilter",
    component: DateRangeFilter,
    parameters: { layout: "centered" },
};

export default meta;

type Story = StoryObj<typeof DateRangeFilter>;

function Controlled(props: { initialStart?: string; initialEnd?: string }) {
    const [startDate, setStartDate] = useState<string | undefined>(props.initialStart);
    const [endDate, setEndDate] = useState<string | undefined>(props.initialEnd);
    return (
        <div className="flex flex-col gap-3">
            <DateRangeFilter
                startDate={startDate}
                endDate={endDate}
                onChange={(s, e) => {
                    setStartDate(s);
                    setEndDate(e);
                }}
            />
            <p className="text-xs text-muted-foreground">
                start: {startDate ?? "–"} / end: {endDate ?? "–"}
            </p>
        </div>
    );
}

export const AllTime: Story = {
    render: () => <Controlled />,
};

export const PresetActive: Story = {
    render: () => (
        <Controlled
            initialStart={new Date(Date.now() - 7 * 86400000).toISOString()}
        />
    ),
};

export const CustomRange: Story = {
    render: () => (
        <Controlled
            initialStart="2026-01-01T00:00:00.000Z"
            initialEnd="2026-03-31T23:59:59.999Z"
        />
    ),
};

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

import type {
    ListeningActivityPoint,
} from "../../types/analytics";

interface ListeningActivityChartProps {
    data: ListeningActivityPoint[];
}

export function ListeningActivityChart({
    data,
}: ListeningActivityChartProps) {
    return (
        <div className="h-64 min-w-0 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={data}
                    accessibilityLayer
                >
                    <CartesianGrid
                        vertical={false}
                        stroke="var(--ds-separator)"
                        strokeDasharray="3 3"
                        opacity={0.5}
                    />

                    <XAxis
                        dataKey="label"
                        axisLine={false}
                        tickLine={false}
                        tick={{
                            fill: "var(--ds-text-secondary)",
                            fontSize: 11,
                        }}
                        minTickGap={20}
                    />

                    <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{
                            fill: "var(--ds-text-secondary)",
                            fontSize: 11,
                        }}
                        tickFormatter={value =>
                            `${Math.round(value)}m`
                        }
                    />

                    <Tooltip
                        formatter={value => [
                            Number(value).toFixed(1),
                            "Minutes listened",
                        ]}
                        contentStyle={{
                            background: "var(--ds-surface)",
                            borderColor: "var(--ds-separator)",
                            borderRadius: 10,
                            color: "var(--ds-text-primary)",
                        }}
                        itemStyle={{
                            color: "var(--ds-text-primary)",
                        }}
                        cursor={{
                            fill: "var(--ds-control)",
                            opacity: 0.4,
                        }}
                    />

                    <Bar
                        dataKey="minutes"
                        fill="var(--ds-accent)"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={32}
                        isAnimationActive={false}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
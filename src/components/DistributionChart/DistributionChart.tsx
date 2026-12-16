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
    DistributionPoint,
} from "../../types/analytics";

interface DistributionChartProps {
    data: DistributionPoint[];
    color?: string;
    metric?: "minutes" | "plays";
}

export function DistributionChart({
    data,
    color = "var(--ds-accent)",
    metric = "minutes",
}: DistributionChartProps) {
    return (
        <div className="h-64 min-w-0 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} accessibilityLayer>
                    <CartesianGrid
                        vertical={false}
                        stroke="var(--ds-separator)"
                        opacity={0.4}
                        strokeDasharray="3 3"
                    />

                    <XAxis
                        dataKey="label"
                        axisLine={false}
                        tickLine={false}
                        minTickGap={12}
                        tick={{
                            fill: "var(--ds-text-secondary)",
                            fontSize: 11,
                        }}
                    />

                    <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{
                            fill: "var(--ds-text-secondary)",
                            fontSize: 11,
                        }}
                        tickFormatter={value =>
                            metric === "minutes"
                                ? `${+(value / 60).toFixed(1)}h`
                                : value.toLocaleString()
                        }
                    />

                    <Tooltip
                        formatter={value => [
                            metric === "minutes"
                                ? `${(Number(value) / 60).toFixed(2)}h`
                                : Number(value).toLocaleString(),
                            metric === "minutes"
                                ? "Listening time"
                                : "Plays",
                        ]}
                        contentStyle={{
                            background: "var(--ds-surface)",
                            borderColor: "var(--ds-separator)",
                            borderRadius: 12,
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
                        dataKey={metric}
                        fill={color}
                        radius={[5, 5, 0, 0]}
                        maxBarSize={40}
                        isAnimationActive={false}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
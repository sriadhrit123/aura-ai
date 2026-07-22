import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";
import { Message, Personality } from "../types";
import { BarChart3 } from "lucide-react";

interface UsageChartProps {
  personality: Personality;
  messages: Message[];
}

const getHexColor = (id: string) => {
  switch (id) {
    case "assistant":
      return "#4f46e5"; // Indigo-600
    case "coder":
      return "#059669"; // Emerald-600
    case "writer":
      return "#d97706"; // Amber-600
    case "tutor":
      return "#0284c7"; // Sky-600
    case "coach":
      return "#e11d48"; // Rose-600
    default:
      return "#262626"; // Neutral-800
  }
};

const getLightHexColor = (id: string) => {
  switch (id) {
    case "assistant":
      return "#e0e7ff"; // Indigo-100
    case "coder":
      return "#d1fae5"; // Emerald-100
    case "writer":
      return "#fef3c7"; // Amber-100
    case "tutor":
      return "#e0f2fe"; // Sky-100
    case "coach":
      return "#ffe4e6"; // Rose-100
    default:
      return "#f5f5f5"; // Neutral-100
  }
};

export function UsageChart({ personality, messages }: UsageChartProps) {
  // Generate last 7 days of daily message counts
  const data = React.useMemo(() => {
    const days = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      d.setHours(0, 0, 0, 0);
      days.push({
        date: d,
        label: d.toLocaleDateString([], { weekday: "short" }), // "Mon", "Tue"...
        dateString: d.toDateString(),
        count: 0,
        userCount: 0,
        assistantCount: 0
      });
    }

    messages.forEach((msg) => {
      if (!msg.timestamp) return;
      const msgDate = new Date(msg.timestamp);
      const msgDateString = msgDate.toDateString();

      const dayObj = days.find((day) => day.dateString === msgDateString);
      if (dayObj) {
        dayObj.count++;
        if (msg.role === "user") {
          dayObj.userCount++;
        } else {
          dayObj.assistantCount++;
        }
      }
    });

    return days.map((day) => ({
      name: day.label,
      count: day.count,
      userCount: day.userCount,
      assistantCount: day.assistantCount
    }));
  }, [messages]);

  const totalMessages = React.useMemo(() => {
    return data.reduce((sum, d) => sum + d.count, 0);
  }, [data]);

  const activeColor = getHexColor(personality.id);
  const activeBgColor = getLightHexColor(personality.id);

  return (
    <div className="flex flex-col p-4 bg-neutral-50/50 rounded-xl border border-neutral-200/50">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5 text-neutral-700">
          <BarChart3 className="w-3.5 h-3.5" style={{ color: activeColor }} />
          <span className="text-[11px] font-bold uppercase tracking-wider font-mono">
            Usage Statistics
          </span>
        </div>
        <span
          className="text-[10px] font-mono px-1.5 py-0.5 rounded-md font-semibold transition-colors duration-500"
          style={{ backgroundColor: activeBgColor, color: activeColor }}
        >
          {totalMessages} {totalMessages === 1 ? "msg" : "msgs"}
        </span>
      </div>

      {totalMessages === 0 ? (
        <div className="flex flex-col items-center justify-center py-6 px-2 text-center border border-dashed border-neutral-200 rounded-lg bg-white">
          <p className="text-[11px] text-neutral-400 font-medium">No activity in last 7 days</p>
          <p className="text-[9px] text-neutral-400 mt-0.5 leading-snug">
            Send a message to update this chart
          </p>
        </div>
      ) : (
        <div className="w-full h-24 mt-1 bg-white p-1.5 rounded-lg border border-neutral-150 shadow-3xs">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 5, right: 5, left: -32, bottom: 0 }}
            >
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 9, fill: "#888888", fontWeight: 500 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                tick={{ fontSize: 9, fill: "#888888" }}
              />
              <Tooltip
                cursor={{ fill: "rgba(0, 0, 0, 0.02)", radius: 4 }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const item = payload[0].payload;
                    return (
                      <div className="bg-neutral-900 text-white p-2 rounded-lg text-[10px] shadow-lg font-sans border border-neutral-800 space-y-0.5 leading-none">
                        <p className="font-bold text-neutral-300">{item.name}</p>
                        <p className="text-white mt-1">
                          Total: <span className="font-bold">{item.count}</span>
                        </p>
                        {item.count > 0 && (
                          <div className="text-[9px] text-neutral-400 mt-0.5 space-y-0.5">
                            <p>User: {item.userCount}</p>
                            <p>AI: {item.assistantCount}</p>
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.count > 0 ? activeColor : "#e5e5e5"}
                    opacity={entry.count > 0 ? 0.9 : 0.4}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

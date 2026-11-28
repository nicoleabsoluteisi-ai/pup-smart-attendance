import React from "react";
import { View, Text } from "react-native";
import Svg, { Circle, G } from "react-native-svg";
import { distribution } from "../../data/mock";

const SIZE = 170;
const STROKE = 26;
const R = (SIZE - STROKE) / 2;
const C = 2 * Math.PI * R;

const segments = [
  { label: "Present", value: distribution.present, color: "#800000" },
  { label: "Late", value: distribution.late, color: "#FFCC00" },
  { label: "Absent", value: distribution.absent, color: "#FF6B6B" },
];

export default function StatusDistribution() {
  const total = segments.reduce((s, x) => s + x.value, 0);
  let offset = 0;

  return (
    <View
      className="rounded-2xl bg-white p-5 shadow-md"
      style={{ minWidth: 300, elevation: 3 }}
    >
      <Text className="text-xl font-extrabold text-maroon">
        Status Distribution
      </Text>

      <View className="mt-4 flex-row items-center justify-around">
        <View style={{ width: SIZE, height: SIZE }}>
          <Svg width={SIZE} height={SIZE}>
            <G rotation={-90} origin={`${SIZE / 2}, ${SIZE / 2}`}>
              {segments.map((s) => {
                const len = (s.value / total) * C;
                const el = (
                  <Circle
                    key={s.label}
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={R}
                    stroke={s.color}
                    strokeWidth={STROKE}
                    strokeDasharray={`${len} ${C - len}`}
                    strokeDashoffset={-offset}
                    fill="none"
                  />
                );
                offset += len;
                return el;
              })}
            </G>
          </Svg>
          <View className="absolute inset-0 items-center justify-center">
            <Text className="text-2xl font-extrabold text-black">
              {distribution.rate}%
            </Text>
            <Text className="text-xs text-black">Attendance</Text>
            <Text className="text-xs text-black">Rate</Text>
          </View>
        </View>

        <View>
          {segments.map((s) => (
            <View key={s.label} className="mb-3 flex-row items-center">
              <View
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: s.color }}
              />
              <Text className="ml-2 w-14 text-xs text-black">{s.label}</Text>
              <Text className="text-xs text-black">{s.value}%</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

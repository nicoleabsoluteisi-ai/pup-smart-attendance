import React from "react";
import { View, Text } from "react-native";
import { trend } from "../../data/mock";

const CHART_HEIGHT = 180;
const TICKS = [100, 75, 50, 25, 0];

export default function AttendanceTrend() {
  return (
    <View
      className="flex-1 rounded-2xl bg-white p-5 shadow-md"
      style={{ minWidth: 300, elevation: 3 }}
    >
      <Text className="text-xl font-extrabold text-maroon">
        Attendance Trend
      </Text>

      <View className="mt-5 flex-row">
        {/* Y axis */}
        <View style={{ height: CHART_HEIGHT }} className="mr-3 justify-between">
          {TICKS.map((t) => (
            <Text
              key={t}
              className="text-right text-sm text-black"
              style={{ width: 28 }}
            >
              {t}
            </Text>
          ))}
        </View>

        {/* Bars */}
        <View className="flex-1 border-b border-l border-gray-400">
          <View
            style={{ height: CHART_HEIGHT }}
            className="flex-row items-end justify-around"
          >
            {trend.map((d) => (
              <View key={d.day} className="items-center" style={{ width: 56 }}>
                <Text className="mb-1 text-xs font-bold text-black">
                  {d.value}%
                </Text>
                <View
                  className="w-full bg-maroon"
                  style={{ height: (d.value / 100) * (CHART_HEIGHT - 20) }}
                />
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* X labels */}
      <View className="mt-2 flex-row" style={{ paddingLeft: 40 }}>
        <View className="flex-1 flex-row justify-around">
          {trend.map((d) => (
            <View key={d.day} className="items-center" style={{ width: 56 }}>
              <Text className="text-xs font-bold text-black">{d.day}</Text>
              <Text className="text-xs font-bold text-black">{d.date}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

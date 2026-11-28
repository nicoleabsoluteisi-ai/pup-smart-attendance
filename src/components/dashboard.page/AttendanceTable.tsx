import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { todaysAttendance } from "../../data/mock";
import StatusBadge from "./StatusBadge";

const COLS = [
  { key: "date", label: "Date", w: 130 },
  { key: "studentId", label: "Student ID", w: 120 },
  { key: "name", label: "Name", w: 220 },
  { key: "className", label: "Class", w: 120 },
  { key: "timeIn", label: "Time In", w: 110 },
  { key: "status", label: "Status", w: 120 },
] as const;

export default function AttendanceTable({
  onViewDetails,
}: {
  onViewDetails?: () => void;
}) {
  return (
    <View
      className="rounded-2xl bg-white p-5 shadow-md"
      style={{ elevation: 3 }}
    >
      <View className="flex-row items-center justify-between">
        <Text className="text-xl font-extrabold text-maroon">
          Today’s Attendance
        </Text>
        <Pressable onPress={onViewDetails} className="flex-row items-center">
          <Text className="text-base font-extrabold text-maroon">
            View Details
          </Text>
          <MaterialCommunityIcons
            name="arrow-right"
            size={20}
            color="#800000"
            style={{ marginLeft: 6 }}
          />
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mt-4"
      >
        <View className="overflow-hidden rounded-lg border border-maroon-border">
          {/* Header */}
          <View className="flex-row bg-maroon-light">
            {COLS.map((c) => (
              <View
                key={c.key}
                style={{ width: c.w }}
                className="items-center py-4"
              >
                <Text className="text-base font-extrabold text-maroon">
                  {c.label}
                </Text>
              </View>
            ))}
          </View>

          {/* Rows */}
          {todaysAttendance.map((row) => (
            <View
              key={row.id}
              className="flex-row items-center border-t border-maroon-border bg-white"
            >
              {COLS.map((c) => (
                <View
                  key={c.key}
                  style={{ width: c.w }}
                  className="items-center justify-center py-4"
                >
                  {c.key === "status" ? (
                    <StatusBadge status={row.status} />
                  ) : (
                    <Text className="text-sm text-black">{row[c.key]}</Text>
                  )}
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

import React from "react";
import { View, Text } from "react-native";
import type { AttendanceStatus } from "../../data/mock";

const styles: Record<AttendanceStatus, { bg: string; dot: string; text: string; border: string }> = {
  Present: { bg: "#E6F7EC", dot: "#2E9E4F", text: "#1E7A3A", border: "#9AD7AF" },
  Late: { bg: "#FFF8D6", dot: "#FFCC00", text: "#B8860B", border: "#F0D96A" },
  Absent: { bg: "#FDE8E8", dot: "#E03C3C", text: "#B02020", border: "#F2A6A6" },
};

export default function StatusBadge({ status }: { status: AttendanceStatus }) {
  const s = styles[status];
  return (
    <View
      className="flex-row items-center self-center rounded-md border px-3 py-1"
      style={{ backgroundColor: s.bg, borderColor: s.border }}
    >
      <View className="mr-1.5 h-2 w-2 rounded-full" style={{ backgroundColor: s.dot }} />
      <Text className="text-xs font-semibold" style={{ color: s.text }}>
        {status}
      </Text>
    </View>
  );
}

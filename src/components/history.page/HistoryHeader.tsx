import React from "react";
import { View, Text } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function HistoryHeader({ compact = false }: { compact?: boolean }) {
  return (
    <View className="flex-row items-start justify-between">
      <View>
        <Text className={`${compact ? "text-3xl" : "text-5xl"} font-extrabold text-maroon`}>
          Attendance History
        </Text>
        <Text className="mt-1 text-sm font-semibold text-maroon">View and manage past attendance records.</Text>
      </View>

      <View className="flex-row items-center">
        <View className="rounded-full border border-maroon bg-white px-5 py-2.5">
          <Text className="text-base font-extrabold text-maroon">Amari</Text>
        </View>
        <View className="-ml-4 h-14 w-14 items-center justify-center rounded-full border-2 border-maroon bg-maroon-border">
          <MaterialCommunityIcons name="account" size={34} color="#800000" />
        </View>
      </View>
    </View>
  );
}

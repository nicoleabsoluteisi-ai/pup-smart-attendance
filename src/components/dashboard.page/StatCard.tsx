import React from "react";
import { View, Text } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

interface Props {
  value: number;
  label: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  iconColor: string;
  iconBg: string;
}

export default function StatCard({ value, label, icon, iconColor, iconBg }: Props) {
  return (
    <View className="flex-1 overflow-hidden rounded-xl border border-maroon bg-white" style={{ minWidth: 160 }}>
      <View className="h-2.5 bg-maroon" />
      <View className="flex-row items-center px-4 py-4">
        <View className="h-11 w-11 items-center justify-center rounded-lg" style={{ backgroundColor: iconBg }}>
          <MaterialCommunityIcons name={icon} size={26} color={iconColor} />
        </View>
        <View className="ml-4 flex-1 items-center">
          <Text className="text-3xl font-extrabold text-maroon">{value}</Text>
          <Text className="text-base text-maroon">{label}</Text>
        </View>
      </View>
    </View>
  );
}

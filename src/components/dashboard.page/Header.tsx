import React from "react";
import { View, Text } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function Header({ compact = false }: { compact?: boolean }) {
  return (
    <View className="flex-row items-start justify-between">
      <View>
        <Text className={`${compact ? "text-3xl" : "text-5xl"} font-extrabold text-maroon`}>
          Dashboard
        </Text>
        <View className="mt-1 flex-row items-center">
          <MaterialCommunityIcons name="check-circle" size={18} color="#2E9E4F" />
          <Text className="ml-2 text-xs font-bold text-maroon">System Status: RFID Connected</Text>
        </View>
      </View>

      <View className="flex-row items-center">
        <View className="rounded-full border border-maroon bg-white px-5 py-2.5">
          <Text className="text-base font-extrabold text-maroon">Welcome Professor!</Text>
        </View>
        {/* Avatar placeholder — swap for <Image source={require("../../assets/avatar.png")} /> */}
        <View className="-ml-4 h-14 w-14 items-center justify-center rounded-full border-2 border-maroon bg-maroon-border">
          <MaterialCommunityIcons name="account" size={34} color="#800000" />
        </View>
      </View>
    </View>
  );
}

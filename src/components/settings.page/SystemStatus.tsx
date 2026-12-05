import React from "react";
import { View, Text, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function SystemStatus() {
  return (
    <View className="mt-6 flex-col gap-6">
      {/* System Status Section */}
      <View className="rounded-2xl bg-white p-5 shadow-md" style={{ elevation: 3 }}>
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <MaterialCommunityIcons name="check-circle" size={24} color="#2E9E4F" />
            <Text className="ml-3 text-xl font-extrabold text-maroon">System Status</Text>
          </View>
          <Pressable className="rounded-lg border border-maroon bg-maroon-soft px-4 py-2">
            <Text className="text-sm font-bold text-maroon">Refresh</Text>
          </Pressable>
        </View>
        <Text className="mt-2 text-sm text-gray-600">Last checked: 10:24 AM</Text>

        {/* Status Cards */}
        <View className="mt-4 flex-row gap-4">
          {/* RFID Reader Card */}
          <View className="flex-1 rounded-xl border border-maroon-border bg-maroon-soft p-4">
            <View className="flex-row items-center">
              <MaterialCommunityIcons name="radio-tower" size={28} color="#800000" />
              <Text className="ml-3 text-lg font-bold text-maroon">RFID Reader</Text>
            </View>
            <Text className="mt-2 text-sm font-semibold text-gray-700">Connected</Text>
            <View className="mt-2 self-start rounded-full bg-green-100 px-3 py-1">
              <Text className="text-xs font-bold text-green-700">Working</Text>
            </View>
          </View>

          {/* Database Card */}
          <View className="flex-1 rounded-xl border border-maroon-border bg-maroon-soft p-4">
            <View className="flex-row items-center">
              <MaterialCommunityIcons name="database" size={28} color="#800000" />
              <Text className="ml-3 text-lg font-bold text-maroon">Database</Text>
            </View>
            <Text className="mt-2 text-sm font-semibold text-gray-700">Online</Text>
            <View className="mt-2 self-start rounded-full bg-green-100 px-3 py-1">
              <Text className="text-xs font-bold text-green-700">Healthy</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Data & Backup Section */}
      <View className="rounded-2xl bg-white p-5 shadow-md" style={{ elevation: 3 }}>
        <View className="flex-row items-center">
          <MaterialCommunityIcons name="folder" size={24} color="#800000" />
          <Text className="ml-3 text-xl font-extrabold text-maroon">Data & Backup</Text>
        </View>
        <Text className="mt-2 text-sm text-gray-600">Keep your attendance records safe.</Text>

        {/* Automatic Backup */}
        <View className="mt-4">
          <Text className="text-sm font-bold text-maroon">Automatic backup</Text>
          <Text className="mt-1 text-xs text-gray-600">Last backup: Today, 2:00 AM</Text>
          <View className="mt-2 flex-row items-center justify-between rounded-lg border border-maroon-border bg-maroon-soft px-4 py-3">
            <Text className="text-base text-black">Monthly</Text>
            <MaterialCommunityIcons name="chevron-down" size={20} color="#800000" />
          </View>
        </View>

        {/* Backup Now */}
        <View className="mt-4">
          <Text className="text-sm font-bold text-maroon">Backup now</Text>
          <Text className="mt-1 text-xs text-gray-600">Saves a copy of all records immediately</Text>
          <Pressable className="mt-2 self-start rounded-lg bg-maroon px-6 py-3">
            <Text className="text-base font-bold text-white">Backup Now</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

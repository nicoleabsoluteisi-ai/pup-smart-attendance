import React from "react";
import { View, Text, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { classOptions, statusOptions } from "../../data/mock";

interface Props {
  dateRange: string;
  selectedClass: string;
  selectedStatus: string;
  onDateRangeChange: (value: string) => void;
  onClassChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onReset: () => void;
  onViewRecord: () => void;
}

export default function FilterSection({
  dateRange,
  selectedClass,
  selectedStatus,
  onDateRangeChange,
  onClassChange,
  onStatusChange,
  onReset,
  onViewRecord,
}: Props) {
  return (
    <View className="mt-6 rounded-2xl bg-white p-5 shadow-md" style={{ elevation: 3 }}>
      <View className="flex-row flex-wrap items-end gap-4">
        {/* Date Range */}
        <View className="flex-1 min-w-[200px]">
          <Text className="mb-2 text-sm font-bold text-maroon">Date Range</Text>
          <View className="flex-row items-center rounded-lg border border-maroon-border bg-maroon-soft px-4 py-3">
            <MaterialCommunityIcons name="calendar" size={20} color="#800000" />
            <Text className="ml-2 text-base text-black">{dateRange}</Text>
          </View>
        </View>

        {/* Class Filter */}
        <View className="flex-1 min-w-[180px]">
          <Text className="mb-2 text-sm font-bold text-maroon">Class</Text>
          <View className="flex-row items-center justify-between rounded-lg border border-maroon-border bg-maroon-soft px-4 py-3">
            <Text className="text-base text-black">{selectedClass}</Text>
            <MaterialCommunityIcons name="chevron-down" size={20} color="#800000" />
          </View>
        </View>

        {/* Status Filter */}
        <View className="flex-1 min-w-[180px]">
          <Text className="mb-2 text-sm font-bold text-maroon">Status</Text>
          <View className="flex-row items-center justify-between rounded-lg border border-maroon-border bg-maroon-soft px-4 py-3">
            <Text className="text-base text-black">{selectedStatus}</Text>
            <MaterialCommunityIcons name="chevron-down" size={20} color="#800000" />
          </View>
        </View>

        {/* Action Buttons */}
        <View className="flex-row gap-3 pb-1">
          <Pressable
            onPress={onReset}
            className="rounded-lg border-2 border-maroon bg-white px-6 py-3"
          >
            <Text className="text-base font-bold text-maroon">Reset</Text>
          </Pressable>
          <Pressable
            onPress={onViewRecord}
            className="rounded-lg bg-maroon px-6 py-3"
          >
            <Text className="text-base font-bold text-white">View Record</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

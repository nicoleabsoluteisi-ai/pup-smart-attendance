import React from "react";
import { View, Text, TextInput } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { classOptions, statusOptions } from "../../data/mock";

interface Props {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  dateRange: string;
  onDateRangeChange: (value: string) => void;
  selectedClass: string;
  onClassChange: (value: string) => void;
  selectedStatus: string;
  onStatusChange: (value: string) => void;
}

export default function HistoryFilterBar({
  searchQuery,
  onSearchChange,
  dateRange,
  onDateRangeChange,
  selectedClass,
  onClassChange,
  selectedStatus,
  onStatusChange,
}: Props) {
  return (
    <View className="mt-6 flex-row flex-wrap gap-4">
      {/* Search Input */}
      <View className="flex-1 min-w-[250px]">
        <View className="flex-row items-center rounded-lg border border-maroon-border bg-white px-4 py-3">
          <MaterialCommunityIcons name="magnify" size={20} color="#800000" />
          <TextInput
            className="ml-2 flex-1 text-base text-black"
            placeholder="Search by name or student ID..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={onSearchChange}
          />
        </View>
      </View>

      {/* Date Range */}
      <View className="w-48">
        <View className="flex-row items-center justify-between rounded-lg border border-maroon-border bg-white px-4 py-3">
          <MaterialCommunityIcons name="calendar" size={20} color="#800000" />
          <Text className="ml-2 text-base text-black flex-1">{dateRange}</Text>
          <MaterialCommunityIcons name="chevron-down" size={20} color="#800000" />
        </View>
      </View>

      {/* Class Filter */}
      <View className="w-40">
        <View className="flex-row items-center justify-between rounded-lg border border-maroon-border bg-white px-4 py-3">
          <Text className="text-base text-black flex-1">{selectedClass}</Text>
          <MaterialCommunityIcons name="chevron-down" size={20} color="#800000" />
        </View>
      </View>

      {/* Status Filter */}
      <View className="w-40">
        <View className="flex-row items-center justify-between rounded-lg border border-maroon-border bg-white px-4 py-3">
          <Text className="text-base text-black flex-1">{selectedStatus}</Text>
          <MaterialCommunityIcons name="chevron-down" size={20} color="#800000" />
        </View>
      </View>
    </View>
  );
}

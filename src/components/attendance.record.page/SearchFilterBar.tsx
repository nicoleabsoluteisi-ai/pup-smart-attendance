import React from "react";
import { View, Text, TextInput } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { semesterOptions } from "../../data/mock";

interface Props {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedSemester: string;
  onSemesterChange: (value: string) => void;
}

export default function SearchFilterBar({
  searchQuery,
  onSearchChange,
  selectedSemester,
  onSemesterChange,
}: Props) {
  return (
    <View className="mt-6 flex-row gap-4">
      {/* Search Input */}
      <View className="flex-1">
        <View className="flex-row items-center rounded-lg border border-maroon-border bg-white px-4 py-3">
          <MaterialCommunityIcons name="magnify" size={20} color="#800000" />
          <TextInput
            className="ml-2 flex-1 text-base text-black"
            placeholder="Search subject, code or section"
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={onSearchChange}
          />
        </View>
      </View>

      {/* Semester Dropdown */}
      <View className="w-64">
        <View className="flex-row items-center justify-between rounded-lg border border-maroon-border bg-white px-4 py-3">
          <Text className="text-base text-black">{selectedSemester}</Text>
          <MaterialCommunityIcons name="chevron-down" size={20} color="#800000" />
        </View>
      </View>
    </View>
  );
}

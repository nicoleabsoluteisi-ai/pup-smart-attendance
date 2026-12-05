import React, { useState } from "react";
import { View, Text, TextInput, Pressable, Modal, ScrollView, TouchableOpacity } from "react-native";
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
  const [showSemesterDropdown, setShowSemesterDropdown] = useState(false);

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
        <Pressable
          onPress={() => setShowSemesterDropdown(true)}
          className="flex-row items-center justify-between rounded-lg border border-maroon-border bg-white px-4 py-3"
        >
          <Text className="text-base text-black">{selectedSemester}</Text>
          <MaterialCommunityIcons name="chevron-down" size={20} color="#800000" />
        </Pressable>
      </View>

      {/* Semester Dropdown Modal */}
      <Modal
        visible={showSemesterDropdown}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSemesterDropdown(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setShowSemesterDropdown(false)}
          className="flex-1 bg-black/50 items-center justify-center px-4"
        >
          <View className="w-full max-w-md rounded-2xl bg-white p-4" style={{ elevation: 5 }}>
            <Text className="mb-3 text-lg font-bold text-maroon">Select Semester</Text>
            <ScrollView className="max-h-64">
              {semesterOptions.map((option) => (
                <TouchableOpacity
                  key={option}
                  onPress={() => {
                    onSemesterChange(option);
                    setShowSemesterDropdown(false);
                  }}
                  className="flex-row items-center justify-between border-b border-gray-200 py-3"
                >
                  <Text className="text-base text-black">{option}</Text>
                  {selectedSemester === option && (
                    <MaterialCommunityIcons name="check" size={20} color="#800000" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              onPress={() => setShowSemesterDropdown(false)}
              className="mt-4 rounded-lg bg-maroon py-3"
            >
              <Text className="text-center font-bold text-white">Close</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

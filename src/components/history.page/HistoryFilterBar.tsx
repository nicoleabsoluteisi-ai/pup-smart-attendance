import React, { useState } from "react";
import { View, Text, TextInput, Pressable, Modal, ScrollView, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

interface Props {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  dateRange: string;
  onDateRangeChange: (value: string) => void;
  selectedClass: string;
  onClassChange: (value: string) => void;
  selectedStatus: string;
  onStatusChange: (value: string) => void;
  classOptions: string[];
  statusOptions: string[];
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
  classOptions,
  statusOptions,
}: Props) {
  const [showClassDropdown, setShowClassDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);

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
        <Pressable
          onPress={() => setShowClassDropdown(true)}
          className="flex-row items-center justify-between rounded-lg border border-maroon-border bg-white px-4 py-3"
        >
          <Text className="text-base text-black flex-1">{selectedClass}</Text>
          <MaterialCommunityIcons name="chevron-down" size={20} color="#800000" />
        </Pressable>
      </View>

      {/* Status Filter */}
      <View className="w-40">
        <Pressable
          onPress={() => setShowStatusDropdown(true)}
          className="flex-row items-center justify-between rounded-lg border border-maroon-border bg-white px-4 py-3"
        >
          <Text className="text-base text-black flex-1">{selectedStatus}</Text>
          <MaterialCommunityIcons name="chevron-down" size={20} color="#800000" />
        </Pressable>
      </View>

      {/* Class Dropdown Modal */}
      <Modal
        visible={showClassDropdown}
        transparent
        animationType="fade"
        onRequestClose={() => setShowClassDropdown(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setShowClassDropdown(false)}
          className="flex-1 bg-black/50 items-center justify-center px-4"
        >
          <View className="w-full max-w-md rounded-2xl bg-white p-4" style={{ elevation: 5 }}>
            <Text className="mb-3 text-lg font-bold text-maroon">Select Class</Text>
            <ScrollView className="max-h-64">
              {classOptions.map((option) => (
                <TouchableOpacity
                  key={option}
                  onPress={() => {
                    onClassChange(option);
                    setShowClassDropdown(false);
                  }}
                  className="flex-row items-center justify-between border-b border-gray-200 py-3"
                >
                  <Text className="text-base text-black">{option}</Text>
                  {selectedClass === option && (
                    <MaterialCommunityIcons name="check" size={20} color="#800000" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              onPress={() => setShowClassDropdown(false)}
              className="mt-4 rounded-lg bg-maroon py-3"
            >
              <Text className="text-center font-bold text-white">Close</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Status Dropdown Modal */}
      <Modal
        visible={showStatusDropdown}
        transparent
        animationType="fade"
        onRequestClose={() => setShowStatusDropdown(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setShowStatusDropdown(false)}
          className="flex-1 bg-black/50 items-center justify-center px-4"
        >
          <View className="w-full max-w-md rounded-2xl bg-white p-4" style={{ elevation: 5 }}>
            <Text className="mb-3 text-lg font-bold text-maroon">Select Status</Text>
            <ScrollView className="max-h-64">
              {statusOptions.map((option) => (
                <TouchableOpacity
                  key={option}
                  onPress={() => {
                    onStatusChange(option);
                    setShowStatusDropdown(false);
                  }}
                  className="flex-row items-center justify-between border-b border-gray-200 py-3"
                >
                  <Text className="text-base text-black">{option}</Text>
                  {selectedStatus === option && (
                    <MaterialCommunityIcons name="check" size={20} color="#800000" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              onPress={() => setShowStatusDropdown(false)}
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

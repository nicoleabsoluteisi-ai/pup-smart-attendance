import React, { useState } from "react";
import { View, Text, Pressable, Modal, ScrollView, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

interface Props {
  dateRange: string;
  selectedClass: string;
  selectedStatus: string;
  classOptions: string[];
  statusOptions: string[];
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
  classOptions,
  statusOptions,
  onDateRangeChange,
  onClassChange,
  onStatusChange,
  onReset,
  onViewRecord,
}: Props) {
  const [showClassDropdown, setShowClassDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);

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
          <Pressable
            onPress={() => setShowClassDropdown(true)}
            className="flex-row items-center justify-between rounded-lg border border-maroon-border bg-maroon-soft px-4 py-3"
          >
            <Text className="text-base text-black">{selectedClass}</Text>
            <MaterialCommunityIcons name="chevron-down" size={20} color="#800000" />
          </Pressable>
        </View>

        {/* Status Filter */}
        <View className="flex-1 min-w-[180px]">
          <Text className="mb-2 text-sm font-bold text-maroon">Status</Text>
          <Pressable
            onPress={() => setShowStatusDropdown(true)}
            className="flex-row items-center justify-between rounded-lg border border-maroon-border bg-maroon-soft px-4 py-3"
          >
            <Text className="text-base text-black">{selectedStatus}</Text>
            <MaterialCommunityIcons name="chevron-down" size={20} color="#800000" />
          </Pressable>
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

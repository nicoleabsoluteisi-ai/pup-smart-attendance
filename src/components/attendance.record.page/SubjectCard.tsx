import React from "react";
import { View, Text, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import type { Subject } from "../../data/mock";

interface Props {
  subject: Subject;
  onViewClass: () => void;
  onViewAttendance: () => void;
}

export default function SubjectCard({ subject, onViewClass, onViewAttendance }: Props) {
  const getAttendanceColor = (rate: number) => {
    if (rate >= 90) return "#22C55E";
    if (rate >= 80) return "#FFCC00";
    return "#EF4444";
  };

  const attendanceColor = getAttendanceColor(subject.attendanceRate);

  return (
    <View className="rounded-2xl bg-white p-5 shadow-md" style={{ elevation: 3 }}>
      {/* Subject Code and Section */}
      <View className="flex-row items-start justify-between">
        <View>
          <Text className="text-2xl font-extrabold text-maroon">{subject.code}</Text>
          <Text className="mt-1 text-sm font-semibold text-gray-600">{subject.section}</Text>
        </View>
        <View className="rounded-full bg-maroon-soft px-3 py-1">
          <Text className="text-xs font-bold text-maroon">{subject.code}</Text>
        </View>
      </View>

      {/* Subject Name */}
      <Text className="mt-3 text-base font-semibold text-black">{subject.name}</Text>

      {/* Schedule */}
      <View className="mt-2 flex-row items-center">
        <MaterialCommunityIcons name="calendar-clock" size={16} color="#666" />
        <Text className="ml-2 text-sm text-gray-600">{subject.schedule}</Text>
      </View>

      {/* Room and Students */}
      <View className="mt-2 flex-row items-center">
        <MaterialCommunityIcons name="door" size={16} color="#666" />
        <Text className="ml-2 text-sm text-gray-600">
          {subject.room} - {subject.students} students
        </Text>
      </View>

      {/* Attendance Rate */}
      <View className="mt-4">
        <Text className="text-sm font-semibold text-gray-700">Latest session attendance</Text>
        <View className="mt-2 flex-row items-center gap-3">
          <Text className="text-xl font-extrabold" style={{ color: attendanceColor }}>
            {subject.attendanceRate}%
          </Text>
          <View className="flex-1 h-2 rounded-full bg-gray-200">
            <View
              className="h-full rounded-full"
              style={{ width: `${subject.attendanceRate}%`, backgroundColor: attendanceColor }}
            />
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View className="mt-4 flex-row gap-3">
        <Pressable
          onPress={onViewClass}
          className="flex-1 flex-row items-center justify-center rounded-lg border border-maroon bg-maroon-soft px-4 py-3"
        >
          <MaterialCommunityIcons name="account-group" size={18} color="#800000" />
          <Text className="ml-2 text-sm font-bold text-maroon">View Class</Text>
        </Pressable>
        <Pressable
          onPress={onViewAttendance}
          className="flex-1 flex-row items-center justify-center rounded-lg bg-maroon px-4 py-3"
        >
          <MaterialCommunityIcons name="clipboard-list" size={18} color="#fff" />
          <Text className="ml-2 text-sm font-bold text-white">Attendance Record</Text>
        </Pressable>
      </View>
    </View>
  );
}

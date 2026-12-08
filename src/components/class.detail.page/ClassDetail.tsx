import React, { useState, useEffect } from "react";
import { View, ScrollView, Text, ActivityIndicator, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { fetchStudents, fetchAttendanceByClass, type Student, type AttendanceWithStudent } from "../../lib/api";

interface Props {
  className: string;
  onBack: () => void;
  compact?: boolean;
}

export default function ClassDetail({ className, onBack, compact = false }: Props) {
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<AttendanceWithStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadClassData();
  }, [className]);

  const loadClassData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [studentsData, attendanceData] = await Promise.all([
        fetchStudents(),
        fetchAttendanceByClass(className),
      ]);

      // Filter students by class name
      const classStudents = studentsData.filter(
        (s) => s.class_name === className || s.year_section === className
      );
      setStudents(classStudents);
      setAttendance(attendanceData);
    } catch (err) {
      setError("Failed to load class data");
      console.error("Error loading class data:", err);
    } finally {
      setLoading(false);
    }
  };

  const presentCount = attendance.filter((a) => a.status === "Present").length;
  const lateCount = attendance.filter((a) => a.status === "Late").length;
  const absentCount = attendance.filter((a) => a.status === "Absent").length;

  return (
    <ScrollView
      className="flex-1 bg-maroon-soft"
      contentContainerStyle={{ padding: compact ? 16 : 28, paddingBottom: 40 }}
    >
      {/* Header */}
      <View className="flex-row items-center gap-4">
        <Pressable onPress={onBack} className="h-10 w-10 items-center justify-center rounded-full bg-maroon-soft">
          <MaterialCommunityIcons name="arrow-left" size={24} color="#800000" />
        </Pressable>
        <View>
          <Text className={`${compact ? "text-3xl" : "text-5xl"} font-extrabold text-maroon`}>
            {className}
          </Text>
          <Text className="mt-1 text-sm font-semibold text-maroon">
            {students.length} Students Enrolled
          </Text>
        </View>
      </View>

      {loading ? (
        <View className="mt-6 items-center justify-center py-10">
          <ActivityIndicator size="large" color="#800000" />
        </View>
      ) : error ? (
        <View className="mt-6 items-center justify-center py-10">
          <Text className="text-red-500">{error}</Text>
        </View>
      ) : (
        <>
          {/* Stats Cards */}
          <View className="mt-6 flex-row gap-4">
            <View className="flex-1 rounded-2xl bg-white p-4 shadow-md" style={{ elevation: 3 }}>
              <View className="flex-row items-center gap-2">
                <MaterialCommunityIcons name="check-circle" size={24} color="#22C55E" />
                <Text className="text-sm font-semibold text-gray-600">Present</Text>
              </View>
              <Text className="mt-2 text-3xl font-extrabold text-green-600">{presentCount}</Text>
            </View>
            <View className="flex-1 rounded-2xl bg-white p-4 shadow-md" style={{ elevation: 3 }}>
              <View className="flex-row items-center gap-2">
                <MaterialCommunityIcons name="clock" size={24} color="#FFCC00" />
                <Text className="text-sm font-semibold text-gray-600">Late</Text>
              </View>
              <Text className="mt-2 text-3xl font-extrabold text-yellow-600">{lateCount}</Text>
            </View>
            <View className="flex-1 rounded-2xl bg-white p-4 shadow-md" style={{ elevation: 3 }}>
              <View className="flex-row items-center gap-2">
                <MaterialCommunityIcons name="close-circle" size={24} color="#EF4444" />
                <Text className="text-sm font-semibold text-gray-600">Absent</Text>
              </View>
              <Text className="mt-2 text-3xl font-extrabold text-red-600">{absentCount}</Text>
            </View>
          </View>

          {/* Students List */}
          <View className="mt-6 rounded-2xl bg-white p-5 shadow-md" style={{ elevation: 3 }}>
            <Text className="text-xl font-extrabold text-maroon">Students</Text>
            <View className="mt-4">
              {students.length > 0 ? (
                students.map((student) => (
                  <View
                    key={student.id}
                    className="flex-row items-center justify-between border-b border-gray-200 py-3"
                  >
                    <View className="flex-1">
                      <Text className="text-base font-semibold text-black">{student.name}</Text>
                      <Text className="text-sm text-gray-600">{student.student_id}</Text>
                    </View>
                    <View className="flex-row items-center gap-2">
                      <Text className="text-sm text-gray-600">{student.year_section}</Text>
                    </View>
                  </View>
                ))
              ) : (
                <View className="py-10">
                  <Text className="text-center text-gray-500">No students found in this class</Text>
                </View>
              )}
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}

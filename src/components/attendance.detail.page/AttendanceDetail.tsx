import React, { useState, useEffect } from "react";
import { View, ScrollView, Text, ActivityIndicator, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { fetchAttendanceByClass, fetchStudents, type AttendanceWithStudent } from "../../lib/api";
import StatusBadge from "../dashboard.page/StatusBadge";
import type { AttendanceStatus } from "../../data/mock";

interface Props {
  className: string;
  onBack: () => void;
  compact?: boolean;
}

export default function AttendanceDetail({ className, onBack, compact = false }: Props) {
  const [attendance, setAttendance] = useState<AttendanceWithStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAttendanceData();
  }, [className]);

  const loadAttendanceData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAttendanceByClass(className);
      setAttendance(data);
    } catch (err) {
      setError("Failed to load attendance data");
      console.error("Error loading attendance data:", err);
    } finally {
      setLoading(false);
    }
  };

  const presentCount = attendance.filter((a) => a.status === "Present").length;
  const lateCount = attendance.filter((a) => a.status === "Late").length;
  const absentCount = attendance.filter((a) => a.status === "Absent").length;
  const totalCount = attendance.length;
  const attendanceRate = totalCount > 0 ? ((presentCount + lateCount) / totalCount) * 100 : 0;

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
            Attendance Record
          </Text>
          <Text className="mt-1 text-sm font-semibold text-maroon">{className}</Text>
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
          {/* Stats Overview */}
          <View className="mt-6 rounded-2xl bg-white p-5 shadow-md" style={{ elevation: 3 }}>
            <Text className="text-xl font-extrabold text-maroon">Attendance Overview</Text>
            <View className="mt-4 flex-row gap-4">
              <View className="flex-1 items-center rounded-xl bg-green-50 p-4">
                <Text className="text-4xl font-extrabold text-green-600">{attendanceRate.toFixed(1)}%</Text>
                <Text className="mt-1 text-sm font-semibold text-green-700">Attendance Rate</Text>
              </View>
              <View className="flex-1 items-center rounded-xl bg-maroon-soft p-4">
                <Text className="text-4xl font-extrabold text-maroon">{totalCount}</Text>
                <Text className="mt-1 text-sm font-semibold text-maroon">Total Sessions</Text>
              </View>
            </View>
          </View>

          {/* Status Breakdown */}
          <View className="mt-6 rounded-2xl bg-white p-5 shadow-md" style={{ elevation: 3 }}>
            <Text className="text-xl font-extrabold text-maroon">Status Breakdown</Text>
            <View className="mt-4 flex-row gap-4">
              <View className="flex-1 rounded-xl bg-green-50 p-4">
                <View className="flex-row items-center gap-2">
                  <MaterialCommunityIcons name="check-circle" size={20} color="#22C55E" />
                  <Text className="text-sm font-semibold text-green-700">Present</Text>
                </View>
                <Text className="mt-2 text-2xl font-extrabold text-green-600">{presentCount}</Text>
              </View>
              <View className="flex-1 rounded-xl bg-yellow-50 p-4">
                <View className="flex-row items-center gap-2">
                  <MaterialCommunityIcons name="clock" size={20} color="#FFCC00" />
                  <Text className="text-sm font-semibold text-yellow-700">Late</Text>
                </View>
                <Text className="mt-2 text-2xl font-extrabold text-yellow-600">{lateCount}</Text>
              </View>
              <View className="flex-1 rounded-xl bg-red-50 p-4">
                <View className="flex-row items-center gap-2">
                  <MaterialCommunityIcons name="close-circle" size={20} color="#EF4444" />
                  <Text className="text-sm font-semibold text-red-700">Absent</Text>
                </View>
                <Text className="mt-2 text-2xl font-extrabold text-red-600">{absentCount}</Text>
              </View>
            </View>
          </View>

          {/* Attendance Records */}
          <View className="mt-6 rounded-2xl bg-white p-5 shadow-md" style={{ elevation: 3 }}>
            <Text className="text-xl font-extrabold text-maroon">Attendance Records</Text>
            <View className="mt-4">
              {attendance.length > 0 ? (
                attendance.map((record) => (
                  <View
                    key={record.id}
                    className="flex-row items-center justify-between border-b border-gray-200 py-3"
                  >
                    <View className="flex-1">
                      <Text className="text-base font-semibold text-black">{record.date}</Text>
                      <Text className="text-sm text-gray-600">
                        {record.student?.name || "Unknown"} - {record.student?.student_id || "N/A"}
                      </Text>
                    </View>
                    <View className="flex-row items-center gap-3">
                      <Text className="text-sm text-gray-600">{record.time_in || "N/A"}</Text>
                      <StatusBadge status={record.status as AttendanceStatus} />
                    </View>
                  </View>
                ))
              ) : (
                <View className="py-10">
                  <Text className="text-center text-gray-500">No attendance records found</Text>
                </View>
              )}
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}

import React, { useState, useEffect } from "react";
import { View, ScrollView, ActivityIndicator } from "react-native";
import ReportsHeader from "./ReportsHeader";
import FilterSection from "./FilterSection";
import ReportsTable from "./ReportsTable";
import { fetchAttendance, fetchClasses, type AttendanceWithStudent } from "../../lib/api";

export default function Reports({ compact = false }: { compact?: boolean }) {
  const [dateRange, setDateRange] = useState("Sept. 16 - Sept. 17, 2026");
  const [selectedClass, setSelectedClass] = useState("All Classes");
  const [selectedStatus, setSelectedStatus] = useState("All Status");
  const [attendanceData, setAttendanceData] = useState<AttendanceWithStudent[]>([]);
  const [classes, setClasses] = useState<string[]>(["All Classes"]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadClasses();
    loadAttendance();
  }, []);

  useEffect(() => {
    loadAttendance();
  }, [selectedClass, selectedStatus]);

  const loadClasses = async () => {
    try {
      const data = await fetchClasses();
      setClasses(["All Classes", ...data]);
    } catch (err) {
      console.error("Error loading classes:", err);
    }
  };

  const loadAttendance = async () => {
    setLoading(true);
    setError(null);
    try {
      const filters: {
        class?: string;
        status?: string;
      } = {};
      
      if (selectedClass !== "All Classes") {
        filters.class = selectedClass;
      }
      if (selectedStatus !== "All Status") {
        filters.status = selectedStatus;
      }

      const data = await fetchAttendance(filters);
      setAttendanceData(data);
    } catch (err) {
      setError("Failed to load attendance data");
      console.error("Error loading attendance:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setDateRange("Sept. 16 - Sept. 17, 2026");
    setSelectedClass("All Classes");
    setSelectedStatus("All Status");
  };

  const handleViewRecord = () => {
    loadAttendance();
  };

  return (
    <ScrollView
      className="flex-1 bg-maroon-soft"
      contentContainerStyle={{ padding: compact ? 16 : 28, paddingBottom: 40 }}
    >
      <ReportsHeader compact={compact} />
      <FilterSection
        dateRange={dateRange}
        selectedClass={selectedClass}
        selectedStatus={selectedStatus}
        classOptions={classes}
        statusOptions={["All Status", "Present", "Late", "Absent"]}
        onDateRangeChange={setDateRange}
        onClassChange={setSelectedClass}
        onStatusChange={setSelectedStatus}
        onReset={handleReset}
        onViewRecord={handleViewRecord}
      />
      {loading ? (
        <View className="mt-6 items-center justify-center py-10">
          <ActivityIndicator size="large" color="#800000" />
        </View>
      ) : error ? (
        <View className="mt-6 items-center justify-center py-10">
          <Text className="text-red-500">{error}</Text>
        </View>
      ) : (
        <ReportsTable data={attendanceData} />
      )}
    </ScrollView>
  );
}

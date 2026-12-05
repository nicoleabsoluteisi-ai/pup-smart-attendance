import React, { useState, useEffect } from "react";
import { View, ScrollView, ActivityIndicator, Text } from "react-native";
import HistoryHeader from "./HistoryHeader";
import HistoryFilterBar from "./HistoryFilterBar";
import HistoryTable from "./HistoryTable";
import Pagination from "./Pagination";
import { fetchAttendance, fetchClasses, type AttendanceWithStudent } from "../../lib/api";

const ITEMS_PER_PAGE = 10;

export default function History({ compact = false }: { compact?: boolean }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState("Oct 1 - Oct 31, 2026");
  const [selectedClass, setSelectedClass] = useState("All Classes");
  const [selectedStatus, setSelectedStatus] = useState("All Status");
  const [attendanceData, setAttendanceData] = useState<AttendanceWithStudent[]>([]);
  const [classes, setClasses] = useState<string[]>(["All Classes"]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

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
      
      // Filter by search query
      const filtered = data.filter((record) => {
        const query = searchQuery.toLowerCase();
        return (
          record.student?.name?.toLowerCase().includes(query) ||
          record.student?.student_id?.toLowerCase().includes(query)
        );
      });

      setAttendanceData(filtered);
    } catch (err) {
      setError("Failed to load attendance history");
      console.error("Error loading attendance:", err);
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(attendanceData.length / ITEMS_PER_PAGE);
  const paginatedData = attendanceData.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <ScrollView
      className="flex-1 bg-maroon-soft"
      contentContainerStyle={{ padding: compact ? 16 : 28, paddingBottom: 40 }}
    >
      <HistoryHeader compact={compact} />
      <HistoryFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        selectedClass={selectedClass}
        onClassChange={setSelectedClass}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        classOptions={classes}
        statusOptions={["All Status", "Present", "Late", "Absent"]}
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
        <>
          <HistoryTable data={paginatedData} />
          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          )}
        </>
      )}
    </ScrollView>
  );
}

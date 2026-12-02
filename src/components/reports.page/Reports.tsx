import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import ReportsHeader from "./ReportsHeader";
import FilterSection from "./FilterSection";
import ReportsTable from "./ReportsTable";

export default function Reports({ compact = false }: { compact?: boolean }) {
  const [dateRange, setDateRange] = useState("Sept. 16 - Sept. 17, 2026");
  const [selectedClass, setSelectedClass] = useState("All Classes");
  const [selectedStatus, setSelectedStatus] = useState("All Status");

  const handleReset = () => {
    setDateRange("Sept. 16 - Sept. 17, 2026");
    setSelectedClass("All Classes");
    setSelectedStatus("All Status");
  };

  const handleViewRecord = () => {
    console.log("View Record clicked with filters:", {
      dateRange,
      selectedClass,
      selectedStatus,
    });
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
        onDateRangeChange={setDateRange}
        onClassChange={setSelectedClass}
        onStatusChange={setSelectedStatus}
        onReset={handleReset}
        onViewRecord={handleViewRecord}
      />
      <ReportsTable />
    </ScrollView>
  );
}

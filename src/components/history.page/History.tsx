import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import HistoryHeader from "./HistoryHeader";
import HistoryFilterBar from "./HistoryFilterBar";
import HistoryTable from "./HistoryTable";
import Pagination from "./Pagination";
import { classOptions, statusOptions } from "../../data/mock";

export default function History({ compact = false }: { compact?: boolean }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState("Oct 1 - Oct 31, 2026");
  const [selectedClass, setSelectedClass] = useState("All Classes");
  const [selectedStatus, setSelectedStatus] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 3;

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
      />
      <HistoryTable />
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </ScrollView>
  );
}

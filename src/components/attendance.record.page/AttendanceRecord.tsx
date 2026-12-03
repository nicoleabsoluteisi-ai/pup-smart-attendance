import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import AttendanceRecordHeader from "./AttendanceRecordHeader";
import SearchFilterBar from "./SearchFilterBar";
import SubjectCard from "./SubjectCard";
import { subjects, semesterOptions } from "../../data/mock";

export default function AttendanceRecord({ compact = false }: { compact?: boolean }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSemester, setSelectedSemester] = useState(semesterOptions[0]);

  const filteredSubjects = subjects.filter((subject) => {
    const query = searchQuery.toLowerCase();
    return (
      subject.name.toLowerCase().includes(query) ||
      subject.code.toLowerCase().includes(query) ||
      subject.section.toLowerCase().includes(query)
    );
  });

  const handleViewClass = (subjectId: string) => {
    console.log("View Class:", subjectId);
  };

  const handleViewAttendance = (subjectId: string) => {
    console.log("View Attendance:", subjectId);
  };

  return (
    <ScrollView
      className="flex-1 bg-maroon-soft"
      contentContainerStyle={{ padding: compact ? 16 : 28, paddingBottom: 40 }}
    >
      <AttendanceRecordHeader compact={compact} />
      <SearchFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedSemester={selectedSemester}
        onSemesterChange={setSelectedSemester}
      />

      {/* Subject Cards Grid */}
      <View className="mt-6 flex-row flex-wrap gap-4">
        {filteredSubjects.map((subject) => (
          <View key={subject.id} className="w-[calc(33.333%-17px)]" style={{ minWidth: 300 }}>
            <SubjectCard
              subject={subject}
              onViewClass={() => handleViewClass(subject.id)}
              onViewAttendance={() => handleViewAttendance(subject.id)}
            />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

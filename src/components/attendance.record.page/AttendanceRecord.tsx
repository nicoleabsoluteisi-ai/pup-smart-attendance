import React, { useState, useEffect } from "react";
import { View, ScrollView, ActivityIndicator, Text } from "react-native";
import AttendanceRecordHeader from "./AttendanceRecordHeader";
import SearchFilterBar from "./SearchFilterBar";
import SubjectCard from "./SubjectCard";
import { fetchClasses, fetchAttendanceStats, fetchAttendance } from "../../lib/api";
import { semesterOptions } from "../../data/mock";

interface Subject {
  id: string;
  code: string;
  section: string;
  name: string;
  schedule: string;
  room: string;
  students: number;
  attendanceRate: number;
}

interface Props {
  compact?: boolean;
  onViewClass?: (className: string) => void;
  onViewAttendance?: (className: string) => void;
}

export default function AttendanceRecord({ compact = false, onViewClass, onViewAttendance }: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSemester, setSelectedSemester] = useState(semesterOptions[0]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSubjects();
  }, []);

  const loadSubjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const classes = await fetchClasses();
      
      // Create subject objects from class names
      const subjectData: Subject[] = await Promise.all(
        classes.map(async (className, index) => {
          // Fetch attendance stats for this class
          const stats = await fetchAttendanceStats(className);
          const attendanceRate = stats.total > 0 
            ? ((stats.present + stats.late) / stats.total) * 100 
            : 0;

          return {
            id: (index + 1).toString(),
            code: className.split(" ")[0] || className.substring(0, 8),
            section: className.split(" ")[1] || "N/A",
            name: className,
            schedule: "TBD",
            room: "TBD",
            students: stats.total,
            attendanceRate: parseFloat(attendanceRate.toFixed(1)),
          };
        })
      );

      setSubjects(subjectData);
    } catch (err) {
      setError("Failed to load subjects");
      console.error("Error loading subjects:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredSubjects = subjects.filter((subject) => {
    const query = searchQuery.toLowerCase();
    return (
      subject.name.toLowerCase().includes(query) ||
      subject.code.toLowerCase().includes(query) ||
      subject.section.toLowerCase().includes(query)
    );
  });

  const handleViewClass = (subjectId: string) => {
    const subject = subjects.find((s) => s.id === subjectId);
    if (subject && onViewClass) {
      onViewClass(subject.name);
    }
  };

  const handleViewAttendance = (subjectId: string) => {
    const subject = subjects.find((s) => s.id === subjectId);
    if (subject && onViewAttendance) {
      onViewAttendance(subject.name);
    }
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

      {loading ? (
        <View className="mt-6 items-center justify-center py-10">
          <ActivityIndicator size="large" color="#800000" />
        </View>
      ) : error ? (
        <View className="mt-6 items-center justify-center py-10">
          <Text className="text-red-500">{error}</Text>
        </View>
      ) : filteredSubjects.length === 0 ? (
        <View className="mt-6 items-center justify-center py-10">
          <Text className="text-gray-500">No subjects found</Text>
        </View>
      ) : (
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
      )}
    </ScrollView>
  );
}
